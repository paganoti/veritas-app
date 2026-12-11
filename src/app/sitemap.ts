import type { MetadataRoute } from "next";
import { indexablePaths, siteUrl } from "@/config/public-site";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexablePaths.map((pathname) => ({ url: new URL(pathname, siteUrl).href }));
}
