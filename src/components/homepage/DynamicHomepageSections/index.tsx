import Link from "next/link";
import ProductCarousel from "./ProductCarousel";
import CordDivider from "@/components/ui/cord/CordDivider";
import SectionHeading from "@/components/ui/cord/SectionHeading";
import { CategoryWithProducts, DBProduct } from "@/types/category.types";

type Props = { categories: CategoryWithProducts[] };

export default function DynamicHomepageSections({ categories }: Props) {
  const sections = categories
    .map((cat) => ({
      cat,
      products: (cat.product_categories ?? [])
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((pc) => pc.products)
        .filter((p) => p && p.status === "active") as DBProduct[],
    }))
    .filter((s) => s.products.length > 0);

  if (sections.length === 0) {
    return (
      <section className="py-10">
        <div className="max-w-[1400px] mx-auto px-6 text-center text-cv-gray text-sm">
          New gifts are on their way. Please check back soon.
        </div>
      </section>
    );
  }

  return (
    <>
      {sections.map(({ cat, products }, i) => (
        <div key={cat.id}>
          {i > 0 && i % 2 === 0 && <CordDivider />}
          <section className="py-10 md:py-16">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <SectionHeading title={cat.name} description={cat.description} color={cat.title_color} />
              <ProductCarousel products={products} buttonColor={cat.button_color} />
              <div className="text-center mt-9">
                <Link href={`/shop?category=${cat.slug}`} className="btn-tag btn-tag-light">
                  View all
                </Link>
              </div>
            </div>
          </section>
        </div>
      ))}
    </>
  );
}
