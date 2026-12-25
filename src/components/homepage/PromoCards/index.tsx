import Link from "next/link";
import Image from "next/image";
import InView from "@/components/ui/cord/InView";

export type PromoCard = {
  id: string;
  title: string;
  title_text: string | null;
  alt_text: string | null;
  cta_text: string | null;
  image_url: string;
  link_url: string | null;
  title_color: string | null;
  bg_color: string | null;
};

type Props = { cards: PromoCard[] };

export default function PromoCards({ cards }: Props) {
  if (cards.length === 0) return null;

  const visibleCards = cards.slice(0, 3);

  return (
    <section className="py-8 md:py-12">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <InView className="rise grid grid-cols-1 sm:grid-cols-3 gap-6">
          {visibleCards.map((card) => (
            <Link
              key={card.id}
              href={card.link_url || "/shop"}
              className="relative rounded-[22px] overflow-hidden p-7 min-h-[230px] flex flex-col justify-center group"
              style={!card.image_url ? { backgroundColor: card.bg_color || "#C2185B" } : undefined}
            >
              {card.image_url && (
                <>
                  <Image
                    src={card.image_url}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 90vw, 30vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/5" />
                </>
              )}

              <div className="relative z-10 max-w-[65%]">
                <h3 className="text-white text-base font-bold leading-tight mb-2">
                  {card.title}
                </h3>
                {card.title_text && (
                  <p
                    className="font-cord text-[40px] leading-none mb-2 lowercase first-letter:uppercase"
                    style={{ color: card.title_color || "#FFD700" }}
                  >
                    {card.title_text}
                  </p>
                )}
                {card.alt_text && (
                  <p className="text-white/90 text-sm mb-5">{card.alt_text}</p>
                )}
                <span className="btn-tag btn-tag-light btn-tag-sm">
                  {card.cta_text || "Shop Now"}
                </span>
              </div>
            </Link>
          ))}
        </InView>
      </div>
    </section>
  );
}
