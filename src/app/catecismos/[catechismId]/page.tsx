import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCatechismById,
  getCatechismChapters,
  getCatechismComparisons,
  getCatechismPlans,
  getDocumentByCode,
  getExternalSources,
} from "@/repositories/research-repository";
import { CatechismDetailClient } from "@/features/catechisms/catechism-detail-client";

const OFFICIAL_VATICAN_LINKS: Record<
  string,
  { label: string; url: string }
> = {
  "CAT-001": {
    label: "Ler o Catecismo da Igreja Católica oficialmente em vatican.va",
    url: "https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html",
  },
  "CAT-002": {
    label: "Ler o Compêndio do CIC oficialmente em vatican.va",
    url: "https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_po.html",
  },
  "CAT-021": {
    label: "Consultar Catechesi Tradendae no portal oficial da Santa Sé",
    url: "https://www.vatican.va/content/john-paul-ii/pt/apost_exhortations/documents/hf_jp-ii_exh_16101979_catechesi-tradendae.html",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ catechismId: string }>;
}): Promise<Metadata> {
  const { catechismId } = await params;
  const catechism = getCatechismById(catechismId);
  if (!catechism) {
    return { title: "Catecismo não encontrado — Veritas" };
  }
  return {
    title: `${catechism.title} — Central de Catecismos · Veritas`,
    description: catechism.nature_and_purpose,
  };
}

export default async function CatechismDetailPage({
  params,
}: {
  params: Promise<{ catechismId: string }>;
}) {
  const { catechismId } = await params;
  const catechism = getCatechismById(catechismId);
  if (!catechism) {
    notFound();
  }

  const chapters = getCatechismChapters(catechism.catechism_id);
  const plans = getCatechismPlans()
    .filter((p) => p.catechism_id === catechism.catechism_id)
    .map((p) => ({
      plan_id: p.plan_id,
      title: p.title,
      total_days: p.total_days,
      total_source_pages: p.total_source_pages,
      note: p.note,
    }));

  const comparisons = getCatechismComparisons()
    .filter((cmp) =>
      cmp.entries.some((e) => e.catechism_id === catechism.catechism_id)
    )
    .map((cmp) => ({
      comparison_id: cmp.comparison_id,
      topic: cmp.topic,
    }));

  const linkedDoc = getDocumentByCode(catechism.doc_id);
  const externalSources = getExternalSources();
  const vaticanSource = externalSources.find(
    (s) => s.external_source_id === "EXT-001"
  );

  const officialLink = OFFICIAL_VATICAN_LINKS[catechism.catechism_id] ?? {
    label: "Portal Oficial da Santa Sé (vatican.va)",
    url: vaticanSource?.url ?? "https://www.vatican.va/content/vatican/pt.html",
  };

  return (
    <CatechismDetailClient
      catechism={catechism}
      chapters={chapters}
      plans={plans}
      comparisons={comparisons}
      docKeywords={linkedDoc?.keywords ?? []}
      officialLink={officialLink}
    />
  );
}
