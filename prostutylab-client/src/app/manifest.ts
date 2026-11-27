import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ProstutyLab — প্রস্তুতি ল্যাব",
    short_name: "ProstutyLab",
    description: "ভর্তি, HSC/SSC ও চাকরির MCQ প্রস্তুতি",
    start_url: "/",
    display: "standalone",
    lang: "bn",
    background_color: "#F6FBF8",
    theme_color: "#079455",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
