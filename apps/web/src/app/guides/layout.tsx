import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Local Tour Guides in Galle, Sri Lanka",
  description:
    "Find experienced local tour guides in Galle, Sri Lanka. Browse guide profiles, specialisations and contact details. Private & group tours available.",
  alternates: { canonical: "https://piyoway.com/YourServices" },
  keywords: [
    "Sri Lanka tour guide", "private guide Sri Lanka", "local guides Sri Lanka",
    "Galle guide", "Sigiriya guide", "cultural tours Sri Lanka", "tour guide Galle",
  ],
  openGraph: {
    url: "https://piyoway.com/YourServices",
    title: "Local Tour Guides in Galle, Sri Lanka | Piyoway",
    description: "Find experienced local tour guides in Galle, Sri Lanka. Private & group tours available.",
  },
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
