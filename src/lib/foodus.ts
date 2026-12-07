const DEFAULT_API_BASE = "https://foodus.boj87676.workers.dev";
const DEFAULT_SLUG = "lavoa-lounge";

function getEnv(key: string): string | undefined {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv && metaEnv[key]) return metaEnv[key];
  return undefined;
}

export const FOODUS_API_BASE = (
  getEnv("NEXT_PUBLIC_FOODUS_API_BASE") ||
  getEnv("VITE_FOODUS_API_BASE") ||
  DEFAULT_API_BASE
).replace(/\/+$/, "");

export const FOODUS_SLUG =
  getEnv("NEXT_PUBLIC_FOODUS_SLUG") ||
  getEnv("VITE_FOODUS_SLUG") ||
  DEFAULT_SLUG;

export type FoodusCategory = {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  sortOrder?: number;
};

export type FoodusModifierOption = {
  id: string;
  nameAr: string;
  nameEn: string;
  priceDeltaHalalas?: number;
  price_delta_halalas?: number;
};

export type FoodusModifierGroup = {
  id: string;
  nameAr: string;
  nameEn: string;
  minSelect?: number;
  maxSelect?: number;
  required?: boolean;
  options: FoodusModifierOption[];
};

export type FoodusProduct = {
  id: string;
  categoryId: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  calories?: number | null;
  base_price_halalas: number;
  formatted_sar?: string;
  modifierGroupIds?: string[];
  isAvailable?: boolean;
  is_available?: boolean;
  soldOut?: boolean;
};

export type FoodusTable = {
  table_number: string;
  labelAr?: string;
  labelEn?: string;
  capacity?: number;
};

export type FoodusMenuResponse = {
  restaurant: {
    slug: string;
    nameAr: string;
    nameEn: string;
  };
  branch: {
    id: string;
    nameAr: string;
    nameEn: string;
    operatingStatus?: string;
  };
  currency: string;
  taxMode?: string;
  vatRatePercent?: number;
  categories: FoodusCategory[];
  products: FoodusProduct[];
  modifierGroups?: FoodusModifierGroup[];
  tables?: FoodusTable[];
  tableNumbers?: string[];
};

export type StoredTableSession = {
  sessionToken: string;
  tableNumber: string;
  expiresAt?: string;
};

export type FoodusOrderItemInput = {
  productId: string;
  quantity: number;
  modifierOptionIds?: string[];
  notes?: string;
};

export type FoodusOrderPayload = {
  tableNumber: string;
  items: FoodusOrderItemInput[];
  sessionToken?: string;
  idempotencyKey: string;
};

export type FoodusOrderResponse = {
  sessionToken: string;
  tableNumber: string;
  expiresAt?: string;
  orderId?: string;
  status?: string;
};

export type FoodusSessionItem = {
  id?: string;
  productId?: string;
  nameAr?: string;
  nameEn?: string;
  name?: string;
  quantity: number;
  unitPriceHalalas?: number;
  unit_price_halalas?: number;
  lineTotalHalalas?: number;
  line_total_halalas?: number;
  total_halalas?: number;
  formatted_total_sar?: string;
  status?: string;
  readinessStatus?: string;
  readinessLabelAr?: string;
  readinessLabelEn?: string;
  notes?: string | null;
};

export type FoodusSessionOrder = {
  id: string;
  status?: string;
  readinessStatus?: string;
  readinessLabelAr?: string;
  readinessLabelEn?: string;
  createdAt?: string;
  created_at?: string;
  items?: FoodusSessionItem[];
  totalHalalas?: number;
  total_halalas?: number;
  formatted_total_sar?: string;
};

export type FoodusSessionBill = {
  subtotal_halalas?: number;
  vat_halalas?: number;
  total_halalas?: number;
  formatted_subtotal_sar?: string;
  formatted_vat_sar?: string;
  formatted_total_sar?: string;
};

export type FoodusSessionResponse = {
  sessionToken?: string;
  tableNumber: string;
  expiresAt?: string;
  status?: string;
  vatRatePercent?: number;
  formattedTotalSpentSar?: string;
  bill?: FoodusSessionBill;
  subtotalHalalas?: number;
  subtotal_halalas?: number;
  vatHalalas?: number;
  vat_halalas?: number;
  taxHalalas?: number;
  tax_halalas?: number;
  totalHalalas?: number;
  total_halalas?: number;
  grandTotalHalalas?: number;
  grand_total_halalas?: number;
  items?: FoodusSessionItem[];
  orders?: FoodusSessionOrder[];
};

export type FoodusServiceCallType = "call_waiter" | "request_bill";

export type FoodusServiceCallResponse = {
  sessionToken?: string;
  tableNumber?: string;
  expiresAt?: string;
  callsRemaining?: number;
  maxCalls?: number;
  callsUsed?: number;
  callType?: FoodusServiceCallType;
  status?: string;
  acknowledged?: boolean;
};

export class FoodusApiError extends Error {
  status: number;
  code?: string;
  errorAr?: string;

  constructor(status: number, message: string, code?: string, errorAr?: string) {
    super(message);
    this.name = "FoodusApiError";
    this.status = status;
    this.code = code;
    this.errorAr = errorAr;
  }
}

const SESSION_STORAGE_KEY = "lavoa_foodus_session_v1";

/**
 * Format integer halalas as "XX.YY" using pure integer arithmetic (zero float math).
 */
export function formatHalalas(halalas: number): string {
  const safe = Math.round(Number(halalas) || 0);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const riyals = Math.floor(abs / 100);
  const rem = abs % 100;
  return `${sign}${riyals}.${String(rem).padStart(2, "0")}`;
}

/**
 * Format integer halalas compactly (drops ".00" when exact riyals, zero float math).
 */
export function formatHalalasCompact(halalas: number): string {
  const safe = Math.round(Number(halalas) || 0);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const riyals = Math.floor(abs / 100);
  const rem = abs % 100;
  if (rem === 0) return `${sign}${riyals}`;
  return `${sign}${riyals}.${String(rem).padStart(2, "0")}`;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `lavoa_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function sortTableNumbers(tables: FoodusTable[]): FoodusTable[] {
  return [...tables].sort((a, b) => {
    const na = Number(a.table_number);
    const nb = Number(b.table_number);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return a.table_number.localeCompare(b.table_number, undefined, { numeric: true });
  });
}

export function loadStoredSession(): StoredTableSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTableSession;
    if (!parsed?.sessionToken || !parsed?.tableNumber) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: StoredTableSession): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function parseErrorResponse(res: Response): Promise<FoodusApiError> {
  let code: string | undefined;
  let message = `Request failed (${res.status})`;
  let errorAr: string | undefined;
  try {
    const data = (await res.json()) as {
      code?: string;
      error?: string;
      message?: string;
      errorAr?: string;
    };
    code = data.code;
    message = data.error || data.message || message;
    errorAr = data.errorAr;
  } catch {
    // Ignore non-JSON error body
  }
  return new FoodusApiError(res.status, message, code, errorAr);
}

export async function fetchFoodusMenu(): Promise<FoodusMenuResponse> {
  const res = await fetch(`${FOODUS_API_BASE}/api/public/headless/${FOODUS_SLUG}/menu`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const data = (await res.json()) as FoodusMenuResponse;
  const sortedCategories = [...(data.categories || [])].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );
  const tables: FoodusTable[] =
    data.tables && data.tables.length > 0
      ? sortTableNumbers(data.tables)
      : sortTableNumbers((data.tableNumbers || []).map((t) => ({ table_number: t })));

  return {
    ...data,
    categories: sortedCategories,
    products: data.products || [],
    tables,
  };
}

export async function submitFoodusOrder(payload: FoodusOrderPayload): Promise<FoodusOrderResponse> {
  const res = await fetch(`${FOODUS_API_BASE}/api/public/headless/${FOODUS_SLUG}/orders`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as FoodusOrderResponse;
}

export async function fetchFoodusSession(sessionToken: string): Promise<FoodusSessionResponse> {
  const res = await fetch(`${FOODUS_API_BASE}/api/public/headless/${FOODUS_SLUG}/session`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${sessionToken}`,
    },
  });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as FoodusSessionResponse;
}

export async function callFoodusWaiter(params: {
  tableNumber: string;
  sessionToken?: string;
  callType?: FoodusServiceCallType;
  note?: string;
}): Promise<FoodusServiceCallResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (params.sessionToken) {
    headers.Authorization = `Bearer ${params.sessionToken}`;
  }

  const trimmedNote = params.note?.trim();
  const res = await fetch(`${FOODUS_API_BASE}/api/public/headless/${FOODUS_SLUG}/service-call`, {
    method: "POST",
    cache: "no-store",
    headers,
    body: JSON.stringify({
      callType: params.callType ?? "call_waiter",
      tableNumber: params.tableNumber,
      ...(trimmedNote ? { note: trimmedNote } : {}),
      ...(params.sessionToken ? { sessionToken: params.sessionToken } : {}),
    }),
  });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as FoodusServiceCallResponse;
}

export async function cancelFoodusServiceCall(params: {
  sessionToken?: string;
  tableNumber?: string;
}): Promise<FoodusServiceCallResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (params.sessionToken) {
    headers.Authorization = `Bearer ${params.sessionToken}`;
  }

  const res = await fetch(`${FOODUS_API_BASE}/api/public/headless/${FOODUS_SLUG}/service-call`, {
    method: "DELETE",
    cache: "no-store",
    headers,
    body: JSON.stringify({
      ...(params.tableNumber ? { tableNumber: params.tableNumber } : {}),
      ...(params.sessionToken ? { sessionToken: params.sessionToken } : {}),
    }),
  });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as FoodusServiceCallResponse;
}
