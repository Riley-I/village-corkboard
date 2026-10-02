import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Village Food Trade",
    short_name: "Village",
    description:
      "Share, trade, buy, and find homegrown and homemade food in your local community.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F1E7",
    theme_color: "#365B3C",
  };
}