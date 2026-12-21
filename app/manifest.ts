import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Village Corkboard",
    short_name: "Corkboard",
    description:
      "Buy, sell and trade things grown and made by your neighbours. Local food, plants and handmade goods, close to home.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F1E7",
    theme_color: "#365B3C",
  };
}