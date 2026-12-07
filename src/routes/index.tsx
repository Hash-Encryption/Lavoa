import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Instagram,
  Sparkles,
  Languages,
  Coffee,
  MapPin,
  ShoppingBag,
  Plus,
  Minus,
  Loader2,
  WifiOff,
  RefreshCw,
  BellRing,
  Check,
  Receipt,
  X,
} from "lucide-react";
import heroImg from "@/assets/hero-lounge.jpg";
import {
  fetchFoodusMenu,
  formatHalalas,
  formatHalalasCompact,
  type FoodusCategory,
  type FoodusProduct,
  type FoodusServiceCallType,
} from "@/lib/foodus";
import { CartProvider, MAX_WAITER_CALLS, useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/CartDrawer";

export const Route = createFileRoute("/")({
  component: Index,
});

type Lang = "ar" | "en";

const T = {
  ar: {
    tagline: "Est. Midnight",
    brand: "لاڤوا",
    subBrand: "LAVOA",
    hero: "تجربة ليلية استثنائية حيث تلتقي الأناقة بذائقة المذاق — قهوة راقية، معسلات فاخرة، وأجواء لا تُنسى",
    cta: "استكشف القائمة",
    menuKicker: "The Menu",
    menuTitle: "قائمتنا الفاخرة",
    footerTag: "تجربة ليلية فاخرة",
    rights: "جميع الحقوق محفوظة",
    switchTo: "EN",
  },
  en: {
    tagline: "Est. Midnight",
    brand: "LAVOA",
    subBrand: "لاڤوا",
    hero: "An extraordinary nightly experience where elegance meets exquisite taste — refined coffee, premium shisha, and an unforgettable ambience",
    cta: "Explore the Menu",
    menuKicker: "The Menu",
    menuTitle: "Our Luxury Menu",
    footerTag: "A Luxury Night Experience",
    rights: "All rights reserved",
    switchTo: "عربي",
  },
} as const;

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43V8.66a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.09z" />
    </svg>
  );
}

function SnapchatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.206 1c.924 0 4.347.253 5.953 3.515.458.94.348 2.528.268 3.686l-.013.195c-.005.085.056.17.143.196.31.09.758.046 1.235-.118.134-.046.268-.069.394-.069.283 0 .534.105.694.29.224.256.267.628.116.978-.246.575-1.01.985-2.27 1.22-.06.012-.115.057-.138.116l-.025.065c-.065.169-.13.36-.207.566-.056.153-.114.312-.176.477l-.017.044c-.032.085-.12.142-.213.133a11.63 11.63 0 0 1-1.562-.3c-.61-.16-1.21-.24-1.785-.238-.616.003-1.196.094-1.726.27-.44.146-.815.338-1.11.552-.455.328-.665.66-.66.985.008.476.386.876.79 1.08.42.213.874.314 1.34.3.334-.01.64-.083.927-.163.44-.12.842-.23 1.165-.065.22.11.39.32.44.563.1.47-.2.883-.76 1.05-.32.094-.614.14-.893.14-.197 0-.38-.025-.552-.063-.27-.06-.525-.09-.75-.09-.186 0-.35.022-.483.063-.28.087-.458.304-.43.567.022.21.175.392.43.536.465.264 1.277.437 2.23.488.54.028 1.018.22 1.34.526.274.26.427.61.43.98.005.68-.49 1.196-1.09 1.36-.434.12-.9.178-1.4.178-.284 0-.576-.018-.87-.054-.613-.075-1.128-.268-1.61-.446-.41-.152-.8-.295-1.22-.353-.25-.035-.508-.053-.77-.053-.261 0-.52.018-.77.053-.42.058-.81.201-1.22.353-.482.178-.997.37-1.61.446-.294.036-.586.054-.87.054-.5 0-.966-.058-1.4-.178-.6-.164-1.095-.68-1.09-1.36.003-.37.156-.72.43-.98.322-.306.8-.498 1.34-.526.953-.051 1.765-.224 2.23-.488.255-.144.408-.326.43-.536.028-.263-.15-.48-.43-.567-.133-.04-.297-.063-.483-.063-.225 0-.48.03-.75.09-.172.038-.355.063-.552.063-.279 0-.573-.046-.893-.14-.56-.167-.86-.58-.76-1.05.05-.243.22-.453.44-.563.323-.165.725-.055 1.165.065.287.08.593.153.927.163.466.014.92-.087 1.34-.3.404-.204.782-.604.79-1.08.005-.325-.205-.657-.66-.985a4.88 4.88 0 0 0-1.11-.552c-.53-.176-1.11-.267-1.726-.27-.575-.002-1.175.078-1.785.238-.55.145-1.063.267-1.562.3-.093.009-.181-.048-.213-.133l-.017-.044a17.7 17.7 0 0 1-.176-.477c-.077-.206-.142-.397-.207-.566l-.025-.065c-.023-.059-.078-.104-.138-.116-1.26-.235-2.024-.645-2.27-1.22-.151-.35-.108-.722.116-.978.16-.185.411-.29.694-.29.126 0 .26.023.394.069.477.164.925.208 1.235.118.087-.026.148-.11.143-.196l-.013-.195c-.08-1.158-.19-2.746.268-3.686C7.847 1.253 11.27 1 12.194 1h.012z" />
    </svg>
  );
}

export function Index() {
  return (
    <CartProvider>
      <IndexContent />
    </CartProvider>
  );
}

function IndexContent() {
  const [lang, setLang] = useState<Lang>("ar");
  const [categories, setCategories] = useState<FoodusCategory[]>([]);
  const [products, setProducts] = useState<FoodusProduct[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(false);
  const [active, setActive] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const t = T[lang];
  const isAr = lang === "ar";

  const {
    itemCount,
    totalHalalas,
    isOpen,
    setIsOpen,
    addItem,
    decrement,
    getItemQty,
    setTables,
    syncMenuProducts,
    session,
    tableNumber,
    setTableNumber,
    callingWaiter,
    cancellingWaiter,
    activeServiceCall,
    waiterCallCount,
    waiterCallsRemaining,
    waiterMaxCalls,
    waiterStatus,
    waiterError,
    waiterErrorAr,
    dismissWaiterStatus,
    callWaiterForTable,
    cancelWaiterCall,
  } = useCart();

  const [waiterModalOpen, setWaiterModalOpen] = useState(false);
  const [modalTableInput, setModalTableInput] = useState("");
  const [serviceCallType, setServiceCallType] = useState<FoodusServiceCallType>("call_waiter");
  const [serviceNote, setServiceNote] = useState("");
  const waiterLimitReached = waiterCallsRemaining <= 0;
  const hasActiveSession = Boolean(session?.sessionToken) || Boolean(
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("table")?.trim()
  );
  const activeSessionTable = (session?.tableNumber || tableNumber).trim();

  const loadMenu = useCallback(
    async (silent = false) => {
      if (!silent) {
        setMenuLoading(true);
        setMenuError(false);
      }
      try {
        const data = await fetchFoodusMenu();
        setCategories(data.categories);
        setProducts(data.products);
        setTables(data.tables || []);
        syncMenuProducts(data.products);
        setActive((prev) =>
          prev && data.categories.some((c) => c.id === prev) ? prev : data.categories[0]?.id || ""
        );
      } catch {
        if (!silent) setMenuError(true);
      } finally {
        if (!silent) setMenuLoading(false);
      }
    },
    [setTables, syncMenuProducts]
  );

  useEffect(() => {
    void loadMenu(false);

    const intervalId = window.setInterval(() => {
      void loadMenu(true);
    }, 12000);

    const handleFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void loadMenu(true);
      }
    };
    window.addEventListener("focus", handleFocusOrVisible);
    document.addEventListener("visibilitychange", handleFocusOrVisible);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocusOrVisible);
      document.removeEventListener("visibilitychange", handleFocusOrVisible);
    };
  }, [loadMenu]);

  const activeCat = useMemo(
    () => categories.find((c) => c.id === active) ?? categories[0],
    [categories, active]
  );

  const activeProducts = useMemo(() => {
    if (!activeCat) return [];
    return products.filter((p) => p.categoryId === activeCat.id);
  }, [products, activeCat]);

  useEffect(() => {
    if (!active) return;
    const el = tabsRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${active}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  const scrollToMenu = () => {
    menuRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleLang = () => setLang((l) => (l === "ar" ? "en" : "ar"));

  const handleTopWaiterClick = () => {
    if (!hasActiveSession) {
      setModalTableInput(tableNumber.trim());
    }
    setWaiterModalOpen(true);
  };

  const handleSubmitServiceCall = async (e: React.FormEvent) => {
    e.preventDefault();
    const picked = hasActiveSession ? activeSessionTable : modalTableInput.trim();
    if (!picked) return;
    if (!hasActiveSession) {
      setTableNumber(picked);
    }
    const ok = await callWaiterForTable(picked, serviceNote, serviceCallType);
    if (ok) {
      setServiceNote("");
      setWaiterModalOpen(false);
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`min-h-screen bg-background text-foreground overflow-x-hidden ${
        isAr ? "font-arabic" : ""
      }`}
    >
      {/* Top Floating Controls: Language Switcher, Centered Call Waiter, & Cart */}
      <div className="pointer-events-none fixed top-5 inset-x-0 z-50 flex items-center justify-between gap-2 px-4 sm:px-8">
        {/* Language button */}
        <button
          onClick={toggleLang}
          aria-label="Switch language"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-gold/40 bg-background/80 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-gold backdrop-blur-xl shadow-gold transition-all hover:border-gold hover:shadow-glow-gold hover:scale-105 active:scale-95"
        >
          <Languages className="h-4 w-4" />
          <span>{t.switchTo}</span>
        </button>

        {/* Centered Call Waiter button */}
        <button
          type="button"
          onClick={handleTopWaiterClick}
          disabled={callingWaiter}
          aria-label={isAr ? "استدعاء النادل" : "Call Waiter"}
          className={`pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold backdrop-blur-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${
            waiterLimitReached
              ? "border-amber-400/40 bg-background/80 text-amber-300/80"
              : "border-gold/45 bg-background/85 text-gold shadow-gold hover:border-gold hover:shadow-glow-gold"
          }`}
        >
          {callingWaiter ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <BellRing className="h-4 w-4" />
          )}
          <span className="whitespace-nowrap">
            {isAr ? "استدعاء النادل" : "Call Waiter"}
          </span>
          {waiterCallCount > 0 && (
            <span className="font-display text-[11px] text-champagne/90 tabular-nums border-s border-gold/30 ps-1.5">
              {waiterCallCount}/{waiterMaxCalls}
            </span>
          )}
        </button>

        {/* Shopping Cart button */}
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open order cart"
          className="pointer-events-auto inline-flex items-center gap-2 sm:gap-2.5 rounded-full border border-gold/50 bg-background/85 px-3.5 sm:px-4 py-2 text-sm font-bold text-gold backdrop-blur-xl shadow-gold transition-all hover:border-gold hover:shadow-glow-gold hover:scale-105 active:scale-95"
        >
          <div className="relative">
            <ShoppingBag className="h-4 w-4 text-gold" />
            {itemCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                key={itemCount}
                className="absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-black text-black shadow-sm"
              >
                {itemCount}
              </motion.span>
            )}
          </div>
          <span className="font-bold text-xs sm:text-sm">
            {isAr ? "طلباتك" : "Orders"}
          </span>
          {totalHalalas > 0 && (
            <span className="hidden sm:inline font-display text-xs text-champagne tabular-nums border-s border-gold/30 ps-2">
              {formatHalalasCompact(totalHalalas)} ر.س
            </span>
          )}
        </button>
      </div>

      {/* Top Waiter Toast Feedback (when CartDrawer is closed) */}
      <AnimatePresence>
        {!isOpen && waiterStatus !== "idle" && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md"
          >
            <div
              className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs backdrop-blur-2xl shadow-2xl ${
                waiterStatus === "error"
                  ? "border-rose-400/40 bg-[#120d10]/95 text-rose-200"
                  : waiterStatus === "limit"
                    ? "border-amber-400/40 bg-[#12100a]/95 text-amber-100"
                    : "border-gold/40 bg-[#0d0d11]/95 text-champagne"
              }`}
            >
              <BellRing className="h-4 w-4 shrink-0 text-gold mt-0.5" />
              <p className="flex-1 leading-relaxed">
                {waiterStatus === "limit"
                  ? isAr
                    ? waiterErrorAr || "تم الوصول للحد الأقصى لاستدعاء النادل (7 مرات) لهذه الجلسة."
                    : waiterError || "You have reached the 7-call waiter limit for this session."
                  : waiterStatus === "sent"
                    ? isAr
                      ? `تم استدعاء النادل ✓ (متبقي ${waiterCallsRemaining} من ${waiterMaxCalls})`
                      : `Waiter called ✓ (${waiterCallsRemaining} of ${waiterMaxCalls} left)`
                    : isAr
                      ? waiterErrorAr || "تعذر إرسال طلب استدعاء النادل حالياً."
                      : waiterError || "Unable to send waiter call right now."}
              </p>
              <button
                type="button"
                onClick={dismissWaiterStatus}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close notice"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Apple-Style Frosted-Glass Table Service Sheet */}
      <AnimatePresence>
        {waiterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWaiterModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.98 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#0d0d11]/92 p-5 sm:p-6 shadow-2xl backdrop-blur-2xl text-[#F7F4EC] space-y-4 max-h-[90vh] overflow-y-auto"
            >
              {/* Mobile drag handle */}
              <div className="sm:hidden mx-auto -mt-1 mb-2 h-1 w-10 rounded-full bg-[#D4AF37]/35" />

              {/* 1. Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/12 text-[#E5C158] shadow-gold">
                    <BellRing className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#F7F4EC] leading-tight">
                      {isAr ? "خدمة الطاولة" : "Table Service"}
                    </h3>
                    {session?.sessionToken && activeSessionTable && (
                      <span className="mt-1 inline-flex items-center rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E5C158]">
                        {isAr ? `طاولة ${activeSessionTable}` : `Table ${activeSessionTable}`}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWaiterModalOpen(false)}
                  aria-label={isAr ? "إغلاق" : "Close"}
                  className="grid min-h-[44px] min-w-[44px] place-items-center rounded-full border border-[#D4AF37]/25 bg-white/[0.03] text-[#F7F4EC]/70 transition-all hover:border-[#D4AF37]/60 hover:text-[#E5C158] active:scale-[0.97]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 2. Active Call Strip */}
              {activeServiceCall && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#E5C158] animate-pulse" />
                    <span className="text-xs font-semibold text-[#E5C158] truncate">
                      {activeServiceCall.status === "acknowledged"
                        ? isAr
                          ? "النادل في طريقه إليك"
                          : "Waiter acknowledged — on the way"
                        : isAr
                          ? "تم إرسال النداء"
                          : "Waiter call active"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void cancelWaiterCall()}
                    disabled={cancellingWaiter}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 text-xs font-bold text-rose-200 transition-all hover:bg-rose-500/20 active:scale-[0.97] disabled:opacity-50"
                  >
                    {cancellingWaiter && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{isAr ? "إلغاء" : "Cancel"}</span>
                  </button>
                </div>
              )}

              {/* 3. Two Side-by-Side Choice Cards (Left: Request Bill, Right: Call Waiter) */}
              <div dir="ltr" className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setServiceCallType("request_bill")}
                  dir={isAr ? "rtl" : "ltr"}
                  className={`relative flex min-h-[104px] flex-col items-start justify-between rounded-2xl border p-3.5 text-start transition-all active:scale-[0.97] ${
                    serviceCallType === "request_bill"
                      ? "border-[#D4AF37] ring-1 ring-[#D4AF37]/60 bg-[#D4AF37]/12 shadow-gold"
                      : "border-[#D4AF37]/20 bg-white/[0.03] hover:border-[#D4AF37]/45"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`grid h-9 w-9 place-items-center rounded-xl border ${
                        serviceCallType === "request_bill"
                          ? "border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#E5C158]"
                          : "border-white/10 bg-white/[0.04] text-[#F7F4EC]/75"
                      }`}
                    >
                      <Receipt className="h-4 w-4" />
                    </div>
                    {serviceCallType === "request_bill" && (
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-[#D4AF37] text-[#0d0d11]">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5">
                    <p className="text-sm font-bold text-[#F7F4EC]">
                      {isAr ? "طلب الحساب" : "Request Bill"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F7F4EC]/65">
                      {isAr ? "كاش أو شبكة مدى" : "Cash or Mada card"}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setServiceCallType("call_waiter")}
                  dir={isAr ? "rtl" : "ltr"}
                  className={`relative flex min-h-[104px] flex-col items-start justify-between rounded-2xl border p-3.5 text-start transition-all active:scale-[0.97] ${
                    serviceCallType === "call_waiter"
                      ? "border-[#D4AF37] ring-1 ring-[#D4AF37]/60 bg-[#D4AF37]/12 shadow-gold"
                      : "border-[#D4AF37]/20 bg-white/[0.03] hover:border-[#D4AF37]/45"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`grid h-9 w-9 place-items-center rounded-xl border ${
                        serviceCallType === "call_waiter"
                          ? "border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#E5C158]"
                          : "border-white/10 bg-white/[0.04] text-[#F7F4EC]/75"
                      }`}
                    >
                      <BellRing className="h-4 w-4" />
                    </div>
                    {serviceCallType === "call_waiter" && (
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-[#D4AF37] text-[#0d0d11]">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5">
                    <p className="text-sm font-bold text-[#F7F4EC]">
                      {isAr ? "نداء النادل" : "Call Waiter"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F7F4EC]/65">
                      {isAr ? "لأي سبب كان" : "For any reason whatsoever"}
                    </p>
                  </div>
                </button>
              </div>

              {/* 4. Editorial Description Box */}
              <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.07] px-4 py-3 text-xs leading-relaxed text-[#E5C158]/95">
                {serviceCallType === "request_bill"
                  ? isAr
                    ? "سيحضر لك النادل الفاتورة وجهاز الدفع إلى طاولتك مباشرة (كاش أو مدى)."
                    : "Your waiter will bring the bill & payment terminal directly to your table (Cash or Mada)."
                  : isAr
                    ? "اضغط نداء النادل لأي سبب كان — سواءً لتغيير الفحم، طلب ماء، مناديل، تعديل طلبك، أو أي مساعدة أخرى."
                    : "Tap Call Waiter for any reason whatsoever — charcoal/coal change, water, napkins, order help, or anything else."}
              </div>

              {/* 5. Table Number (if no active session), Note & Submit */}
              <form onSubmit={handleSubmitServiceCall} className="space-y-3">
                {!hasActiveSession && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#E5C158]/90">
                      {isAr ? "رقم الطاولة" : "Table Number"}
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      required
                      value={modalTableInput}
                      onChange={(e) => setModalTableInput(e.target.value)}
                      placeholder={isAr ? "أدخل رقم الطاولة (مثال: 5)" : "Enter table number (e.g. 5)"}
                      className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/30 bg-white/[0.04] px-3.5 py-2.5 text-[16px] text-[#F7F4EC] placeholder:text-[#F7F4EC]/40 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}

                <input
                  type="text"
                  maxLength={140}
                  value={serviceNote}
                  onChange={(e) => setServiceNote(e.target.value)}
                  placeholder={
                    isAr
                      ? "ملاحظة اختيارية — مثال: فحم، ماء، دفع شبكة..."
                      : "Optional note — e.g. coal, water, card payment..."
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-white/[0.04] px-3.5 py-2.5 text-[15px] text-[#F7F4EC] placeholder:text-[#F7F4EC]/40 focus:border-[#D4AF37] focus:outline-none"
                />

                {(waiterStatus === "error" || waiterStatus === "limit") && (
                  <p
                    className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                      waiterStatus === "limit"
                        ? "border-amber-400/35 bg-amber-500/10 text-amber-200"
                        : "border-rose-400/35 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    {waiterStatus === "limit"
                      ? isAr
                        ? waiterErrorAr || "تم الوصول للحد الأقصى لاستدعاء النادل (7 مرات) لهذه الجلسة."
                        : waiterError || "You have reached the 7-call waiter limit for this session."
                      : isAr
                        ? waiterErrorAr || "تعذر إرسال الطلب حالياً."
                        : waiterError || "Unable to send request right now."}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    callingWaiter ||
                    waiterLimitReached ||
                    (!hasActiveSession && !modalTableInput.trim())
                  }
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gold-gradient py-3 px-5 text-sm font-bold text-primary-foreground shadow-gold transition-all hover:shadow-glow-gold active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none"
                >
                  {callingWaiter && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {serviceCallType === "request_bill"
                      ? isAr
                        ? "إرسال طلب الحساب"
                        : "Send Bill Request"
                      : isAr
                        ? "إرسال نداء النادل الآن"
                        : "Call Waiter Now"}
                  </span>
                </button>

                <p className="text-center text-[11px] font-medium text-[#F7F4EC]/55 tabular-nums">
                  {isAr
                    ? `النداءات المتبقية: ${waiterCallsRemaining} / ${waiterMaxCalls}`
                    : `Calls remaining: ${waiterCallsRemaining} / ${waiterMaxCalls}`}
                </p>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HERO */}
      <section className="relative h-screen w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: `url(${heroImg})` }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" aria-hidden />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,var(--background)_90%)]" aria-hidden />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="flex items-center gap-3 text-gold/80"
          >
            <span className="h-px w-10 bg-gold/60" />
            <Sparkles className="h-4 w-4" />
            <span className="font-display italic tracking-[0.35em] text-xs">{t.tagline}</span>
            <Sparkles className="h-4 w-4" />
            <span className="h-px w-10 bg-gold/60" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.4 }}
            className="mt-6 text-6xl sm:text-7xl md:text-8xl font-black tracking-tight"
            style={{ color: "var(--champagne)" }}
          >
            {t.brand}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="mt-2 font-display italic text-gold tracking-[0.4em] text-sm uppercase"
          >
            {t.subBrand}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.75 }}
            className="mt-6 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed"
          >
            {t.hero}
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={scrollToMenu}
            className="group relative mt-10 overflow-hidden rounded-full bg-gold-gradient px-10 py-4 text-primary-foreground font-bold text-base shadow-gold transition-all hover:shadow-glow-gold"
          >
            <span className="relative z-10">{t.cta}</span>
            <span className="absolute inset-0 -translate-x-full bg-white/20 transition-transform duration-700 group-hover:translate-x-full" />
          </motion.button>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <div className="h-10 w-6 rounded-full border border-gold/40 flex items-start justify-center p-1.5">
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-1.5 w-1 rounded-full bg-gold"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* MENU */}
      <section ref={menuRef} id="menu" className="relative pb-24">
        <div className="mx-auto max-w-6xl px-4 pt-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="font-display italic text-gold tracking-[0.35em] text-xs">{t.menuKicker}</p>
            <h2
              className="mt-3 text-4xl sm:text-5xl font-black tracking-tight"
              style={{ color: "var(--champagne)" }}
            >
              {t.menuTitle}
            </h2>
            <div className="mx-auto mt-4 h-px w-24 bg-gradient-to-l from-transparent via-gold to-transparent" />
          </motion.div>
        </div>

        {/* Sticky tabs */}
        {categories.length > 0 && (
          <div className="sticky top-0 z-30 mt-10 border-y border-gold/10 bg-background/70 backdrop-blur-xl">
            <div
              ref={tabsRef}
              className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-4 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: "none" }}
            >
              {categories.map((cat) => {
                const isActive = activeCat?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    data-tab={cat.id}
                    onClick={() => setActive(cat.id)}
                    className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                      isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-gold"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeTab"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gold-gradient shadow-gold"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">
                      {isAr ? cat.nameAr : cat.nameEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Items grid / Loading / Offline fallback */}
        <div className="mx-auto max-w-6xl px-4 pt-12">
          {menuLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-gold mb-4" />
              <p className="text-sm text-muted-foreground">
                {isAr ? "جاري تحميل القائمة المباشرة..." : "Loading live menu..."}
              </p>
            </div>
          ) : menuError ? (
            <div className="glass-card mx-auto max-w-md rounded-2xl p-8 text-center">
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                <WifiOff className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-champagne">
                {isAr ? "تعذر الاتصال بالقائمة" : "Unable to load live menu"}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
                {isAr
                  ? "يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى."
                  : "Please check your connection and try again."}
              </p>
              <button
                type="button"
                onClick={() => loadMenu()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-gold hover:shadow-glow-gold transition-all"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{isAr ? "إعادة المحاولة" : "Retry"}</span>
              </button>
            </div>
          ) : activeCat ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCat.id + lang}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {activeProducts.map((item, i) => {
                  const name = isAr ? item.nameAr : item.nameEn;
                  const desc = isAr ? item.descriptionAr : item.descriptionEn;
                  const qty = getItemQty(item.id);

                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: Math.min(i * 0.05, 0.6) }}
                      whileHover={{ y: -6 }}
                      className={`glass-card group relative overflow-hidden rounded-2xl p-4 transition-all duration-500 hover:border-gold/60 hover:shadow-glow-gold flex flex-col justify-between ${
                        qty > 0 ? "border-gold/50 shadow-gold" : ""
                      }`}
                    >
                      <div className="absolute inset-0 opacity-0 bg-gradient-to-br from-gold/10 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-100" />
                      
                      <div className="relative flex items-stretch gap-4">
                        {/* Thumbnail */}
                        <div className="relative shrink-0 h-24 w-24 sm:h-28 sm:w-28 overflow-hidden rounded-xl ring-1 ring-gold/25">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                          ) : (
                            <div
                              className="relative h-full w-full flex flex-col items-center justify-center p-2 text-center select-none overflow-hidden"
                              style={{
                                background:
                                  "radial-gradient(circle at 50% 35%, color-mix(in oklab, var(--gold) 18%, transparent), transparent 70%), linear-gradient(145deg, color-mix(in oklab, var(--charcoal) 85%, transparent), color-mix(in oklab, var(--onyx) 98%, transparent))",
                              }}
                            >
                              <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-gold/25" />
                              <span className="font-display italic text-[8px] tracking-[0.22em] uppercase text-gold/70 mb-1">
                                LAVOA
                              </span>
                              {activeCat.id.includes("shisha") ? (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-6 w-6 text-gold/85 mb-1 shrink-0"
                                  aria-hidden="true"
                                >
                                  <path d="M10 3h4l-1 3h-2l-1-3z" />
                                  <path d="M12 6v4" />
                                  <path d="M9.5 10h5" />
                                  <path d="M12 10c-2.5 2-4 4.2-4 6.5A4 4 0 0 0 12 20.5a4 4 0 0 0 4-4c0-2.3-1.5-4.5-4-6.5z" />
                                  <path d="M8.5 20.5h7" />
                                  <path d="M14.5 13.5c2 0 3.5 1 3.5 2.5s-1 2.5 1.5 3.5" />
                                </svg>
                              ) : (
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="h-px w-3 bg-gold/50" />
                                  <span className="h-1 w-1 rotate-45 bg-gold/80" />
                                  <span className="h-px w-3 bg-gold/50" />
                                </div>
                              )}
                              <span
                                className="text-[11px] sm:text-xs font-bold leading-snug line-clamp-2 px-1"
                                style={{ color: "var(--champagne)" }}
                              >
                                {name}
                              </span>
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5 rounded-xl" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-base sm:text-lg font-bold text-foreground leading-tight flex-1">
                              {name}
                            </h3>
                            <div
                              className="shrink-0 rounded-full border border-gold/50 px-2.5 py-0.5"
                              style={{ backgroundColor: "color-mix(in oklab, var(--onyx) 85%, transparent)" }}
                            >
                              <span
                                className="font-display font-bold text-sm tabular-nums"
                                style={{ color: "var(--champagne)" }}
                              >
                                S.R {formatHalalas(item.base_price_halalas)}
                              </span>
                            </div>
                          </div>
                          {desc && (
                            <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
                              {desc}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Order Action Footer */}
                      <div className="relative mt-4 pt-3 flex items-center justify-between border-t border-gold/20">
                        <span className="text-[11px] font-medium text-muted-foreground/80">
                          {item.isAvailable === false || item.is_available === false || item.soldOut === true
                            ? isAr
                              ? "غير متوفر حالياً"
                              : "Currently unavailable"
                            : isAr
                              ? "إضافة إلى طلبك"
                              : "Add to order"}
                        </span>

                        {item.isAvailable === false || item.is_available === false || item.soldOut === true ? (
                          <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-muted-foreground cursor-not-allowed">
                            {isAr ? "نفد" : "Sold Out"}
                          </span>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addItem(item)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-bold text-gold transition-all hover:bg-gold hover:text-black hover:shadow-gold hover:scale-105 active:scale-95"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>{isAr ? "أضف" : "Add"}</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-onyx px-2 py-0.5 shadow-gold">
                            <button
                              type="button"
                              onClick={() => decrement(item.id)}
                              className="grid h-6 w-6 place-items-center rounded-full text-gold hover:bg-gold/20 transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-black tabular-nums text-champagne">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItem(item)}
                              className="grid h-6 w-6 place-items-center rounded-full text-gold hover:bg-gold/20 transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          ) : null}
        </div>
      </section>

      {/* Floating Bottom Cart Bar (Appears when items are in cart) */}
      <AnimatePresence>
        {itemCount > 0 && !isOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-md"
          >
            <button
              onClick={() => setIsOpen(true)}
              className="flex w-full items-center justify-between rounded-full bg-gold-gradient p-3.5 px-6 font-bold text-black shadow-glow-gold transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-black/20 text-black">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div className="text-start">
                  <span className="block text-sm font-black leading-tight">
                    {isAr ? `عرض السلة (${itemCount})` : `View Order (${itemCount})`}
                  </span>
                  <span className="block text-[11px] opacity-80">
                    {isAr ? "اضغط لإتمام وإرسال الطلب" : "Tap to complete checkout"}
                  </span>
                </div>
              </div>
              <span className="font-display text-lg font-black tabular-nums">
                {formatHalalas(totalHalalas)} ر.س
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <CartDrawer lang={lang} />

      {/* FOOTER */}
      <footer className="relative border-t border-gold/20 bg-charcoal/40 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex flex-col items-center gap-8 text-center">
            <div>
              <p className="font-display italic text-gold tracking-[0.35em] text-xs">
                Midnight Luxury
              </p>
              <h3
                className="mt-2 text-4xl font-black tracking-tight"
                style={{ color: "var(--champagne)" }}
              >
                {t.brand}
              </h3>
              <p className="mt-3 text-sm text-muted-foreground">{t.footerTag}</p>
            </div>

            <div className="flex items-center gap-4">
              <a href="https://www.instagram.com/lavoacafe?igsh=Z3VkM3JzbjViaW83" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-gold/30 text-gold transition-all hover:border-gold hover:shadow-glow-gold hover:scale-110">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="https://www.tiktok.com/@lavoa.lounge?_r=1&_t=ZS-98FbVBGHe4a" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="grid h-11 w-11 place-items-center rounded-full border border-gold/30 text-gold transition-all hover:border-gold hover:shadow-glow-gold hover:scale-110">
                <TikTokIcon className="h-5 w-5" />
              </a>
              <a href="https://snapchat.com/t/HlrUtOz8" target="_blank" rel="noopener noreferrer" aria-label="Snapchat" className="grid h-11 w-11 place-items-center rounded-full border border-gold/30 text-gold transition-all hover:border-gold hover:shadow-glow-gold hover:scale-110">
                <SnapchatIcon className="h-5 w-5" />
              </a>
              <a href="https://maps.app.goo.gl/K53Upe4tXqj4FEmB8" target="_blank" rel="noopener noreferrer" aria-label="Google Maps" className="grid h-11 w-11 place-items-center rounded-full border border-gold/30 text-gold transition-all hover:border-gold hover:shadow-glow-gold hover:scale-110">
                <MapPin className="h-5 w-5" />
              </a>
            </div>

            <div className="mx-auto h-px w-24 bg-gradient-to-l from-transparent via-gold/40 to-transparent" />
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} {t.brand}. {t.rights}.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
