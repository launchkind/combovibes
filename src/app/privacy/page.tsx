import type { Metadata } from "next";
import InfoPage from "@/components/info/InfoPage";
import PolicyBody from "@/components/info/PolicyBody";
import { getStoreInfo } from "@/lib/store-info";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal information Combo Vibes collects, why, and who it is shared with.",
};

export default async function PrivacyPage() {
  const { address, email, phone } = await getStoreInfo();
  return (
    <InfoPage title="Privacy Policy" intro="What we collect, why we need it, and the choices you have.">
      <PolicyBody
        summary={[
          "We collect only what we need to take your order and deliver it.",
          "We do not sell your personal information.",
          "You can ask us to show, correct or delete your information.",
        ]}
        sections={[
          {
            id: "collect", title: "What we collect",
            body: <ul>
              <li><strong>Your details:</strong> name, email address and phone number</li>
              <li><strong>Recipient details:</strong> name, phone number and delivery address of the person receiving the gift</li>
              <li><strong>Order details:</strong> products, gift message, delivery preferences, amount and payment status</li>
              <li><strong>Account details:</strong> your login, saved addresses and order history, if you create an account. If you sign in with Google, we receive your name, email address and profile picture from Google.</li>
              <li><strong>Messages:</strong> what you send us on WhatsApp, by email or by phone</li>
            </ul>,
          },
          {
            id: "use", title: "How we use it",
            body: <ul>
              <li>to process, deliver and track your order</li>
              <li>to send order and delivery updates</li>
              <li>to answer your questions and handle refunds</li>
              <li>to prevent fraud and keep the website secure</li>
              <li>to keep the records the law requires</li>
            </ul>,
          },
          {
            id: "gift", title: "When you send a gift",
            body: <p>Please share a recipient&apos;s details only if they would be happy for you to do so. We use those details only to deliver the gift.</p>,
          },
          {
            id: "share", title: "Who we share it with",
            body: <>
              <p>We share only what each partner needs to do its job:</p>
              <ul>
                <li><strong>Cashfree Payments</strong> to take payments and make refunds</li>
                <li><strong>Shiprocket and its courier companies</strong> to deliver parcels</li>
                <li><strong>Sellers who supply products on our store</strong> to pack your order</li>
                <li><strong>Supabase</strong> to store account and order data and handle logins</li>
                <li><strong>Resend and MSG91</strong> to send emails and order messages</li>
              </ul>
              <p>We may also share information when the law requires it.</p>
            </>,
          },
          {
            id: "payment", title: "Payment information",
            body: <p>You enter your card, UPI or bank details with Cashfree Payments, not with us. We receive only the result of the payment, the method and a reference number.</p>,
          },
          {
            id: "cookies", title: "Cookies and browser storage",
            body: <p>We use cookies to keep you signed in. Your cart and wishlist are saved in your own browser so they are still there when you come back. You can clear both in your browser settings, but you will be signed out and your cart will be emptied.</p>,
          },
          {
            id: "keep", title: "How long we keep it",
            body: <p>We keep order records for as long as we need them for support, accounts and tax law. We keep your account details until you ask us to delete your account.</p>,
          },
          {
            id: "choices", title: "Your choices",
            body: <p>You can ask us for a copy of your information, ask us to correct or delete it, or withdraw permission you gave us earlier. Write to <a href={`mailto:${email}`}>{email}</a> from the email address you used to order. We may need to keep some records where the law requires it.</p>,
          },
          {
            id: "security", title: "Keeping it safe",
            body: <p>Our website uses an encrypted connection, and only people who need your information to do their work can see it. No system is perfectly secure, so please use a strong password and never share a login code with anyone, including someone claiming to be from Combo Vibes.</p>,
          },
          {
            id: "contact", title: "Questions and complaints",
            body: <p>Contact Combo Vibes, {address}, at <a href={`mailto:${email}`}>{email}</a> or <a href={`tel:+91${phone}`}>+91 {phone}</a>. If we change this policy, we will update the date below.</p>,
          },
        ]}
      />
    </InfoPage>
  );
}
