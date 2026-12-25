"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { SearchIcon } from "@/components/ui/cord/CordIcons";
import type { Category } from "@/types/category.types";

type Hit = { id: string; name: string; slug: string; price: number; image: string | null };
type Found = { query: string; hits: Hit[]; total: number; close: boolean; failed?: boolean };

/** Drops down under the navbar; suggests products while you type. */
export default function SearchPanel({ categories, onClose }: { categories: Category[]; onClose: () => void }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const query = text.trim();

  useEffect(() => { input.current?.focus(); }, []);

  useEffect(() => {
    if (query.length < 2) { setFound(null); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error();
        const json = await res.json();
        setFound({ query, hits: json.data, total: json.total, close: json.close });
      } catch {
        if (!ctrl.signal.aborted) setFound({ query, hits: [], total: 0, close: false, failed: true });
      }
    }, 220);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [query]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query) return;
    router.push(`/shop?q=${encodeURIComponent(query)}`);
    onClose();
  }

  // Escape closes; up and down move between the box and the suggestions.
  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") { onClose(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const stops = [input.current, ...Array.from(root.current?.querySelectorAll<HTMLElement>("[data-hit]") ?? [])];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const next = stops[at + (e.key === "ArrowDown" ? 1 : -1)];
    if (next) { e.preventDefault(); next.focus(); }
  }

  return (
    <>
      <div className="fixed inset-0 top-[90px] h-screen bg-[#4A0A25]/25" onClick={onClose} aria-hidden="true" />
      <div
        ref={root}
        onKeyDown={handleKeyDown}
        className="absolute inset-x-0 top-full bg-[#FFF7F5] shadow-[0_18px_30px_-18px_rgba(120,10,50,0.45)] max-h-[calc(100dvh-90px)] overflow-y-auto"
      >
        <div className="max-w-[720px] mx-auto px-4 py-6">
          <form onSubmit={handleSubmit} role="search" className="flex items-center gap-3">
            <input
              ref={input}
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={80}
              autoComplete="off"
              enterKeyHint="search"
              aria-label="Search gifts"
              placeholder="Search rings, bouquets, combos"
              className="field min-w-0"
            />
            <button type="submit" aria-label="Show all results" className="btn-tag btn-tag-sm shrink-0">
              <SearchIcon className="w-5 h-5 sm:hidden" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          <div aria-live="polite">
            {query.length < 2 ? (
              categories.length > 0 && (
                <div className="mt-5">
                  <p className="font-semibold text-cv-charcoal mb-3">Browse a category</p>
                  <div className="flex flex-wrap gap-x-5">
                    {categories.map((c) => (
                      <Link key={c.id} href={`/shop?category=${c.slug}`} onClick={onClose} className="py-2 text-[#C2185B] font-semibold hover:underline underline-offset-4">
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            ) : !found ? (
              <p className="mt-5 text-cv-gray">Searching</p>
            ) : found.failed ? (
              <p className="mt-5 text-cv-charcoal">Search didn&apos;t load. Check your internet and try again.</p>
            ) : found.hits.length === 0 ? (
              <p className="mt-5 text-cv-charcoal">
                Nothing found for &ldquo;{found.query}&rdquo;. Try a simpler word, like ring or combo.
              </p>
            ) : (
              <>
                {found.close && <p className="mt-5 text-cv-gray">No exact match. These are the closest gifts:</p>}
                <ul className="mt-4">
                  {found.hits.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/shop/product/${p.id}/${p.slug}`}
                        onClick={onClose}
                        data-hit
                        className="flex items-center gap-4 p-2 rounded-xl hover:bg-[#FCE4EC] focus-visible:bg-[#FCE4EC] outline-none transition-colors"
                      >
                        <span className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#FBE9EC] shrink-0">
                          {p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />}
                        </span>
                        <span className="flex-1 min-w-0 font-semibold text-cv-charcoal leading-snug line-clamp-2">{p.name}</span>
                        <span className="font-bold text-[#C2185B] shrink-0">₹{p.price.toLocaleString("en-IN")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {found.total > found.hits.length && (
                  <Link
                    href={`/shop?q=${encodeURIComponent(found.query)}`}
                    onClick={onClose}
                    data-hit
                    className="block p-3 text-center font-semibold text-[#C2185B] hover:underline underline-offset-4"
                  >
                    See all {found.total} results
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
