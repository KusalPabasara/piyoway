import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Piyoway Tourist Guide",
  description: "Tourist Guide Assistant for Galle MVP"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="sltour">
      <body>{children}</body>
    </html>
  );
}
