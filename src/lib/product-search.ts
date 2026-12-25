import { createAdminClient } from "@/lib/supabase/admin";
import { searchProducts } from "@/lib/search";
import type { DBProduct } from "@/types/category.types";

type Row = DBProduct & {
  description: string | null;
  short_description: string | null;
  created_at: string;
  product_categories: { categories: { name: string; is_active: boolean } | null }[];
};

/** Searches every active product, best match first. Throws if the catalogue can't be read. */
export async function findProducts(query: string) {
  const { data, error } = await createAdminClient()
    .from("products")
    .select(
      "id, name, slug, base_price, mrp, discount_percent, primary_image_url, badge, average_rating, review_count, status, is_featured, is_bestseller, is_new, sort_order, created_at, short_description, description, product_categories(categories(name, is_active))"
    )
    .eq("status", "active")
    .order("sort_order")
    .limit(1000)
    .returns<Row[]>();
  if (error) throw new Error(error.message);

  const { results, close } = searchProducts(
    (data ?? []).map((p) => ({
      ...p,
      categories: p.product_categories.flatMap((c) => (c.categories?.is_active ? [c.categories.name] : [])),
    })),
    query
  );
  return { results, close };
}
