import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Local Guides in Galle",
  description:
    "Find experienced local tour guides in Galle, Sri Lanka. Browse guide profiles, specialisations and contact details.",
  alternates: { canonical: "https://piyoway.com/YourServices" },
  openGraph: {
    url: "https://piyoway.com/YourServices",
    title: "Local Tour Guides in Galle, Sri Lanka | Piyoway",
    description: "Find experienced local tour guides in Galle, Sri Lanka.",
  },
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
