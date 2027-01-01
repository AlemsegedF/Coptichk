import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YESU 耶穌",
    short_name: "YESU",
    description:
      "Coptic prayer books, daily Synaxarium and church information for Hong Kong — English, Arabic, 繁體中文, 廣東話.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf9f4",
    theme_color: "#0b2545",
    lang: "en",
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icons/icon.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    shortcuts: [
      { name: "Today — Synaxarium", short_name: "Today", url: "/today" },
      { name: "Agpeya 時辰祈禱書", short_name: "Agpeya", url: "/book/agpeya" },
      { name: "Search 搜尋", short_name: "Search", url: "/search" },
      { name: "Short Prayers 短禱文", short_name: "Prayers", url: "/short-prayers" },
    ],
  };
}
