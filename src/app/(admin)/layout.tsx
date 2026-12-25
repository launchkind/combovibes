import type { Metadata } from "next";
import { satoshi } from "@/styles/fonts";

export const metadata: Metadata = {
  title: { template: "%s | Combovibes Admin", default: "Combovibes Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className={satoshi.className}>{children}</div>;
}
