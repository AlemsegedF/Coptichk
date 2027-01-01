import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "./components/AppShell";
import { church } from "@/lib/church";

export const metadata: Metadata = {
  title: { default: "YESU 耶穌", template: "%s · YESU 耶穌" },
  description:
    "Daily prayer, readings, hymns, Coptic calendar and church information for the Coptic community in Hong Kong — English, Arabic, 繁體中文 and 廣東話 side by side.",
  applicationName: "YESU 耶穌",
  appleWebApp: { capable: true, title: "YESU 耶穌", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icons/icon.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/icon.svg", sizes: "192x192", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "YESU 耶穌",
    description: church.tagline,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b2545" },
    { media: "(prefers-color-scheme: dark)", color: "#081a33" },
  ],
};

// Apply the saved theme before first paint to avoid a flash.
const themeScript = `(function(){try{var p=JSON.parse(localStorage.getItem("crhk.prefs.v1")||"{}");var t=p.theme;document.documentElement.dataset.theme=(t==="cream"||t==="dark"||t==="burgundy"||t==="navy")?t:"navy";}catch(e){document.documentElement.dataset.theme="navy";}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="navy" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
