import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sri Lanka Travel Essentials — Visa, Transport & Tips",
  description:
    "Essential travel information for Sri Lanka and Galle — visa requirements, currency, transport options (car hire, tuk tuk, train), emergency contacts and local tips.",
  alternates: { canonical: "https://piyoway.com/essentials" },
  keywords: [
    "Sri Lanka Visa", "Sri Lanka transport guide", "car hire Sri Lanka",
    "tuk tuk rental Sri Lanka", "bike rental Sri Lanka", "train travel Sri Lanka",
    "Sri Lanka road trip", "Sri Lanka travel tips", "Galle travel tips",
  ],
  openGraph: {
    url: "https://piyoway.com/essentials",
    title: "Sri Lanka Travel Essentials — Visa, Transport & Tips | Piyoway",
    description: "Visa requirements, transport, currency and local tips for Sri Lanka and Galle.",
  },
};

export default function EssentialsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
