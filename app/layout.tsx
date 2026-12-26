import type { Metadata } from "next";
import { SupportChat } from "./SupportChat";
import "./globals.css";

export const metadata: Metadata = {
  title: "BentoFlow — Analytics Dashboard",
  description: "A clean, responsive analytics dashboard built with Next.js."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <SupportChat />
      </body>
    </html>
  );
}
