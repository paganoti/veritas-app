import type { Metadata } from "next";
import React from "react";
import {
  getDocumentByCode,
  getRosarySets,
} from "@/repositories/research-repository";
import { getRecommendedRosarySetId } from "@/services/rosary";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";
import { getMonthlySacredArt } from "@/services/monthly-sacred-art";
import { getDatePartsInTimezone } from "@/lib/utils";
import { RosaryClient } from "@/features/rosary/rosary-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Santo Rosário Interativo",
  description:
    "Reze e medite o Santo Rosário com pinturas sacras de cada mistério, galeria visual dos quatro conjuntos, contas interativas e oração guiada.",
};

export default function RosarioPage() {
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";
  const nowParts = getDatePartsInTimezone(new Date(), tz);
  const liturgy = resolveLiturgicalDay(nowParts.iso, tz);
  const sets = getRosarySets();
  const recommendedSetId = getRecommendedRosarySetId(nowParts.weekday);
  const monthlyArt = getMonthlySacredArt(nowParts.month);

  const docIds = new Set<string>();
  for (const s of sets) {
    for (const m of s.mysteries) {
      docIds.add(m.bible_doc_id);
      for (const id of m.related_docs) {
        docIds.add(id);
      }
    }
  }

  const docMeta: Record<string, { title: string; author: string }> = {};
  for (const id of docIds) {
    const doc = getDocumentByCode(id);
    if (doc) {
      docMeta[id] = { title: doc.title, author: doc.author };
    }
  }

  return (
    <RosaryClient
      sets={sets}
      recommendedSetId={recommendedSetId}
      weekdayName={liturgy.weekdayName}
      formattedDate={liturgy.formattedDate}
      seasonName={liturgy.seasonName}
      monthlyArt={monthlyArt}
      docMeta={docMeta}
    />
  );
}
