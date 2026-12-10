import type { Metadata } from "next";
import React from "react";
import {
  getDocumentByCode,
  getExaminationFoundations,
} from "@/repositories/research-repository";
import type { ReferenceItemProps } from "@/components/ui/bibliographic-references";
import { ExaminationClient } from "@/features/examination/examination-client";

export const metadata: Metadata = {
  title: "Exame de Consciência",
  description:
    "Preparação serena e privada para o Sacramento da Reconciliação, fundamentada no Catecismo da Igreja Católica e na tradição pastoral católica.",
};

export default function ExameDeConscienciaPage() {
  const foundations = getExaminationFoundations();

  // Consolida referências bibliográficas verificadas das fundações do acervo
  const refMap = new Map<string, ReferenceItemProps>();
  for (const f of foundations) {
    for (const src of f.sources) {
      const existing = refMap.get(src.doc_id);
      if (existing) {
        const pages = new Set([...(existing.pages ?? []), src.digital_page]);
        existing.pages = Array.from(pages).sort((a, b) => a - b);
      } else {
        const doc = getDocumentByCode(src.doc_id);
        refMap.set(src.doc_id, {
          docId: src.doc_id,
          title: doc?.title ?? `Documento ${src.doc_id}`,
          author: doc?.author ?? "Fonte verificada do acervo",
          edition: doc?.edition,
          pages: [src.digital_page],
          authorityTier: src.authority_tier,
          classification:
            src.authority_tier === "A"
              ? "Documento oficial"
              : "Tradição devocional",
          consultationDate: "2026-12-09",
        });
      }
    }
  }

  const references = Array.from(refMap.values());

  return (
    <ExaminationClient foundations={foundations} references={references} />
  );
}
