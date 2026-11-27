import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/attempt", "/api", "/login", "/register", "/forgot-password", "/reset-password", "/auth", "/search", "/practice"] }],
    sitemap: Array.from({ length: 7 }, (_, i) => abs(`/sitemap/${i}.xml`)),
  };
}
