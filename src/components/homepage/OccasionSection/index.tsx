"use client";

import { useState, type ReactNode } from "react";
import { Gift, Heart, Gem, ThumbsUp, Star, PartyPopper, Sparkles } from "lucide-react";
import DBProductCard from "@/components/common/DBProductCard";
import { CategoryWithProducts, DBProduct } from "@/types/category.types";

type Props = { categories: CategoryWithProducts[]; heading: ReactNode };

const ICON_MAP: Record<string, React.ElementType> = {
  Gift, Heart, Gem, ThumbsUp, Star, PartyPopper, Sparkles,
};

export default function OccasionSection({ categories, heading }: Props) {
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  if (!active) return null;

  const products: DBProduct[] = [...(active.product_categories ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((pc) => pc.products)
    .filter((p) => p && p.status === "active")
    .slice(0, 4);

  return (
    <section className="py-10 md:py-16">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        {heading}

        <div className="mb-9">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2.5 sm:gap-3">
            {categories.map((cat) => {
              const isActive = cat.id === active.id;
              const Icon = ICON_MAP[cat.icon ?? ""] ?? Gift;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveId(cat.id)}
                  aria-pressed={isActive}
                  className={`stitch-tab ${isActive ? "is-active" : ""}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.8} />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {products.length === 0 ? (
          <p className="py-12 text-center text-cv-gray text-sm">Gifts for this occasion are coming soon.</p>
        ) : (
          /* keyed, so the cards rise in again on every tab change */
          <div key={active.id} data-view="run" className="rise grid grid-cols-2 md:grid-cols-4 gap-x-4 sm:gap-x-7 gap-y-10">
            {products.map((product) => (
              <DBProductCard key={product.id} data={product} buttonColor={active.button_color ?? undefined} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
