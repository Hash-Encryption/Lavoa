import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Utensils,
  Send,
  CheckCircle2,
  Receipt,
  Loader2,
  AlertCircle,
  RefreshCw,
  BellRing,
} from "lucide-react";
import { MAX_WAITER_CALLS, useCart } from "@/lib/cart";
import { formatHalalas, type FoodusSessionItem } from "@/lib/foodus";

type Props = {
  lang: "ar" | "en";
};

const WHATSAPP_NUMBER = "966548111980";

function translateStatus(status: string | undefined, isAr: boolean): string {
  switch ((status || "pending").toLowerCase()) {
    case "confirmed":
    case "accepted":
      return isAr ? "تم التأكيد" : "Confirmed";
    case "preparing":
    case "in_progress":
      return isAr ? "قيد التحضير" : "In Kitchen";
    case "ready":
      return isAr ? "جاهز" : "Ready";
    case "served":
    case "completed":
      return isAr ? "تم التقديم" : "Served";
    case "cancelled":
    case "rejected":
      return isAr ? "ملغي" : "Cancelled";
    default:
      return isAr ? "بانتظار تأكيد الموظف" : "Awaiting Staff Confirmation";
  }
}

function getItemLineHalalas(item: FoodusSessionItem): number {
  if (typeof item.lineTotalHalalas === "number") return item.lineTotalHalalas;
  if (typeof item.line_total_halalas === "number") return item.line_total_halalas;
  if (typeof item.total_halalas === "number") return item.total_halalas;
  const unit = item.unitPriceHalalas ?? item.unit_price_halalas ?? 0;
  return unit * (item.quantity || 1);
}

export function CartDrawer({ lang }: Props) {
  const {
    items,
    itemCount,
    totalHalalas,
    isOpen,
    setIsOpen,
    increment,
    decrement,
    removeItem,
    clearCart,
    tableNumber,
    setTableNumber,
    notes,
    setNotes,
    tables,
    session,
    liveSession,
    sessionLoading,
    submitting,
    submitError,
    clearSubmitError,
    sessionNotice,
    confirmedTableNumber,
    dismissNotice,
    callingWaiter,
    waiterCallCount,
    waiterStatus,
    waiterTableNumber,
    waiterError,
    dismissWaiterStatus,
    refreshSession,
    submitOrder,
    callWaiterForTable,
  } = useCart();

  const [tablePromptError, setTablePromptError] = useState(false);
  const isAr = lang === "ar";
  const remainingWaiterCalls = Math.max(0, MAX_WAITER_CALLS - waiterCallCount);
  const waiterLimitReached = waiterCallCount >= MAX_WAITER_CALLS;

  const activeTable = session?.tableNumber || liveSession?.tableNumber || tableNumber;

  // Flatten session items from either liveSession.orders or liveSession.items
  const billEntries: Array<{ item: FoodusSessionItem; status?: string; key: string }> = [];
  if (liveSession?.orders && liveSession.orders.length > 0) {
    liveSession.orders.forEach((order, oIdx) => {
      (order.items || []).forEach((item, iIdx) => {
        billEntries.push({
          item,
          status: item.status || order.status,
          key: `${order.id || oIdx}-${item.id || iIdx}`,
        });
      });
    });
  } else if (liveSession?.items && liveSession.items.length > 0) {
    liveSession.items.forEach((item, idx) => {
      billEntries.push({
        item,
        status: item.status || liveSession.status,
        key: `${item.id || idx}`,
      });
    });
  }

  const grandTotalHalalas =
    liveSession?.grandTotalHalalas ??
    liveSession?.grand_total_halalas ??
    liveSession?.totalHalalas ??
    liveSession?.total_halalas ??
    billEntries.reduce((sum, entry) => sum + getItemLineHalalas(entry.item), 0);

  const vatHalalas =
    liveSession?.vatHalalas ??
    liveSession?.vat_halalas ??
    liveSession?.taxHalalas ??
    liveSession?.tax_halalas ??
    Math.round((grandTotalHalalas * 15) / 115);

  const subtotalHalalas =
    liveSession?.subtotalHalalas ??
    liveSession?.subtotal_halalas ??
    grandTotalHalalas - vatHalalas;

  const handleConfirmOrder = async () => {
    if (items.length === 0 || submitting) return;
    clearSubmitError();

    const resolvedTable = (session?.tableNumber || tableNumber).trim();
    if (!resolvedTable) {
      setTablePromptError(true);
      return;
    }

    setTablePromptError(false);

    // Build WhatsApp fallback message before submitOrder clears the cart
    const brandTitle = isAr ? "👑 *طلب جديد من لاڤوا لاونج | LAVOA*" : "👑 *New Order from LAVOA LOUNGE*";
    const divider = "━━━━━━━━━━━━━━━━━━━━";
    const typeText = isAr
      ? `📍 نوع الطلب: جلسة داخل اللاونج (طاولة: ${resolvedTable})`
      : `📍 Order Type: Dine-in (Table: ${resolvedTable})`;
    const itemsHeader = isAr ? "📋 *تفاصيل الأصناف:*" : "📋 *Order Items:*";
    const itemsList = items
      .map((item) => {
        const title = isAr ? item.name : item.nameEn;
        const linePrice = formatHalalas(item.priceHalalas * item.qty);
        return `• ${item.qty}× ${title} — ${linePrice} ر.س`;
      })
      .join("\n");
    const totalText = isAr
      ? `💵 *المجموع الإجمالي: ${formatHalalas(totalHalalas)} ر.س*`
      : `💵 *Total Amount: S.R ${formatHalalas(totalHalalas)}*`;
    const notesText = notes.trim()
      ? isAr
        ? `\n📝 ملاحظات: ${notes.trim()}`
        : `\n📝 Special Requests: ${notes.trim()}`
      : "";
    const message = `${brandTitle}\n${divider}\n${typeText}\n${divider}\n${itemsHeader}\n${itemsList}\n${divider}\n${totalText}${notesText}\n${divider}\n${
      isAr ? "شكراً لكم، بانتظار تأكيد الطلب ✨" : "Thank you, awaiting your confirmation ✨"
    }`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    // Open synchronously in user gesture so mobile/Safari doesn't block the popup
    window.open(waUrl, "_blank", "noopener,noreferrer");

    await submitOrder(resolvedTable);
  };

  const handleCallWaiter = async () => {
    if (callingWaiter) return;
    if (!session?.sessionToken && !tableNumber.trim()) {
      setTablePromptError(true);
      return;
    }
    setTablePromptError(false);
    await callWaiterForTable(tableNumber);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: isAr ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isAr ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className={`absolute top-0 bottom-0 ${
              isAr ? "left-0" : "right-0"
            } flex w-full max-w-md flex-col border-x border-gold/30 bg-[#0d0d11]/95 text-foreground shadow-2xl backdrop-blur-2xl`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gold/20 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-gold/15 text-gold border border-gold/30 shadow-gold">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-display" style={{ color: "var(--champagne)" }}>
                    {isAr ? "طلباتك" : "Your Order"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {itemCount}{" "}
                    {isAr
                      ? itemCount === 1
                        ? "صنف محدد"
                        : "أصناف محددة"
                      : itemCount === 1
                        ? "item"
                        : "items"}
                    {session?.tableNumber && (
                      <span className="text-gold">
                        {" "}
                        • {isAr ? `طاولة ${session.tableNumber}` : `Table ${session.tableNumber}`}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-rose-400 transition-colors px-2 py-1 rounded-md hover:bg-white/5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isAr ? "تفريغ" : "Clear"}</span>
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-gold/20 text-muted-foreground hover:border-gold hover:text-gold transition-colors"
                  aria-label="Close cart"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-gold/30">
              {/* Session Notices (Confirmed / Expired 410) */}
              {sessionNotice === "expired" && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <p className="flex-1 leading-relaxed">
                    {isAr
                      ? "تم إغلاق جلسة الطاولة أو انتهت صلاحيتها. يمكنك بدء طلب جديد الآن."
                      : "Your previous table session has ended. You can start a new order now."}
                  </p>
                  <button
                    onClick={dismissNotice}
                    className="text-amber-300/70 hover:text-amber-200"
                    aria-label="Dismiss notice"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {sessionNotice === "confirmed" && confirmedTableNumber && (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                  <p className="flex-1 leading-relaxed font-medium">
                    {isAr
                      ? `تم إرسال طلبك لطاولة ${confirmedTableNumber} — جاري التأكيد من الموظف`
                      : `Order sent for Table ${confirmedTableNumber} — awaiting staff confirmation`}
                  </p>
                  <button
                    onClick={dismissNotice}
                    className="text-emerald-300/70 hover:text-emerald-200"
                    aria-label="Dismiss confirmation"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Waiter Call Status Feedback */}
              {waiterStatus === "limit" && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <p className="flex-1 leading-relaxed font-medium">
                    {isAr
                      ? "تم الوصول للحد الأقصى لاستدعاء النادل (7 مرات) لهذه الجلسة."
                      : "You have reached the 7-call waiter limit for this session."}
                  </p>
                  <button
                    onClick={dismissWaiterStatus}
                    className="text-amber-300/70 hover:text-amber-200"
                    aria-label="Dismiss waiter limit notice"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {waiterStatus === "sent" && (
                <div className="flex items-start gap-3 rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-xs text-champagne">
                  <BellRing className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <p className="flex-1 leading-relaxed font-medium">
                    {isAr
                      ? `تم استدعاء النادل لطاولة ${waiterTableNumber} — سيصلك خلال لحظات (متبقي ${remainingWaiterCalls} من ${MAX_WAITER_CALLS})`
                      : `Waiter called for Table ${waiterTableNumber} — someone will be right with you (${remainingWaiterCalls} of ${MAX_WAITER_CALLS} calls remaining)`}
                  </p>
                  <button
                    onClick={dismissWaiterStatus}
                    className="text-gold/70 hover:text-gold"
                    aria-label="Dismiss waiter notice"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {waiterStatus === "duplicate" && (
                <div className="flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/10 p-3.5 text-xs text-champagne">
                  <BellRing className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                  <p className="flex-1 leading-relaxed">
                    {isAr
                      ? `تم إرسال طلب استدعاء النادل لطاولة ${waiterTableNumber} — الموظف في طريقه إليك (متبقي ${remainingWaiterCalls} من ${MAX_WAITER_CALLS})`
                      : `Waiter call active for Table ${waiterTableNumber} — staff is on the way (${remainingWaiterCalls} of ${MAX_WAITER_CALLS} calls remaining)`}
                  </p>
                  <button
                    onClick={dismissWaiterStatus}
                    className="text-gold/70 hover:text-gold"
                    aria-label="Dismiss waiter notice"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {waiterStatus === "error" && (
                <div className="flex items-start gap-3 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                  <p className="flex-1 leading-relaxed">
                    {waiterError ||
                      (isAr
                        ? "تعذر إرسال طلب استدعاء النادل حالياً."
                        : "Unable to send waiter call right now.")}
                  </p>
                  <button
                    onClick={dismissWaiterStatus}
                    className="text-rose-300/70 hover:text-rose-200"
                    aria-label="Dismiss waiter error"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Live Running Bill Section (when sessionToken exists) */}
              {session?.sessionToken && (
                <div className="rounded-xl border border-gold/30 bg-black/50 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-gold" />
                      <h4 className="text-sm font-bold text-champagne">
                        {isAr
                          ? `طلباتي — طاولة ${activeTable}`
                          : `My Orders — Table ${activeTable}`}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => refreshSession()}
                      disabled={sessionLoading}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/25 px-2.5 py-1 text-[11px] text-gold hover:border-gold transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${sessionLoading ? "animate-spin" : ""}`} />
                      <span>{isAr ? "تحديث" : "Refresh"}</span>
                    </button>
                  </div>

                  {sessionLoading && billEntries.length === 0 ? (
                    <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin text-gold" />
                      <span>{isAr ? "جاري تحميل الفاتورة..." : "Loading current bill..."}</span>
                    </div>
                  ) : billEntries.length > 0 ? (
                    <>
                      <div className="space-y-2 max-h-48 overflow-y-auto pe-1">
                        {billEntries.map(({ item, status, key }) => {
                          const title = isAr
                            ? item.nameAr || item.name || item.nameEn || ""
                            : item.nameEn || item.name || item.nameAr || "";
                          const lineHalalas = getItemLineHalalas(item);
                          return (
                            <div
                              key={key}
                              className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-foreground truncate">
                                  {item.quantity}× {title}
                                </p>
                                {item.notes && (
                                  <p className="mt-0.5 text-[10px] text-muted-foreground truncate">
                                    {item.notes}
                                  </p>
                                )}
                                <span className="inline-block mt-0.5 text-[10px] text-gold/80">
                                  {translateStatus(status, isAr)}
                                </span>
                              </div>
                              <span className="font-display font-bold text-champagne tabular-nums shrink-0">
                                S.R {formatHalalas(lineHalalas)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="border-t border-gold/20 pt-2.5 space-y-1 text-xs">
                        <div className="flex justify-between text-muted-foreground">
                          <span>{isAr ? "المجموع قبل الضريبة" : "Subtotal"}</span>
                          <span className="tabular-nums">S.R {formatHalalas(subtotalHalalas)}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>{isAr ? "ضريبة القيمة المضافة (15%)" : "VAT (15%)"}</span>
                          <span className="tabular-nums">S.R {formatHalalas(vatHalalas)}</span>
                        </div>
                        <div className="flex justify-between pt-1 text-sm font-bold text-gold">
                          <span>{isAr ? "إجمالي المصروف" : "Total Spent"}</span>
                          <span className="font-display tabular-nums">
                            S.R {formatHalalas(grandTotalHalalas)}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {isAr
                        ? "جلستك مفتوحة لهذه الطاولة. يمكنك إضافة طلبات جديدة أدناه."
                        : "Your table session is open. Add items to send another round."}
                    </p>
                  )}
                </div>
              )}

              {/* Cart Items or Empty State */}
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-8 px-4">
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-gold/10 border border-gold/25 text-gold/60 mb-4">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h4 className="text-lg font-bold text-foreground">
                    {session?.sessionToken
                      ? isAr
                        ? "أضف جولة جديدة لفاتورتك"
                        : "Add another round to your bill"
                      : isAr
                        ? "سلتك فارغة حالياً"
                        : "Your order is empty"}
                  </h4>
                  <p className="mt-2 text-sm text-muted-foreground max-w-xs">
                    {session?.sessionToken
                      ? isAr
                        ? "اختر أصنافاً إضافية من القائمة لإضافتها مباشرة على نفس الطاولة."
                        : "Pick more items from the menu to add straight onto your open table bill."
                      : isAr
                        ? "تصفح قائمتنا الفاخرة واختر ما يناسب ذائقتك من القهوة، الحلويات، والمشروبات."
                        : "Explore our menu and add your favorite coffees, desserts, or shisha."}
                  </p>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="mt-6 rounded-full bg-gold-gradient px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-gold hover:shadow-glow-gold transition-all"
                  >
                    {session?.sessionToken
                      ? isAr
                        ? "إضافة أصناف أخرى"
                        : "Add More Items"
                      : isAr
                        ? "استكشف القائمة"
                        : "Browse Menu"}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => {
                    const name = isAr ? item.name : item.nameEn;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-xl border border-gold/20 bg-white/[0.02] p-3 transition-colors hover:border-gold/40"
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={name}
                            className="h-16 w-16 shrink-0 rounded-lg object-cover ring-1 ring-gold/20"
                          />
                        ) : (
                          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-onyx border border-gold/20">
                            <Utensils className="h-6 w-6 text-gold/40" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-foreground leading-tight truncate">
                            {name}
                          </h4>
                          <div className="mt-1 text-xs text-gold/80 font-display">
                            S.R {formatHalalas(item.priceHalalas)}
                          </div>

                          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-onyx/80 px-2 py-0.5">
                            <button
                              onClick={() => decrement(item.id)}
                              className="grid h-5 w-5 place-items-center rounded-full text-muted-foreground hover:text-gold transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-bold tabular-nums text-foreground">
                              {item.qty}
                            </span>
                            <button
                              onClick={() => increment(item.id)}
                              className="grid h-5 w-5 place-items-center rounded-full text-muted-foreground hover:text-gold transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col items-end justify-between self-stretch">
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-muted-foreground/60 hover:text-rose-400 transition-colors p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-display text-sm font-bold text-gold tabular-nums">
                            S.R {formatHalalas(item.priceHalalas * item.qty)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Table Number Picker, Notes & Call Waiter */}
              <div className="mt-4 space-y-4 rounded-xl border border-gold/25 bg-black/40 p-4">
                {!session?.sessionToken ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="lavoa-table-select"
                      className="block text-xs font-bold uppercase tracking-wider text-gold"
                    >
                      {isAr ? "رقم الطاولة *" : "Table Number *"}
                    </label>
                    {tables.length > 0 ? (
                      <select
                        id="lavoa-table-select"
                        value={tableNumber}
                        onChange={(e) => {
                          setTableNumber(e.target.value);
                          setTablePromptError(false);
                        }}
                        className={`w-full rounded-lg border bg-onyx/90 px-3 py-2.5 text-[16px] text-foreground focus:border-gold focus:outline-none ${
                          tablePromptError ? "border-amber-400 ring-1 ring-amber-400/50" : "border-gold/30"
                        }`}
                      >
                        <option value="">
                          {isAr ? "— اختر رقم طاولتك —" : "— Select your table —"}
                        </option>
                        {tables.map((t) => (
                          <option key={t.table_number} value={t.table_number}>
                            {isAr
                              ? t.labelAr || `طاولة ${t.table_number}`
                              : t.labelEn || `Table ${t.table_number}`}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="lavoa-table-select"
                        type="text"
                        value={tableNumber}
                        onChange={(e) => {
                          setTableNumber(e.target.value);
                          setTablePromptError(false);
                        }}
                        placeholder={isAr ? "أدخل رقم الطاولة" : "Enter table number"}
                        className={`w-full rounded-lg border bg-onyx/80 px-3 py-2.5 text-[16px] text-foreground placeholder:text-muted-foreground/50 focus:border-gold focus:outline-none ${
                          tablePromptError ? "border-amber-400 ring-1 ring-amber-400/50" : "border-gold/30"
                        }`}
                      />
                    )}
                    {tablePromptError && (
                      <p className="text-xs text-amber-300">
                        {isAr
                          ? "يرجى اختيار رقم الطاولة أولاً."
                          : "Please select your table number first."}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {isAr ? "طاولتك الحالية" : "Active table"}
                    </span>
                    <span className="rounded-full border border-gold/40 bg-gold/15 px-3 py-1 font-bold text-gold">
                      {isAr ? `طاولة ${session.tableNumber}` : `Table ${session.tableNumber}`}
                    </span>
                  </div>
                )}

                {items.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <label className="text-xs text-muted-foreground">
                      {isAr ? "ملاحظات إضافية (اختياري)" : "Special Requests (Optional)"}
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      placeholder={
                        isAr
                          ? "مثال: سكر زيادة، خالي من الثلج، رأس أناناس..."
                          : "Any preferences or notes..."
                      }
                      className="w-full rounded-lg border border-gold/30 bg-onyx/80 px-3 py-2.5 text-[16px] text-foreground placeholder:text-muted-foreground/50 focus:border-gold focus:outline-none resize-none"
                    />
                  </div>
                )}

                {/* Call Waiter Button */}
                <button
                  type="button"
                  disabled={callingWaiter || waiterLimitReached}
                  onClick={handleCallWaiter}
                  className="w-full flex items-center justify-center gap-2 rounded-full border border-gold/40 bg-gold/10 py-2.5 px-4 text-xs sm:text-sm font-bold text-gold transition-all hover:bg-gold/20 hover:border-gold disabled:opacity-50 disabled:pointer-events-none"
                >
                  {callingWaiter ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <BellRing className="h-4 w-4" />
                  )}
                  <span>
                    {waiterLimitReached
                      ? isAr
                        ? "تم الوصول للحد الأقصى (7/7)"
                        : "Waiter Call Limit Reached (7/7)"
                      : callingWaiter
                        ? isAr
                          ? "جاري استدعاء النادل..."
                          : "Calling waiter..."
                        : isAr
                          ? `استدعاء النادل (${waiterCallCount}/${MAX_WAITER_CALLS})`
                          : `Call Waiter (${waiterCallCount}/${MAX_WAITER_CALLS})`}
                  </span>
                </button>
              </div>
            </div>

            {/* Footer Summary & Checkout (No Online Payment — Pay with Staff) */}
            {items.length > 0 && (
              <div className="border-t border-gold/25 bg-[#0a0a0e] p-6 space-y-4">
                {submitError && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{isAr ? "المجموع الفرعي" : "Subtotal"}</span>
                    <span className="tabular-nums">S.R {formatHalalas(totalHalalas)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{isAr ? "الضريبة المقدرة (شاملة 15%)" : "VAT (15% Included)"}</span>
                    <span className="text-emerald-400 font-medium">
                      {isAr ? "شامل الضريبة" : "Included"}
                    </span>
                  </div>
                  <div className="h-px bg-gold/20 my-2" />
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold text-foreground">
                      {isAr ? "المجموع النهائي" : "Total Amount"}
                    </span>
                    <span className="font-display text-2xl font-black text-gold tabular-nums">
                      S.R {formatHalalas(totalHalalas)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmOrder}
                  className="group relative w-full overflow-hidden rounded-full bg-gold-gradient py-3.5 px-6 font-bold text-primary-foreground shadow-gold transition-all hover:shadow-glow-gold hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2.5"
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span className="text-sm sm:text-base font-bold">
                    {submitting
                      ? isAr
                        ? "جاري إرسال الطلب..."
                        : "Sending order..."
                      : session?.sessionToken
                        ? isAr
                          ? "إضافة للفاتورة الحالية"
                          : "Add to Current Bill"
                        : isAr
                          ? "تأكيد وإرسال الطلب"
                          : "Confirm & Send Order"}
                  </span>
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
