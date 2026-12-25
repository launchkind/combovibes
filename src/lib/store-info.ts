import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/constants";

/**
 * The store's promises to customers. Every policy page, the FAQ and the product
 * page read from here, so change a rule once and it changes everywhere.
 */
export const POLICY = {
  updated: "25 December 2026",
  deliveryTime: "2–5 business days",
  reportWindow: "7 days",
  refundTime: "5–7 business days",
  supportHours: "Monday to Sunday, 10 AM to 9 PM",
};

const deliveryFee = Number(process.env.NEXT_PUBLIC_DELIVERY_FEE ?? 0);

/** Same rule the checkout API applies. */
export const DELIVERY_CHARGE_TEXT =
  deliveryFee > 0
    ? `Delivery costs ₹${deliveryFee} per order, and is free when your order is ₹${FREE_DELIVERY_THRESHOLD} or more.`
    : "Delivery is free on every order.";

/** Shown on the Contact page next to the main details from Admin → Settings. */
export const EXTRA_CONTACT = {
  phone: "7679074483",
  email: "bijoyjogi9564482@gmail.com",
  address: "Siliguri, West Bengal",
};

/** Contact details from Admin → Settings. */
export const getStoreInfo = cache(async () => {
  const map: Record<string, string> = {};
  try {
    const { data } = await createAdminClient()
      .from("site_settings")
      .select("key, value")
      .in("key", ["address", "phone", "email", "whatsapp", "instagram_url"]);
    data?.forEach((row) => { if (row.value) map[row.key] = row.value; });
  } catch {
    // fall through to the defaults below
  }
  return {
    address: map.address ?? "Islampur, West Bengal",
    phone: map.phone ?? "7810952116",
    email: map.email ?? "bussniseatau1@gmail.com",
    whatsapp: map.whatsapp ?? "917810952116",
    instagram: map.instagram_url,
  };
});
