import type { ReactNode } from "react";
import { POLICY } from "@/lib/store-info";

export type PolicySection = { id: string; title: string; body: ReactNode };

/** Policy text with a jump list that stays beside it from tablet up. */
export default function PolicyBody({ sections, summary }: { sections: PolicySection[]; summary?: string[] }) {
  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-12 items-start">
      <nav aria-label="On this page" className="hidden md:block md:sticky md:top-28">
        <p className="font-semibold text-cv-charcoal mb-2">On this page</p>
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="block py-2 text-[15px] text-cv-gray hover:text-[#D81B60] transition-colors">{s.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        {summary && (
          <div className="note-card !p-7 sm:!p-8 mb-10">
            <h2 className="font-semibold text-lg text-cv-charcoal mb-3">In short</h2>
            <ul className="list-disc pl-5 space-y-2 text-cv-charcoal leading-relaxed marker:text-[#D81B60]">
              {summary.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
        )}
        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2 className="text-xl md:text-2xl font-semibold text-[#B0134F] mb-3">{s.title}</h2>
              <div className="policy-text">{s.body}</div>
            </section>
          ))}
        </div>
        <p className="text-sm text-cv-gray mt-12">Last updated: {POLICY.updated}</p>
      </div>
    </div>
  );
}
