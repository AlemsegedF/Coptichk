import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coptic Reader HK",
  description: "Daily prayer, readings, hymns, calendar and church information for the Coptic community in Hong Kong.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
