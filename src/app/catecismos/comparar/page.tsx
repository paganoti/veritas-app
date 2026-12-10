import React from "react";
import type { Metadata } from "next";
import {
  getCatechismComparisons,
  getCatechisms,
} from "@/repositories/research-repository";
import {
  CatechismCompareClient,
  type CatechismMetaMap,
} from "@/features/catechisms/catechism-compare-client";

export const metadata: Metadata = {
  title: "Comparar Catecismos — Central de Catecismos · Veritas",
  description:
    "Compare lado a lado o CIC, o Compêndio do CIC, o Catecismo Maior de São Pio X, o Catecismo Romano de Trento e o Denzinger em 10 grandes temas da fé católica.",
};

export default async function CatecismosCompararPage({
  searchParams,
}: {
  searchParams: Promise<{ topico?: string }>;
}) {
  const params = await searchParams;
  const comparisons = getCatechismComparisons();
  const catechisms = getCatechisms();

  const catechismMeta: CatechismMetaMap = {};
  for (const cat of catechisms) {
    catechismMeta[cat.catechism_id] = {
      catechism_id: cat.catechism_id,
      doc_id: cat.doc_id,
      title: cat.title,
      author: cat.author,
      publisher: cat.publisher,
      publication_date: cat.publication_date,
      page_count: cat.page_count,
      authority_tier: cat.authority_tier,
      nature_and_purpose: cat.nature_and_purpose,
    };
  }

  return (
    <CatechismCompareClient
      comparisons={comparisons}
      catechismMeta={catechismMeta}
      initialTopicId={params.topico}
    />
  );
}
