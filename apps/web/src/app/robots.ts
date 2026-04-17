import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/profile", "/oauth", "/api/"],
      },
    ],
    sitemap: "https://piyoway.com/sitemap.xml",
  };
}
