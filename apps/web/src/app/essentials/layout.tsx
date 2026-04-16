import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel Essentials for Galle",
  description:
    "Essential travel information for Galle, Sri Lanka — currency, transport, emergency contacts, language phrases and local tips.",
  alternates: { canonical: "https://piyoway.com/essentials" },
  openGraph: {
    url: "https://piyoway.com/essentials",
    title: "Travel Essentials for Galle, Sri Lanka | Piyoway",
    description: "Currency, transport, emergency contacts and local tips for visiting Galle.",
  },
};

export default function EssentialsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
