import React from "react";
import type { Metadata } from "next";
import {
  getApologeticsQA,
  getDocumentByCode,
  getKnowledgeBranches,
  getStudyPaths,
  queryLibraryDocuments,
} from "@/repositories/research-repository";
import { ApologeticsClient } from "@/features/apologetics/apologetics-client";

export const metadata: Metadata = {
  title: "Apologética e Trilhas de Estudos — Veritas",
  description:
    "Dossiês de apologética católica fundamentados na Escritura, Magistério e História, além de trilhas curadas de estudo e construtor de trilhas personalizadas.",
};

export default async function ApologeticaPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const qaItems = getApologeticsQA();
  const studyPaths = getStudyPaths();
  const branches = getKnowledgeBranches();
  const libraryQuery = queryLibraryDocuments({
    pageSize: 40,
    onlyUnique: true,
    sort: "tier",
  });

  // Filtra itens Tier D do construtor de trilhas para manter formação segura
  const builderDocuments = libraryQuery.items
    .filter((d) => d.authority_tier !== "D")
    .map((d) => ({
      doc_id: d.doc_id,
      title: d.title,
      author: d.author,
      authority_tier: d.authority_tier,
      primary_category: d.primary_category,
    }));

  // Resolve títulos de todos os documentos referenciados nos dossiês e nas trilhas
  const docTitleMap: Record<string, { title: string; author: string }> = {};
  const registerDoc = (docId: string) => {
    if (docTitleMap[docId]) return;
    const found = getDocumentByCode(docId);
    if (found) {
      docTitleMap[docId] = { title: found.title, author: found.author };
    }
  };

  for (const qa of qaItems) {
    for (const docId of qa.complementary_doc_ids) registerDoc(docId);
    for (const ref of qa.magisterial_references) registerDoc(ref.doc_id);
    for (const ref of qa.historical_references) registerDoc(ref.doc_id);
  }
  for (const sp of studyPaths) {
    for (const mod of sp.modules) {
      for (const docId of mod.docs) registerDoc(docId);
    }
  }

  // Mapa de nomes de assuntos por subject_id
  const subjectNameMap: Record<string, { name: string; branchName: string }> = {};
  for (const branch of branches) {
    for (const sub of branch.subjects) {
      subjectNameMap[sub.subject_id] = {
        name: sub.name,
        branchName: branch.name,
      };
    }
  }

  const initialTab = params.tab === "trilhas" ? "trilhas" : "dossies";

  return (
    <ApologeticsClient
      qaItems={qaItems}
      studyPaths={studyPaths}
      branches={branches}
      builderDocuments={builderDocuments}
      docTitleMap={docTitleMap}
      subjectNameMap={subjectNameMap}
      initialTab={initialTab}
    />
  );
}
