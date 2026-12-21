import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Village Corkboard",
    short_name: "Corkboard",
    description:
      "Buy, sell and trade things grown and made by your neighbours. Local food, plants and handmade goods, close to home.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F0",
    theme_color: "#0F3B2E",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/brand/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}