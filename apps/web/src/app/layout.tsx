import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Piyoway Tourist Guide",
  description: "Tourist Guide Assistant for Galle MVP",
  icons: {
    icon: '/favicon.svg',
  },
};

import { AuthProvider } from "../context/AuthContext";
import { ChatProvider } from "../context/ChatContext";
import { ThemeProvider } from "../components/ThemeProvider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-base-100 text-base-content">
        <ThemeProvider attribute="data-theme" defaultTheme="sltour" enableSystem={false} disableTransitionOnChange>
          <AuthProvider>
            <ChatProvider>
              {children}
            </ChatProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
