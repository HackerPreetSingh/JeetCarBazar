import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jeet Car Bazar – Used Cars in Bareilly",
    short_name: "Jeet Car Bazar",
    description: "Buy and sell used cars in Bareilly on commission basis. Finance available.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#d61f2c",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}

export const dynamic = "force-static";
