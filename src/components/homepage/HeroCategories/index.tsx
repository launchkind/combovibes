import Link from "next/link";
import Image from "next/image";
import { Category } from "@/types/category.types";
import InView from "@/components/ui/cord/InView";

type Props = { categories: Category[] };

export default function HeroCategories({ categories }: Props) {
  if (categories.length === 0) return null;

  return (
    <section className="pt-10 md:pt-14 pb-2" aria-label="Shop by category">
      <InView className="rise max-w-[1320px] mx-auto px-3 sm:px-8 flex flex-wrap md:flex-nowrap items-start justify-center gap-y-6 py-3">
        {categories.slice(0, 7).map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group flex flex-col items-center gap-2.5 sm:gap-3 w-1/3 md:w-auto md:flex-1 min-w-0 px-1"
          >
            <span className="stitch-ring">
              <span
                className="relative block w-[clamp(72px,23vw,120px)] md:w-[clamp(72px,10vw,140px)] aspect-square rounded-full overflow-hidden"
                style={{ background: cat.color || "#fce4ec" }}
              >
                {cat.image_url ? (
                  <Image
                    src={cat.image_url}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-white text-5xl font-cord">
                    {cat.name.charAt(0)}
                  </span>
                )}
              </span>
            </span>
            <span className="text-sm sm:text-base font-bold text-center text-cv-charcoal group-hover:text-[#D81B60] transition-colors leading-tight max-w-[120px]">
              {cat.name}
            </span>
          </Link>
        ))}
      </InView>
    </section>
  );
}
