"use client";

import { useState, type FormEvent } from "react";

const TOPICS = ["Help choosing a gift", "My order", "Damaged or wrong item", "Bulk or corporate order", "Something else"];

/** Writes the message for the customer and opens it in WhatsApp; nothing is stored here. */
export default function ContactForm({ whatsapp }: { whatsapp: string }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const needsOrder = topic === "My order" || topic === "Damaged or wrong item";

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const order = String(f.get("order") ?? "").trim();
    const text = [
      `Hi Combo Vibes, I'm ${String(f.get("name")).trim()}.`,
      `Topic: ${topic}`,
      ...(order ? [`Order number: ${order}`] : []),
      "",
      String(f.get("message")).trim(),
    ].join("\n");
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={handleSubmit} className="note-card !p-7 sm:!p-9">
      <div className="relative z-10 space-y-5">
        <h2 className="text-xl md:text-2xl font-semibold text-cv-charcoal">Send us a message</h2>
        <div>
          <label htmlFor="c-name" className="field-label">Your name</label>
          <input id="c-name" name="name" required maxLength={80} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="c-topic" className="field-label">What is it about?</label>
          <select id="c-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="field">
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        {needsOrder && (
          <div>
            <label htmlFor="c-order" className="field-label">Order number (if you have it)</label>
            <input id="c-order" name="order" maxLength={40} placeholder="CV-20261225-01001" className="field" />
          </div>
        )}
        <div>
          <label htmlFor="c-message" className="field-label">Message</label>
          <textarea id="c-message" name="message" required rows={4} maxLength={1000} className="field resize-y" />
        </div>
        <button type="submit" className="btn-tag w-full">Send on WhatsApp</button>
        <p className="text-sm text-cv-gray text-center">This opens WhatsApp with your message ready to send.</p>
      </div>
    </form>
  );
}
