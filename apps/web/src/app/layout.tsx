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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="sltour">
      <body>
        <AuthProvider>
          <ChatProvider>
            {children}
          </ChatProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
