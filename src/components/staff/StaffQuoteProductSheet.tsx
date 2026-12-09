"use client";

import { Loader2, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ProductThumb } from "@/components/commerce/ProductThumb";
import type { QuotationLine } from "@/lib/commerce-quotes";
import type { EcShopProduct } from "@/data/ec-shop-types";
import { formatTmeUnitPrice, pickTierPrice, TME_LIST_PRICE_FACTOR } from "@/lib/tme-mapper";

type Op = "+" | "-" | "×" | "÷";

type CalcState = {
  display: string;
  stored: number | null;
  operator: Op | null;
  overwrite: boolean;
  memory: number | null;
  error: boolean;
};

const CALC_START: CalcState = {
  display: "0",
  stored: null,
  operator: null,
  overwrite: true,
  memory: null,
  error: false,
};

function formatCalc(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  const rounded = Math.round((value + Number.EPSILON) * 1e10) / 1e10;
  if (Object.is(rounded, -0)) return "0";
  const abs = Math.abs(rounded);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-8)) {
    return rounded.toExponential(6).replace(/\.?0+e/, "e");
  }
  const text = String(rounded);
  return text.length > 14 ? rounded.toPrecision(10).replace(/\.?0+$/, "") : text;
}

function readCalc(display: string): number {
  const value = Number(display);
  return Number.isFinite(value) ? value : 0;
}

function compute(left: number, right: number, op: Op): number {
  if (op === "+") return left + right;
  if (op === "-") return left - right;
  if (op === "×") return left * right;
  if (right === 0) return Number.NaN;
  return left / right;
}

export function parsePriceFactor(raw: string): number | null {
  const text = raw.trim().replace(/\s+/g, "").replace(",", ".");
  if (!text) return null;
  const fraction = text.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    if (!denominator) return null;
    const value = Number(fraction[1]) / denominator;
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  const value = Number(text);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function moneyAmount(value: number): string | null {
  if (!Number.isFinite(value)) return null;
  const cents = Math.round(Number((value * 100).toFixed(8)));
  return (cents / 100).toFixed(2);
}

function formatSourceAmount(price: number): string {
  const text = (Math.round(price * 1000) / 1000).toFixed(3);
  return text.replace(/(\.\d\d)0$/, "$1");
}

function PriceSourceSwitch({
  value,
  onChange,
  es,
  purpose,
  tmeDisabled = false,
}: {
  value: "htl" | "tme";
  onChange: (next: "htl" | "tme") => void;
  es: boolean;
  purpose: "book" | "base";
  tmeDisabled?: boolean;
}) {
  const options: Array<{
    id: "htl" | "tme";
    title: string;
    hint: string;
    disabled?: boolean;
  }> = [
    {
      id: "htl",
      title: "HTL",
      hint:
        purpose === "book"
          ? es
            ? "Oferta de la tienda"
            : "Store offer"
          : es
            ? "Multiplicar la oferta"
            : "Multiply the offer",
    },
    {
      id: "tme",
      title: "TME",
      hint:
        purpose === "book"
          ? es
            ? "Precio real"
            : "Real price"
          : es
            ? "Multiplicar el real"
            : "Multiply the real price",
      disabled: tmeDisabled,
    },
  ];

  return (
    <div
      role="group"
      aria-label={
        purpose === "book"
          ? es
            ? "Libreta de precios"
            : "Price book"
          : es
            ? "Precio base de la fracción"
            : "Fraction base price"
      }
      className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#e7ebf0] p-1.5"
    >
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            disabled={option.disabled}
            onClick={() => onChange(option.id)}
            className={`flex min-h-[4.75rem] flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center transition disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-16 sm:flex-row sm:justify-start sm:gap-2.5 sm:px-2.5 sm:text-left ${
              selected
                ? "bg-white text-[#141820] shadow-sm ring-2 ring-accent"
                : "text-[#141820] hover:bg-white/80"
            }`}
          >
            <span className="flex h-10 w-[4.5rem] shrink-0 items-center justify-center rounded-lg bg-[#f4f6f8] px-1 shadow-sm ring-1 ring-black/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={option.id === "htl" ? "/brand/htl-logo.png" : "/brand/tme-logo-rosa.png"}
                alt=""
                className={option.id === "htl" ? "h-7 w-auto" : "h-6 w-full object-contain"}
              />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-tight">{option.title}</span>
              <span className={`mt-0.5 block text-[11px] font-medium leading-tight ${selected ? "text-[#3d4654]" : "text-steel"}`}>
                {option.hint}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function KeyButton({
  label,
  onClick,
  tone = "digit",
  wide = false,
}: {
  label: string;
  onClick: () => void;
  tone?: "digit" | "op" | "fn" | "eq";
  wide?: boolean;
}) {
  const tones = {
    digit: "bg-[#2c313a] text-[#f4f6f8] hover:bg-[#3a404b]",
    fn: "bg-[#23272f] text-[#d5dbe3] hover:bg-[#323844]",
    op: "bg-[#3d4454] text-[#f4f6f8] hover:bg-[#4b5568]",
    eq: "bg-[#d7dbe3] text-[#141820] hover:bg-white",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg text-sm font-semibold transition active:scale-[0.98] ${tones[tone]} ${wide ? "col-span-2" : ""}`}
    >
      {label}
    </button>
  );
}

export function StaffQuoteProductSheet({
  line,
  es,
  onClose,
  onApplyPrice,
}: {
  line: QuotationLine | null;
  es: boolean;
  onClose: () => void;
  onApplyPrice: (lineId: string, price: string) => void;
}) {
  const [product, setProduct] = useState<EcShopProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [tool, setTool] = useState<"sheet" | "fraction" | "free">("sheet");
  const [priceBook, setPriceBook] = useState<"htl" | "tme">("htl");
  const [calcBase, setCalcBase] = useState<"tme" | "htl">("tme");
  const [factor, setFactor] = useState("1.20");
  const [calc, setCalc] = useState<CalcState>(CALC_START);
  const [applied, setApplied] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!line) return;
    setTool("sheet");
    setPriceBook("htl");
    setCalcBase("tme");
    setFactor(String(TME_LIST_PRICE_FACTOR));
    setCalc(CALC_START);
    setApplied(null);
    setProduct(null);
    setPriceError(null);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [line?.id]);

  useEffect(() => {
    if (!line) return;
    const symbols = [line.sku, line.mpn].map((item) => item.trim()).filter(Boolean);
    if (symbols.length === 0) {
      setLoading(false);
      setPriceError(es ? "Esta línea no tiene símbolo para consultar TME." : "This line has no symbol to look up in TME.");
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setPriceError(null);
    void (async () => {
      let found: EcShopProduct | null = null;
      let message: string | null = null;
      for (const symbol of symbols) {
        try {
          const res = await fetch(
            `/api/tme/product?symbol=${encodeURIComponent(symbol)}&lang=${es ? "es" : "en"}`,
            { cache: "no-store", signal: controller.signal },
          );
          const data = (await res.json()) as { product?: EcShopProduct; error?: string };
          if (res.ok && data.product) {
            found = data.product;
            break;
          }
          message = data.error ?? null;
        } catch (err) {
          if (controller.signal.aborted) return;
          message = err instanceof Error ? err.message : null;
        }
      }
      if (controller.signal.aborted) return;
      if (found) {
        setProduct(found);
        setFetchedAt(new Date().toISOString());
      }
      setPriceError(
        found
          ? null
          : message ||
              (es
                ? "TME no devolvió un precio para este símbolo."
                : "TME did not return a price for this symbol."),
      );
      setLoading(false);
    })();
    return () => controller.abort();
  }, [line?.id, line?.sku, line?.mpn, es, reloadToken]);

  if (!line) return null;

  const currency = product?.tmeCurrency || "USD";
  const liveHtl = product
    ? pickTierPrice(product.tmePriceTiers, line.qty, product.tmeUnitPrice)
    : null;
  const liveTme = product
    ? pickTierPrice(product.tmeSourcePriceTiers, line.qty, product.tmeSourceUnitPrice)
    : null;
  const basePrice = calcBase === "tme" ? liveTme : liveHtl;
  const factorValue = parsePriceFactor(factor);
  const fractionResult =
    basePrice != null && factorValue != null ? moneyAmount(basePrice * factorValue) : null;
  const bookTiers =
    priceBook === "tme" ? product?.tmeSourcePriceTiers : product?.tmePriceTiers;
  const freeResult = calc.error ? null : moneyAmount(readCalc(calc.display));

  function apply(amount: string | null) {
    if (!amount || !line) return;
    onApplyPrice(line.id, amount);
    setApplied(amount);
  }

  function pressDigit(digit: string) {
    setCalc((current) => {
      if (current.error) return current;
      if (current.overwrite) {
        return {
          ...current,
          display: digit === "." ? "0." : digit,
          overwrite: false,
        };
      }
      if (digit === "." && current.display.includes(".")) return current;
      if ((current.display === "0" || current.display === "-0") && digit !== ".") {
        return { ...current, display: current.display.startsWith("-") ? `-${digit}` : digit };
      }
      if (current.display.replace("-", "").length >= 14) return current;
      return { ...current, display: current.display + digit };
    });
    setApplied(null);
  }

  function pressOp(op: Op) {
    setCalc((current) => {
      if (current.error) return current;
      const value = readCalc(current.display);
      if (current.stored != null && current.operator && !current.overwrite) {
        const next = compute(current.stored, value, current.operator);
        if (!Number.isFinite(next)) {
          return { ...CALC_START, memory: current.memory, display: "Error", error: true };
        }
        return {
          ...current,
          display: formatCalc(next),
          stored: next,
          operator: op,
          overwrite: true,
        };
      }
      return { ...current, stored: value, operator: op, overwrite: true };
    });
    setApplied(null);
  }

  function pressEquals() {
    setCalc((current) => {
      if (current.error || current.operator == null || current.stored == null) return current;
      const next = compute(current.stored, readCalc(current.display), current.operator);
      if (!Number.isFinite(next)) {
        return { ...CALC_START, memory: current.memory, display: "Error", error: true };
      }
      return {
        ...current,
        display: formatCalc(next),
        stored: null,
        operator: null,
        overwrite: true,
      };
    });
    setApplied(null);
  }

  function unary(kind: "sqrt" | "square" | "inv" | "neg" | "percent") {
    setCalc((current) => {
      if (current.error) return current;
      const value = readCalc(current.display);
      let next = value;
      if (kind === "neg") next = -value;
      if (kind === "square") next = value * value;
      if (kind === "sqrt") next = value < 0 ? Number.NaN : Math.sqrt(value);
      if (kind === "inv") next = value === 0 ? Number.NaN : 1 / value;
      if (kind === "percent") {
        next =
          current.stored != null && (current.operator === "+" || current.operator === "-")
            ? (current.stored * value) / 100
            : value / 100;
      }
      if (!Number.isFinite(next)) {
        return { ...CALC_START, memory: current.memory, display: "Error", error: true };
      }
      return { ...current, display: formatCalc(next), overwrite: true };
    });
    setApplied(null);
  }

  function memory(kind: "mc" | "mr" | "m+" | "m-" | "ms") {
    setCalc((current) => {
      if (current.error && kind !== "mc") return current;
      const value = readCalc(current.display);
      if (kind === "mc") return { ...current, memory: null };
      if (kind === "ms") return { ...current, memory: value, overwrite: true };
      if (kind === "mr") {
        return {
          ...current,
          display: formatCalc(current.memory ?? 0),
          overwrite: true,
        };
      }
      const base = current.memory ?? 0;
      return {
        ...current,
        memory: kind === "m+" ? base + value : base - value,
        overwrite: true,
      };
    });
  }

  const when = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString(es ? "es-MX" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="fixed inset-0 z-[140] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <button type="button" className="absolute inset-0" aria-label={es ? "Cerrar" : "Close"} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-quote-product-title"
        className="relative flex max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[min(92dvh,820px)] sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-black/10 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
              {tool === "sheet"
                ? es
                  ? "Ficha del producto"
                  : "Product sheet"
                : es
                  ? "Calculadora de precios"
                  : "Price calculator"}
            </p>
            <h2 id="staff-quote-product-title" className="mt-0.5 line-clamp-2 text-base font-semibold text-[#141820]">
              {line.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#141820] hover:bg-black/5"
            aria-label={es ? "Cerrar ficha" : "Close sheet"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {tool === "sheet" ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <ProductThumb src={line.imageUrl || product?.imageSrc} alt={line.name} />
                <div className="min-w-0">
                  <p className="break-all font-mono text-[11px] text-steel">
                    {line.mpn}
                    {line.sku && line.sku !== line.mpn ? ` · ${line.sku}` : ""}
                  </p>
                  <p className="mt-1 text-sm text-[#141820]">
                    {es ? "Cantidad en la cotización" : "Quantity on the quote"}: {line.qty}
                  </p>
                </div>
              </div>

              <section className="rounded-xl border border-black/10 bg-[#f7f8fa] p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-steel">
                        {es ? "Precio real de TME" : "Real TME price"}
                      </p>
                      <p className="mt-1 font-mono text-2xl font-semibold text-[#141820]">
                        {loading
                          ? "…"
                          : liveTme != null
                            ? `${formatSourceAmount(liveTme)} ${currency}`
                            : es
                              ? "Sin precio"
                              : "No price"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-steel">
                        {es
                          ? `Precio que ofrece HTL (× ${TME_LIST_PRICE_FACTOR})`
                          : `Price offered by HTL (× ${TME_LIST_PRICE_FACTOR})`}
                      </p>
                      <p className="mt-1 font-mono text-2xl font-semibold text-[#141820]">
                        {loading
                          ? "…"
                          : formatTmeUnitPrice(liveHtl, currency) || (es ? "Sin precio" : "No price")}
                      </p>
                    </div>
                    <p className="text-xs leading-relaxed text-steel">
                      {es
                        ? `Ambos son el precio unitario para ${line.qty} unidades. HTL es el precio real de TME multiplicado por ${TME_LIST_PRICE_FACTOR}, el mismo de la tienda.`
                        : `Both are the unit price for ${line.qty} units. HTL is the real TME price multiplied by ${TME_LIST_PRICE_FACTOR}, the same figure as the store.`}
                      {when ? ` · ${when}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoading(true);
                      setPriceError(null);
                      setReloadToken((token) => token + 1);
                    }}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-[#141820]"
                    aria-label={es ? "Volver a consultar TME" : "Refresh TME price"}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  </button>
                </div>
                {priceError ? <p className="mt-2 text-sm text-ember">{priceError}</p> : null}
                {bookTiers && bookTiers.length > 1 ? (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-steel">
                      {es ? "Libreta de precios" : "Price book"}
                    </p>
                    <PriceSourceSwitch
                      value={priceBook}
                      onChange={setPriceBook}
                      es={es}
                      purpose="book"
                      tmeDisabled={!product?.tmeSourcePriceTiers?.length}
                    />
                    <ul className="divide-y divide-black/8 text-sm">
                      {bookTiers.map((tier) => (
                        <li key={`${priceBook}-${tier.amount}`} className="flex items-center justify-between py-1.5">
                          <span className="text-steel">
                            {tier.amount}+ {es ? "uds" : "pcs"}
                          </span>
                          <span className="font-mono font-semibold text-[#141820]">
                            {priceBook === "tme"
                              ? `${formatSourceAmount(tier.price)} ${currency}`
                              : formatTmeUnitPrice(tier.price, currency)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </section>
            </div>
          ) : null}

          {tool === "fraction" ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-steel">
                {es
                  ? "Elige si multiplicas el precio real de TME o el precio que ya ofrece HTL. Puedes escribir 1.45 o una fracción como 5/4. El resultado no se guarda solo."
                  : "Choose whether to multiply the real TME price or the price HTL already offers. You can type 1.45 or a fraction such as 5/4. The result is not saved on its own."}
              </p>
              <PriceSourceSwitch
                value={calcBase}
                onChange={(next) => {
                  setCalcBase(next);
                  setApplied(null);
                }}
                es={es}
                purpose="base"
                tmeDisabled={liveTme == null}
              />
              <p className="font-mono text-sm text-[#141820]">
                {basePrice == null
                  ? es
                    ? "Sin precio base"
                    : "No base price"
                  : calcBase === "tme"
                    ? `${formatSourceAmount(basePrice)} ${currency}`
                    : formatTmeUnitPrice(basePrice, currency)}
                {factorValue != null ? ` × ${factor}` : ""}
              </p>
              <label className="block text-xs font-semibold text-steel">
                {es ? "Multiplicar por" : "Multiply by"}
                <input
                  inputMode="decimal"
                  value={factor}
                  onChange={(event) => {
                    setFactor(event.target.value);
                    setApplied(null);
                  }}
                  className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2.5 text-base text-[#141820]"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {[String(TME_LIST_PRICE_FACTOR), "1.10", "1.15", "1.20", "1.25", "1.50"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setFactor(preset);
                      setApplied(null);
                    }}
                    className="min-h-10 rounded-full border border-black/10 px-3 text-sm font-semibold text-[#141820]"
                  >
                    ×{preset}
                  </button>
                ))}
              </div>
              <ResultRow
                label={es ? "Resultado" : "Result"}
                value={fractionResult ? `${fractionResult} ${currency}` : "—"}
                action={es ? "Usar precio" : "Use price"}
                disabled={!fractionResult}
                onApply={() => apply(fractionResult)}
              />
            </div>
          ) : null}

          {tool === "free" ? (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-steel">
                {es
                  ? "Calculadora libre para comprobar el precio. El resultado no modifica la cotización hasta que lo pases al campo."
                  : "Free calculator to check the price. The result does not change the quote until you send it to the field."}
              </p>
              <div className="rounded-2xl bg-[#1b1e24] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#9aa3b2]">
                    {calc.memory != null ? "M" : ""}
                    {calc.operator ? ` ${calc.operator}` : ""}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-right font-mono text-3xl text-[#f7f8fa]">
                    {calc.display}
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <KeyButton label="MC" tone="fn" onClick={() => memory("mc")} />
                  <KeyButton label="MR" tone="fn" onClick={() => memory("mr")} />
                  <KeyButton label="M+" tone="fn" onClick={() => memory("m+")} />
                  <KeyButton label="M-" tone="fn" onClick={() => memory("m-")} />
                  <KeyButton label="MS" tone="fn" onClick={() => memory("ms")} />
                  <KeyButton label="%" tone="fn" onClick={() => unary("percent")} />
                  <KeyButton
                    label="CE"
                    tone="fn"
                    onClick={() => setCalc((current) => ({ ...current, display: "0", overwrite: true, error: false }))}
                  />
                  <KeyButton label="C" tone="fn" onClick={() => setCalc((current) => ({ ...CALC_START, memory: current.memory }))} />
                  <KeyButton label="⌫" tone="fn" onClick={() => {
                    setCalc((current) => {
                      if (current.error || current.overwrite) return { ...current, display: "0", overwrite: true, error: false };
                      const next = current.display.slice(0, -1);
                      return { ...current, display: next === "" || next === "-" ? "0" : next };
                    });
                  }} />
                  <KeyButton label="1/x" tone="fn" onClick={() => unary("inv")} />
                  <KeyButton label="x²" tone="fn" onClick={() => unary("square")} />
                  <KeyButton label="√" tone="fn" onClick={() => unary("sqrt")} />
                  <KeyButton label="÷" tone="op" onClick={() => pressOp("÷")} />
                  {["7", "8", "9"].map((digit) => (
                    <KeyButton key={digit} label={digit} onClick={() => pressDigit(digit)} />
                  ))}
                  <KeyButton label="×" tone="op" onClick={() => pressOp("×")} />
                  {["4", "5", "6"].map((digit) => (
                    <KeyButton key={digit} label={digit} onClick={() => pressDigit(digit)} />
                  ))}
                  <KeyButton label="−" tone="op" onClick={() => pressOp("-")} />
                  {["1", "2", "3"].map((digit) => (
                    <KeyButton key={digit} label={digit} onClick={() => pressDigit(digit)} />
                  ))}
                  <KeyButton label="+" tone="op" onClick={() => pressOp("+")} />
                  <KeyButton label="+/−" tone="digit" onClick={() => unary("neg")} />
                  <KeyButton label="0" onClick={() => pressDigit("0")} />
                  <KeyButton label="." onClick={() => pressDigit(".")} />
                  <KeyButton label="=" tone="eq" onClick={pressEquals} />
                </div>
              </div>
              <ResultRow
                label={es ? "Resultado para el campo" : "Result for the field"}
                value={freeResult ? `${freeResult} USD` : "—"}
                action={es ? "Usar precio" : "Use price"}
                disabled={!freeResult}
                onApply={() => apply(freeResult)}
              />
            </div>
          ) : null}

          {applied ? (
            <p className="mt-3 text-sm font-medium text-[#0f766e]">
              {es
                ? `${applied} USD quedó en el precio unitario de este producto.`
                : `${applied} USD is now in this product's unit price.`}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2 border-t border-black/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:grid-cols-2">
          {tool === "sheet" ? (
            <button
              type="button"
              onClick={() => setTool("fraction")}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-bold text-void sm:col-span-2"
            >
              {es ? "Calculadora de precios" : "Price calculator"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setTool("sheet")}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-black/15 px-3 text-sm font-semibold text-[#141820]"
              >
                {es ? "Volver a la ficha" : "Back to the sheet"}
              </button>
              <button
                type="button"
                onClick={() => setTool(tool === "fraction" ? "free" : "fraction")}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-black/15 px-3 text-sm font-semibold text-[#141820]"
              >
                {tool === "fraction"
                  ? es
                    ? "Calculadora libre"
                    : "Free calculator"
                  : es
                    ? "Precio por fracción"
                    : "Price by factor"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultRow({
  label,
  value,
  action,
  disabled,
  onApply,
}: {
  label: string;
  value: string;
  action: string;
  disabled: boolean;
  onApply: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-black/10 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
        <p className="truncate font-mono text-xl font-semibold text-[#141820]">{value}</p>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onApply}
        className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-accent px-4 text-sm font-bold text-void disabled:opacity-40 sm:w-auto"
      >
        {action}
      </button>
    </div>
  );
}
