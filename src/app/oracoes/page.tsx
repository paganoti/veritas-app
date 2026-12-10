import type { Metadata } from "next";
import React from "react";
import {
  getAllPrayersCatalog,
  getDevotions,
  getDocumentByCode,
  getExternalSources,
  getNovenas,
} from "@/repositories/research-repository";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";
import { PrayersHubClient } from "@/features/prayers/prayers-hub-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orações e Devoções",
  description:
    "Catálogo verificado de orações tradicionais em português e latim, novenas, devoções católicas, Palavra do Dia e Liturgia das Horas.",
};

export default async function OracoesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";

  const prayers = getAllPrayersCatalog();
  const devotions = getDevotions();
  const novenas = getNovenas();
  const externalSources = getExternalSources();
  const liturgy = resolveLiturgicalDay(new Date(), tz);

  // Resolve títulos dos documentos referenciados para enriquecer links da Biblioteca
  const docIds = new Set<string>(["DOC-0099"]);
  for (const p of prayers) docIds.add(p.source_doc_id);
  for (const d of devotions) {
    for (const id of d.related_docs) docIds.add(id);
  }
  for (const n of novenas) docIds.add(n.source_doc_id);

  const docTitles: Record<string, { title: string; author: string }> = {};
  for (const id of docIds) {
    const doc = getDocumentByCode(id);
    if (doc) {
      docTitles[id] = { title: doc.title, author: doc.author };
    }
  }

  return (
    <PrayersHubClient
      prayers={prayers}
      devotions={devotions}
      novenas={novenas}
      externalSources={externalSources}
      liturgy={liturgy}
      docTitles={docTitles}
      initialQuery={params.q ?? ""}
      initialTab={params.tab ?? "oracoes"}
    />
  );
}
