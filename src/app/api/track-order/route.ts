import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const schema = z.object({
  orderNumber: z.string().trim().toUpperCase().regex(/^CV-\d{8}-\d{4,}$/, "Check the order number. It looks like CV-20261225-01001."),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, "").slice(-10))
    .pipe(z.string().length(10, "Enter the 10-digit phone number used for the order.")),
});

/**
 * Order lookup without a login. Needs the order number AND the buyer's phone,
 * gives the same answer whichever is wrong, and never returns names, addresses,
 * prices or the gift message.
 */
export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 422 });
  }
  const { orderNumber, phone } = parsed.data;

  const { data: order, error } = await createAdminClient()
    .from("orders")
    .select(
      "order_number, order_status, payment_status, created_at, delivery_date, courier_name, awb_code, tracking_url, order_items(product_name, quantity), order_status_history(status, created_at), shipments(id, status, courier_name, awb_code, tracking_url)"
    )
    .eq("order_number", orderNumber)
    .eq("sender_phone", phone)
    .maybeSingle();

  if (error) {
    console.error("[track-order]", error.message);
    return NextResponse.json({ error: "We couldn't check your order just now. Please try again." }, { status: 500 });
  }
  if (!order) {
    return NextResponse.json(
      { error: "We couldn't find an order with that number and phone. Use the phone number of the person who placed the order." },
      { status: 404 }
    );
  }
  return NextResponse.json({ data: order }, { headers: { "Cache-Control": "no-store" } });
}
