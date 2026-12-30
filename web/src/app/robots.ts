import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/pocketbase";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Tu dong noindex tren moi truong preview (*.pages.dev) khi bat NEXT_PUBLIC_NOINDEX=true
  if (process.env.NEXT_PUBLIC_NOINDEX === "true") {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/go/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
