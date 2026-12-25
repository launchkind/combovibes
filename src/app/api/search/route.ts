import { NextRequest, NextResponse } from "next/server";
import { findProducts } from "@/lib/product-search";

export const dynamic = "force-dynamic";

/** Suggestions for the navbar search box. */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ data: [], total: 0, close: false });
  try {
    const { results, close } = await findProducts(q);
    const data = results.slice(0, 5).map((p) => ({
      id: p.id, name: p.name, slug: p.slug, price: p.base_price, image: p.primary_image_url,
    }));
    return NextResponse.json({ data, total: results.length, close });
  } catch (err) {
    console.error("[search]", err);
    return NextResponse.json({ error: "Search is unavailable" }, { status: 500 });
  }
}
