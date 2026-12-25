import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PinNote",
    short_name: "PinNote",
    description: "心に残る場所を写真と一緒に残す、あなただけの旅の記録。",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f7f3",
    theme_color: "#f8f7f3",
    icons: [
      {
        src: "/pinnote-home-icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/pinnote-home-icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
