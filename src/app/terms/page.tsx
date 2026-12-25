import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import PolicyBody from "@/components/info/PolicyBody";
import { getStoreInfo } from "@/lib/store-info";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the Combo Vibes website and place an order.",
};

export default async function TermsPage() {
  const { address, email, phone } = await getStoreInfo();
  return (
    <InfoPage title="Terms & Conditions" intro="The rules for using our website and buying from us, in plain language.">
      <PolicyBody
        sections={[
          {
            id: "about", title: "About these terms",
            body: <p>This website is run by Combo Vibes, {address} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the website or placing an order, you agree to these terms. If you are under 18, please order with the help of a parent or guardian.</p>,
          },
          {
            id: "account", title: "Your account",
            body: <p>You can order as a guest or create an account. If you create one, give us correct details and keep your login private. You are responsible for orders placed from your account. Tell us quickly if you think someone else is using it.</p>,
          },
          {
            id: "products", title: "Products and photos",
            body: <p>We try to show every product accurately. Colours can look different from screen to screen, and handmade items vary slightly from piece to piece. Props shown in photos are not included unless the description says so.</p>,
          },
          {
            id: "prices", title: "Prices and offers",
            body: <p>Prices are in Indian rupees. Prices and offers can change, but a change never affects an order you have already paid for. If a product was listed at an obviously wrong price by mistake, we may cancel that order and refund you in full.</p>,
          },
          {
            id: "orders", title: "Orders and payment",
            body: <>
              <p>You pay online when you order. Payments are handled by Cashfree Payments; we never see or store your full card number or UPI PIN.</p>
              <p>Your order is confirmed once payment succeeds. If we cannot fulfil it, we will tell you and refund you in full. Paid orders cannot be cancelled by the customer.</p>
            </>,
          },
          {
            id: "delivery", title: "Delivery, returns and refunds",
            body: <p>Our <Link href="/shipping">Shipping Policy</Link> and <Link href="/refund">Return &amp; Refund Policy</Link> are part of these terms.</p>,
          },
          {
            id: "messages", title: "Gift messages and reviews",
            body: <p>Please do not send us gift messages or reviews that are abusive, threatening or illegal. We may refuse to print or publish them.</p>,
          },
          {
            id: "content", title: "Our content",
            body: <p>The Combo Vibes name, logo, photos, text and design belong to us or to the people who licensed them to us. Please do not copy or use them for business without our written permission.</p>,
          },
          {
            id: "liability", title: "Our responsibility",
            body: <p>We are responsible for supplying what you ordered as described. As far as the law allows, we are not responsible for losses we could not reasonably have expected, or for delays outside our control, and our total responsibility for an order is limited to the amount you paid for it. Nothing here limits rights that the law says cannot be limited.</p>,
          },
          {
            id: "law", title: "Law and disputes",
            body: <p>These terms follow the laws of India. If something goes wrong, please contact us first so we can try to solve it. Disputes that cannot be solved this way go to the courts of West Bengal, unless consumer law lets you go elsewhere.</p>,
          },
          {
            id: "contact", title: "Changes and contact",
            body: <p>We may update these terms; the date below shows the latest version. For questions, write to <a href={`mailto:${email}`}>{email}</a> or call <a href={`tel:+91${phone}`}>+91 {phone}</a>.</p>,
          },
        ]}
      />
    </InfoPage>
  );
}
