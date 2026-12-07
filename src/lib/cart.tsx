import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  callFoodusWaiter,
  cancelFoodusServiceCall,
  clearStoredSession,
  fetchFoodusSession,
  FoodusApiError,
  generateIdempotencyKey,
  loadStoredSession,
  saveStoredSession,
  submitFoodusOrder,
  type FoodusOrderItemInput,
  type FoodusProduct,
  type FoodusServiceCallType,
  type FoodusSessionResponse,
  type FoodusTable,
  type StoredTableSession,
} from "@/lib/foodus";

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  nameEn: string;
  priceHalalas: number;
  imageUrl?: string | null;
  modifierOptionIds?: string[];
  qty: number;
};

export type SessionNotice = "confirmed" | "expired" | null;
export type WaiterCallStatus = "idle" | "sent" | "duplicate" | "limit" | "error";

export type ActiveServiceCall = {
  callType: FoodusServiceCallType;
  status: "active" | "acknowledged";
};

export const MAX_WAITER_CALLS = 7;

type CartContextType = {
  items: CartItem[];
  itemCount: number;
  totalHalalas: number;
  isOpen: boolean;
  tableNumber: string;
  notes: string;
  tables: FoodusTable[];
  session: StoredTableSession | null;
  liveSession: FoodusSessionResponse | null;
  sessionLoading: boolean;
  submitting: boolean;
  submitError: string | null;
  sessionNotice: SessionNotice;
  confirmedTableNumber: string | null;
  callingWaiter: boolean;
  cancellingWaiter: boolean;
  activeServiceCall: ActiveServiceCall | null;
  waiterCallCount: number;
  waiterCallsRemaining: number;
  waiterMaxCalls: number;
  waiterStatus: WaiterCallStatus;
  waiterTableNumber: string | null;
  waiterError: string | null;
  waiterErrorAr: string | null;
  setIsOpen: (open: boolean) => void;
  setTableNumber: (table: string) => void;
  setNotes: (notes: string) => void;
  setTables: (tables: FoodusTable[]) => void;
  syncMenuProducts: (products: FoodusProduct[]) => void;
  clearSubmitError: () => void;
  dismissNotice: () => void;
  dismissWaiterStatus: () => void;
  addItem: (product: FoodusProduct, modifierOptionIds?: string[]) => void;
  removeItem: (id: string) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  clearCart: () => void;
  getItemQty: (productId: string) => number;
  refreshSession: (tokenOverride?: string, silent?: boolean) => Promise<void>;
  submitOrder: (selectedTable?: string) => Promise<boolean>;
  callWaiterForTable: (
    selectedTable?: string,
    note?: string,
    callType?: FoodusServiceCallType
  ) => Promise<boolean>;
  cancelWaiterCall: () => Promise<boolean>;
};

const CartContext = createContext<CartContextType | null>(null);

const STORAGE_KEY = "lavoa_cart_v2";
const WAITER_CALLS_KEY = "lavoa_waiter_calls_v1";

function makeCartItemId(productId: string, modifierOptionIds?: string[]): string {
  if (!modifierOptionIds || modifierOptionIds.length === 0) return productId;
  return `${productId}::${[...modifierOptionIds].sort().join(",")}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [tables, setTables] = useState<FoodusTable[]>([]);
  const [session, setSession] = useState<StoredTableSession | null>(null);
  const [liveSession, setLiveSession] = useState<FoodusSessionResponse | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<SessionNotice>(null);
  const [confirmedTableNumber, setConfirmedTableNumber] = useState<string | null>(null);
  const [callingWaiter, setCallingWaiter] = useState(false);
  const [cancellingWaiter, setCancellingWaiter] = useState(false);
  const [activeServiceCall, setActiveServiceCall] = useState<ActiveServiceCall | null>(null);
  const [waiterCallCount, setWaiterCallCount] = useState(0);
  const [waiterCallsRemaining, setWaiterCallsRemaining] = useState(MAX_WAITER_CALLS);
  const [waiterMaxCalls, setWaiterMaxCalls] = useState(MAX_WAITER_CALLS);
  const [waiterStatus, setWaiterStatus] = useState<WaiterCallStatus>("idle");
  const [waiterTableNumber, setWaiterTableNumber] = useState<string | null>(null);
  const [waiterError, setWaiterError] = useState<string | null>(null);
  const [waiterErrorAr, setWaiterErrorAr] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleSessionExpired = useCallback(() => {
    clearStoredSession();
    try {
      localStorage.removeItem(WAITER_CALLS_KEY);
    } catch {
      // Ignore storage errors
    }
    setSession(null);
    setLiveSession(null);
    setTableNumber("");
    setConfirmedTableNumber(null);
    setActiveServiceCall(null);
    setWaiterCallCount(0);
    setWaiterCallsRemaining(MAX_WAITER_CALLS);
    setWaiterMaxCalls(MAX_WAITER_CALLS);
    setWaiterStatus("idle");
    setWaiterError(null);
    setWaiterErrorAr(null);
    setSessionNotice("expired");
  }, []);

  const refreshSession = useCallback(
    async (tokenOverride?: string, silent = false) => {
      const token = tokenOverride ?? session?.sessionToken;
      if (!token) {
        setLiveSession(null);
        return;
      }
      if (!silent) setSessionLoading(true);
      try {
        const data = await fetchFoodusSession(token);
        setLiveSession(data);
        if (data.tableNumber) {
          setTableNumber(data.tableNumber);
        }
      } catch (err) {
        if (
          err instanceof FoodusApiError &&
          (err.status === 410 || err.code === "SESSION_CLOSED_OR_EXPIRED")
        ) {
          handleSessionExpired();
        }
      } finally {
        if (!silent) setSessionLoading(false);
      }
    },
    [session?.sessionToken, handleSessionExpired]
  );

  // Load cart, stored session, and waiter call count from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
      const storedSession = loadStoredSession();
      if (storedSession) {
        setSession(storedSession);
        setTableNumber(storedSession.tableNumber);
      } else if (typeof window !== "undefined") {
        const urlTable = new URLSearchParams(window.location.search).get("table")?.trim();
        if (urlTable) {
          setTableNumber(urlTable);
        }
      }
      const savedCalls = localStorage.getItem(WAITER_CALLS_KEY);
      if (savedCalls) {
        const parsedCalls = Number.parseInt(savedCalls, 10);
        if (!Number.isNaN(parsedCalls) && parsedCalls >= 0) {
          setWaiterCallCount(Math.min(parsedCalls, MAX_WAITER_CALLS));
        }
      }
    } catch {
      // Ignore JSON parse errors
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart to localStorage on changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, isLoaded]);

  // Persist waiter call count
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(WAITER_CALLS_KEY, String(waiterCallCount));
    } catch {
      // Ignore quota errors
    }
  }, [waiterCallCount, isLoaded]);

  // Fetch /session whenever طلباتك is opened, and poll every 12s while open or on tab focus
  useEffect(() => {
    const token = session?.sessionToken;
    if (!token) return;

    if (isOpen) {
      void refreshSession(token);
    }

    const intervalId = isOpen
      ? window.setInterval(() => {
          void refreshSession(token, true);
        }, 12000)
      : undefined;

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void refreshSession(token, true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isOpen, session?.sessionToken, refreshSession]);

  const syncMenuProducts = useCallback((products: FoodusProduct[]) => {
    const byId = new Map(products.map((p) => [p.id, p]));
    setItems((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next = prev.map((item) => {
        const fresh = byId.get(item.productId);
        if (!fresh) return item;
        if (
          fresh.base_price_halalas !== item.priceHalalas ||
          fresh.nameAr !== item.name ||
          fresh.nameEn !== item.nameEn
        ) {
          changed = true;
          return {
            ...item,
            priceHalalas: fresh.base_price_halalas,
            name: fresh.nameAr,
            nameEn: fresh.nameEn,
          };
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, []);

  const addItem = useCallback((product: FoodusProduct, modifierOptionIds?: string[]) => {
    if (product.isAvailable === false || product.is_available === false || product.soldOut === true) return;
    const id = makeCartItemId(product.id, modifierOptionIds);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id,
          productId: product.id,
          name: product.nameAr,
          nameEn: product.nameEn,
          priceHalalas: product.base_price_halalas,
          imageUrl: product.imageUrl,
          modifierOptionIds: modifierOptionIds?.length ? modifierOptionIds : undefined,
          qty: 1,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const increment = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));
  }, []);

  const decrement = useCallback((id: string) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.id !== id) return [i];
        if (i.qty > 1) return [{ ...i, qty: i.qty - 1 }];
        return [];
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQty = useCallback(
    (productId: string) => {
      let total = 0;
      for (const item of items) {
        if (item.productId === productId) total += item.qty;
      }
      return total;
    },
    [items]
  );

  const clearSubmitError = useCallback(() => setSubmitError(null), []);
  const dismissNotice = useCallback(() => {
    setSessionNotice(null);
    setConfirmedTableNumber(null);
  }, []);
  const dismissWaiterStatus = useCallback(() => {
    setWaiterStatus("idle");
    setWaiterError(null);
    setWaiterErrorAr(null);
    setWaiterTableNumber(null);
  }, []);

  const submitOrder = useCallback(
    async (selectedTable?: string): Promise<boolean> => {
      if (items.length === 0 || submitting) return false;

      const resolvedTable = (session?.tableNumber || selectedTable || tableNumber).trim();
      if (!resolvedTable) {
        return false;
      }

      setSubmitting(true);
      setSubmitError(null);

      const trimmedNotes = notes.trim();
      const orderItems: FoodusOrderItemInput[] = items.map((item, idx) => ({
        productId: item.productId,
        quantity: item.qty,
        ...(item.modifierOptionIds?.length ? { modifierOptionIds: item.modifierOptionIds } : {}),
        ...(idx === 0 && trimmedNotes ? { notes: trimmedNotes } : {}),
      }));

      try {
        const res = await submitFoodusOrder({
          tableNumber: resolvedTable,
          items: orderItems,
          ...(session?.sessionToken ? { sessionToken: session.sessionToken } : {}),
          idempotencyKey: generateIdempotencyKey(),
        });

        const nextSession: StoredTableSession = {
          sessionToken: res.sessionToken || session?.sessionToken || "",
          tableNumber: res.tableNumber || resolvedTable,
          expiresAt: res.expiresAt,
        };

        if (nextSession.sessionToken) {
          saveStoredSession(nextSession);
          setSession(nextSession);
        }
        setTableNumber(nextSession.tableNumber);
        setConfirmedTableNumber(nextSession.tableNumber);
        setSessionNotice("confirmed");
        setItems([]);
        setNotes("");

        if (nextSession.sessionToken) {
          await refreshSession(nextSession.sessionToken);
        }
        return true;
      } catch (err) {
        if (
          err instanceof FoodusApiError &&
          (err.status === 410 || err.code === "SESSION_CLOSED_OR_EXPIRED")
        ) {
          handleSessionExpired();
          return false;
        }
        setSubmitError(err instanceof Error ? err.message : "Failed to submit order");
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [items, submitting, session, tableNumber, notes, refreshSession, handleSessionExpired]
  );

  const callWaiterForTable = useCallback(
    async (
      selectedTable?: string,
      note?: string,
      callType: FoodusServiceCallType = "call_waiter"
    ): Promise<boolean> => {
      if (callingWaiter) return false;

      if (waiterCallsRemaining <= 0) {
        setWaiterStatus("limit");
        return false;
      }

      const resolvedTable = (session?.tableNumber || selectedTable || tableNumber).trim();
      if (!resolvedTable) {
        return false;
      }

      setCallingWaiter(true);
      setWaiterError(null);
      setWaiterErrorAr(null);
      setWaiterStatus("idle");

      try {
        const res = await callFoodusWaiter({
          tableNumber: resolvedTable,
          sessionToken: session?.sessionToken,
          callType,
          note,
        });

        if (res.sessionToken) {
          const nextSession: StoredTableSession = {
            sessionToken: res.sessionToken,
            tableNumber: res.tableNumber || resolvedTable,
            expiresAt: res.expiresAt,
          };
          saveStoredSession(nextSession);
          setSession(nextSession);
          setTableNumber(nextSession.tableNumber);
        }

        const max = res.maxCalls ?? MAX_WAITER_CALLS;
        const nextCount =
          typeof res.callsUsed === "number"
            ? res.callsUsed
            : typeof res.callsRemaining === "number"
              ? Math.max(0, max - res.callsRemaining)
              : Math.min(waiterCallCount + 1, max);
        const remaining =
          typeof res.callsRemaining === "number" ? res.callsRemaining : Math.max(0, max - nextCount);

        setWaiterMaxCalls(max);
        setWaiterCallCount(nextCount);
        setWaiterCallsRemaining(remaining);
        setWaiterTableNumber(res.tableNumber || resolvedTable);
        setActiveServiceCall({
          callType: res.callType || callType,
          status: res.acknowledged || res.status === "acknowledged" ? "acknowledged" : "active",
        });
        setWaiterStatus("sent");
        return true;
      } catch (err) {
        if (err instanceof FoodusApiError) {
          if (err.status === 429 || err.code === "WAIT_CALL_LIMIT_REACHED") {
            setWaiterCallCount(waiterMaxCalls);
            setWaiterCallsRemaining(0);
            setWaiterError(err.message);
            setWaiterErrorAr(err.errorAr || null);
            setWaiterStatus("limit");
            return false;
          }
          if (err.status === 410 || err.code === "SESSION_CLOSED_OR_EXPIRED") {
            handleSessionExpired();
            setWaiterError(err.message || "Session closed or expired. Please enter your table number.");
            setWaiterErrorAr(err.errorAr || "انتهت الجلسة. يرجى إدخال رقم الطاولة من جديد.");
            setWaiterStatus("error");
            return false;
          }
          setWaiterError(err.message);
          setWaiterErrorAr(err.errorAr || null);
        } else {
          setWaiterError("Failed to call waiter");
        }
        setWaiterStatus("error");
        return false;
      } finally {
        setCallingWaiter(false);
      }
    },
    [callingWaiter, waiterCallsRemaining, waiterCallCount, waiterMaxCalls, session, tableNumber, handleSessionExpired]
  );

  const cancelWaiterCall = useCallback(async (): Promise<boolean> => {
    if (cancellingWaiter) return false;
    setCancellingWaiter(true);
    setWaiterError(null);
    setWaiterErrorAr(null);

    try {
      const res = await cancelFoodusServiceCall({
        sessionToken: session?.sessionToken,
        tableNumber: session?.tableNumber || waiterTableNumber || tableNumber,
      });
      setActiveServiceCall(null);
      setWaiterStatus("idle");
      if (typeof res.callsRemaining === "number") {
        const max = res.maxCalls ?? waiterMaxCalls;
        setWaiterMaxCalls(max);
        setWaiterCallsRemaining(res.callsRemaining);
        setWaiterCallCount(Math.max(0, max - res.callsRemaining));
      }
      return true;
    } catch (err) {
      if (err instanceof FoodusApiError) {
        if (err.status === 410 || err.code === "SESSION_CLOSED_OR_EXPIRED") {
          handleSessionExpired();
          setWaiterError(err.message || "Session closed or expired.");
          setWaiterErrorAr(err.errorAr || "انتهت الجلسة.");
          setWaiterStatus("error");
          return false;
        }
        setWaiterError(err.message);
        setWaiterErrorAr(err.errorAr || null);
      } else {
        setWaiterError("Failed to cancel service call");
      }
      setWaiterStatus("error");
      return false;
    } finally {
      setCancellingWaiter(false);
    }
  }, [cancellingWaiter, session, waiterTableNumber, tableNumber, waiterMaxCalls, handleSessionExpired]);

  const { itemCount, totalHalalas } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const item of items) {
      count += item.qty;
      total += item.qty * item.priceHalalas;
    }
    return { itemCount: count, totalHalalas: total };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalHalalas,
        isOpen,
        tableNumber,
        notes,
        tables,
        session,
        liveSession,
        sessionLoading,
        submitting,
        submitError,
        sessionNotice,
        confirmedTableNumber,
        callingWaiter,
        cancellingWaiter,
        activeServiceCall,
        waiterCallCount,
        waiterCallsRemaining,
        waiterMaxCalls,
        waiterStatus,
        waiterTableNumber,
        waiterError,
        waiterErrorAr,
        setIsOpen,
        setTableNumber,
        setNotes,
        setTables,
        syncMenuProducts,
        clearSubmitError,
        dismissNotice,
        dismissWaiterStatus,
        addItem,
        removeItem,
        increment,
        decrement,
        clearCart,
        getItemQty,
        refreshSession,
        submitOrder,
        callWaiterForTable,
        cancelWaiterCall,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
