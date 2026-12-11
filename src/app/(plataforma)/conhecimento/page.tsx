import React from "react";
import type { Metadata } from "next";
import {
  getAllSaints,
  getAllSubjectDetails,
  getCatechisms,
  getKnowledgeBranches,
} from "@/repositories/research-repository";
import {
  KnowledgeTreeClient,
  type KnowledgeSubjectPreview,
} from "@/features/knowledge/knowledge-tree-client";

export const metadata: Metadata = {
  title: "Árvore do Conhecimento Católico — Veritas",
  description:
    "Explore os 8 ramos e 55 assuntos da Fé Católica em árvore visual interativa ou lista hierárquica acessível, com rastreabilidade documental verificada.",
};

export default function ConhecimentoPage() {
  const branches = getKnowledgeBranches();
  const allDetails = getAllSubjectDetails();
  const catechisms = getCatechisms();
  const saints = getAllSaints();

  // Mapeia santos relacionados por subject_id
  const saintsBySubject: Record<string, Array<{ saint_id: string; primary_name: string }>> = {};
  for (const saint of saints) {
    for (const sid of saint.related_subjects) {
      if (!saintsBySubject[sid]) saintsBySubject[sid] = [];
      saintsBySubject[sid].push({
        saint_id: saint.saint_id,
        primary_name: saint.primary_name,
      });
    }
  }

  // Sanitiza e compacta os detalhes dos assuntos (sem caminhos locais)
  const subjectPreviews: Record<string, KnowledgeSubjectPreview> = {};
  for (const detail of allDetails) {
    const publicSources = detail.sources.filter((s) => s.authority_tier !== "D");
    subjectPreviews[detail.subject_id] = {
      subject_id: detail.subject_id,
      branch_id: detail.branch_id,
      branch_name: detail.branch_name,
      name: detail.name,
      keywords: detail.keywords,
      documents_count: detail.documents_count,
      authority_distribution: detail.authority_distribution,
      coverage_assessment: detail.coverage_assessment,
      top_sources: publicSources.slice(0, 4).map((s) => ({
        doc_id: s.doc_id,
        title: s.title,
        author: s.author,
        authority_tier: s.authority_tier,
      })),
      related_saints: (saintsBySubject[detail.subject_id] ?? []).slice(0, 4),
    };
  }

  const totalSubjects = branches.reduce((acc, b) => acc + b.subjects.length, 0);

  return (
    <KnowledgeTreeClient
      branches={branches}
      subjectPreviews={subjectPreviews}
      stats={{
        totalBranches: branches.length,
        totalSubjects,
        totalCatechisms: catechisms.length,
        totalSaints: saints.length,
      }}
    />
  );
}
