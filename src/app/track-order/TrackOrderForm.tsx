"use client";

import { useState, type FormEvent } from "react";
import { Check, Loader2 } from "lucide-react";

type Parcel = { id: string; status: string; courier_name: string | null; awb_code: string | null; tracking_url: string | null };
type Tracked = {
  order_number: string;
  order_status: string;
  payment_status: string;
  created_at: string;
  courier_name: string | null;
  awb_code: string | null;
  tracking_url: string | null;
  order_items: { product_name: string; quantity: number }[];
  order_status_history: { status: string; created_at: string }[];
  shipments: Parcel[];
};

const STEPS = [
  { key: "pending", label: "Order placed" },
  { key: "confirmed", label: "Payment confirmed" },
  { key: "processing", label: "Being prepared" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

const day = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function ParcelLine({ parcel, label }: { parcel: Omit<Parcel, "id" | "status">; label: string }) {
  if (!parcel.awb_code) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-[#D81B60]/30 pt-5 mt-5">
      <p className="text-cv-charcoal min-w-0 break-words">
        <span className="block font-semibold">{label}</span>
        {parcel.courier_name && <>{parcel.courier_name}, </>}tracking number {parcel.awb_code}
      </p>
      {parcel.tracking_url && /^https?:\/\//.test(parcel.tracking_url) && (
        <a href={parcel.tracking_url} target="_blank" rel="noopener noreferrer" className="btn-tag btn-tag-sm">Track parcel</a>
      )}
    </div>
  );
}

function Result({ order }: { order: Tracked }) {
  const current = STEPS.findIndex((s) => s.key === order.order_status);
  const when = new Map(order.order_status_history.map((h) => [h.status, h.created_at]));
  const parcels = order.shipments.filter((s) => s.awb_code);

  return (
    <section aria-live="polite" className="note-card !p-7 sm:!p-9 mt-8">
      <div className="relative z-10">
        <h2 className="text-xl font-semibold text-cv-charcoal">{order.order_number}</h2>
        <ul className="text-cv-gray mt-1">
          {order.order_items.map((i, n) => <li key={n}>{i.product_name} × {i.quantity}</li>)}
        </ul>

        {current === -1 ? (
          <p className="mt-6 text-cv-charcoal">
            {order.order_status === "returned"
              ? "The courier is returning this parcel to us. Please message us so we can help."
              : order.payment_status === "failed"
                ? "The payment for this order didn't go through, so it was cancelled. If money left your account, message us."
                : "This order was cancelled. Message us if you have a question about it."}
          </p>
        ) : (
          <ol className="mt-7">
            {STEPS.map((s, i) => {
              const done = i <= current;
              return (
                <li key={s.key} aria-current={i === current ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < STEPS.length - 1 && (
                    <span className={`absolute left-[13px] top-7 bottom-0 border-l-2 border-dashed ${i < current ? "border-[#D81B60]" : "border-[#D81B60]/25"}`} />
                  )}
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-[#D81B60] text-white" : "border-2 border-dashed border-[#D81B60]/35"}`}>
                    {done && <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" />}
                  </span>
                  <span>
                    <span className={`block ${i === current ? "font-bold text-[#C2185B]" : done ? "font-semibold text-cv-charcoal" : "text-cv-gray"}`}>{s.label}</span>
                    {done && (when.get(s.key) || i === 0) && (
                      <span className="block text-sm text-cv-gray">{day(when.get(s.key) ?? order.created_at)}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {parcels.length > 0
          ? parcels.map((p, i) => <ParcelLine key={p.id} parcel={p} label={parcels.length > 1 ? `Parcel ${i + 1}` : "Your parcel"} />)
          : <ParcelLine parcel={order} label="Your parcel" />}
      </div>
    </section>
  );
}

export default function TrackOrderForm() {
  const [order, setOrder] = useState<Tracked | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: f.get("orderNumber"), phone: f.get("phone") }),
      });
      const json = await res.json();
      if (res.ok) setOrder(json.data);
      else setError(json.error);
    } catch {
      setError("We couldn't connect. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[560px] mx-auto">
      <form onSubmit={handleSubmit} className="note-card !p-7 sm:!p-9">
        <div className="relative z-10 space-y-5">
          <div>
            <label htmlFor="t-order" className="field-label">Order number</label>
            <input id="t-order" name="orderNumber" required autoCapitalize="characters" autoComplete="off" placeholder="CV-20261225-01001" className="field" />
            <p className="text-sm text-cv-gray mt-1.5">It&apos;s in your confirmation email.</p>
          </div>
          <div>
            <label htmlFor="t-phone" className="field-label">Your phone number</label>
            <input id="t-phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="10-digit mobile" className="field" />
            <p className="text-sm text-cv-gray mt-1.5">The number of the person who placed the order.</p>
          </div>
          {error && <p role="alert" className="text-[#B3261E] font-semibold">{error}</p>}
          <button type="submit" disabled={loading} className="btn-tag w-full">
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {loading ? "Checking" : "Track order"}
          </button>
        </div>
      </form>
      {order && <Result order={order} />}
    </div>
  );
}
