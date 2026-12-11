import React from "react";
import type { Metadata } from "next";
import { queryLibraryDocuments } from "@/repositories/research-repository";
import { LibraryCatalogClient } from "@/features/library/library-catalog-client";

export const metadata: Metadata = {
  title: "Biblioteca Católica",
  description:
    "Catálogo completo de obras do Magistério, Patrística, teologia, história e espiritualidade católica com rastreabilidade bibliográfica e selos de autoridade.",
};

type SortKey = "title" | "author" | "pages_desc" | "tier";

const ALLOWED_SORTS = new Set<SortKey>([
  "title",
  "author",
  "pages_desc",
  "tier",
]);

export default async function BibliotecaPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tier?: string;
    language?: string;
    online?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const online = params.online === "1";

  const q = (params.q ?? "").trim();
  const category = params.category && params.category.trim() ? params.category.trim() : "all";
  const tier = params.tier && params.tier.trim() ? params.tier.trim() : "all";
  const language = params.language && params.language.trim() ? params.language.trim() : "all";
  const sort: SortKey =
    params.sort && ALLOWED_SORTS.has(params.sort as SortKey)
      ? (params.sort as SortKey)
      : "title";
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const result = queryLibraryDocuments({
    q: q || undefined,
    category,
    tier,
    language,
    online,
    sort,
    page,
    pageSize: 24,
  });

  return (
    <LibraryCatalogClient
      items={result.items}
      total={result.total}
      page={result.page}
      pageSize={result.pageSize}
      totalPages={result.totalPages}
      facets={result.facets}
      currentFilters={{
        q,
        category,
        tier,
        language,
        online,
        sort,
      }}
    />
  );
}
