"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  GraduationCap,
  HeartHandshake,
  Info,
  Network,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type {
  ApologeticsQAItem,
  AuthorityTier,
  KnowledgeBranch,
  StudyPathItem,
} from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";
import { normalizeText } from "@/lib/utils";

type LevelKey = "Iniciante" | "Intermediário" | "Avançado";

interface BuilderDocument {
  doc_id: string;
  title: string;
  author: string;
  authority_tier: AuthorityTier;
  primary_category: string;
}

interface DraftStep {
  id: string;
  title: string;
  kind: "subject" | "document" | "catechism" | "custom";
  refCode?: string;
  completed: boolean;
}

const LEVELS: LevelKey[] = ["Iniciante", "Intermediário", "Avançado"];

export function ApologeticsClient({
  qaItems,
  studyPaths,
  branches,
  builderDocuments,
  docTitleMap,
  subjectNameMap,
  initialTab,
}: {
  qaItems: ApologeticsQAItem[];
  studyPaths: StudyPathItem[];
  branches: KnowledgeBranch[];
  builderDocuments: BuilderDocument[];
  docTitleMap: Record<string, { title: string; author: string }>;
  subjectNameMap: Record<string, { name: string; branchName: string }>;
  initialTab: "dossies" | "trilhas";
}) {
  const {
    isCompleted,
    toggleCompleted,
    customPaths,
    addCustomPath,
    toggleCustomPathStep,
    deleteCustomPath,
  } = useVeritas();

  const [activeTab, setActiveTab] = useState<"dossies" | "trilhas">(initialTab);

  // Estado da Aba 1: Dossiês de Apologética
  const [qaQuery, setQaQuery] = useState("");
  const [complexityFilter, setComplexityFilter] = useState<LevelKey | "Todos">(
    "Todos"
  );
  const [expandedQaIds, setExpandedQaIds] = useState<string[]>(() =>
    qaItems[0] ? [qaItems[0].qa_id] : []
  );

  // Estado da Aba 2: Trilhas Curadas
  const [pathLevelFilter, setPathLevelFilter] = useState<LevelKey | "Todos">(
    "Todos"
  );

  // Estado do Construtor de Trilhas Personalizadas
  const [builderOpen, setBuilderOpen] = useState(false);
  const [newPathTitle, setNewPathTitle] = useState("");
  const [newPathDesc, setNewPathDesc] = useState("");
  const [newPathLevel, setNewPathLevel] = useState<LevelKey>("Iniciante");
  const [draftSteps, setDraftSteps] = useState<DraftStep[]>([]);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState(
    branches[0]?.subjects[0]?.subject_id ?? ""
  );
  const [selectedDocCode, setSelectedDocCode] = useState(
    builderDocuments[0]?.doc_id ?? ""
  );
  const [customStepText, setCustomStepText] = useState("");
  const [builderFeedback, setBuilderFeedback] = useState<string | null>(null);

  const toggleQaExpand = (qaId: string) => {
    setExpandedQaIds((prev) =>
      prev.includes(qaId) ? prev.filter((id) => id !== qaId) : [...prev, qaId]
    );
  };

  // Filtragem de Dossiês de Apologética
  const filteredQA = useMemo(() => {
    const q = normalizeText(qaQuery);
    return qaItems.filter((item) => {
      if (
        complexityFilter !== "Todos" &&
        item.complexity_level !== complexityFilter
      ) {
        return false;
      }
      if (q) {
        const hay = normalizeText(
          `${item.question} ${item.contextualization} ${item.catholic_position} ${item.grounded_explanation} ${item.biblical_references.join(" ")}`
        );
        return hay.includes(q);
      }
      return true;
    });
  }, [qaItems, qaQuery, complexityFilter]);

  // Agrupamento das 9 Trilhas Curadas por Nível
  const pathsByLevel = useMemo(() => {
    const groups: Record<LevelKey, StudyPathItem[]> = {
      Iniciante: [],
      Intermediário: [],
      Avançado: [],
    };
    for (const path of studyPaths) {
      groups[path.level].push(path);
    }
    return groups;
  }, [studyPaths]);

  // Funções do Construtor de Trilhas Personalizadas
  const handleAddSubjectStep = () => {
    if (!selectedSubjectCode) return;
    const subInfo = subjectNameMap[selectedSubjectCode];
    if (!subInfo) return;
    setDraftSteps((prev) => [
      ...prev,
      {
        id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `Estudar assunto: ${subInfo.name}`,
        kind: "subject",
        refCode: selectedSubjectCode,
        completed: false,
      },
    ]);
    setBuilderFeedback(null);
  };

  const handleAddDocumentStep = () => {
    if (!selectedDocCode) return;
    const doc = builderDocuments.find((d) => d.doc_id === selectedDocCode);
    if (!doc) return;
    setDraftSteps((prev) => [
      ...prev,
      {
        id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `Ler obra: ${doc.title}`,
        kind: "document",
        refCode: doc.doc_id,
        completed: false,
      },
    ]);
    setBuilderFeedback(null);
  };

  const handleAddCustomStep = () => {
    const clean = customStepText.trim();
    if (!clean) return;
    setDraftSteps((prev) => [
      ...prev,
      {
        id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: clean,
        kind: "custom",
        completed: false,
      },
    ]);
    setCustomStepText("");
    setBuilderFeedback(null);
  };

  const handleMoveDraftStep = (index: number, direction: -1 | 1) => {
    setDraftSteps((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleRemoveDraftStep = (id: string) => {
    setDraftSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSaveCustomPath = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newPathTitle.trim();
    if (!title) {
      setBuilderFeedback("Informe um título para a sua trilha de estudos.");
      return;
    }
    if (draftSteps.length === 0) {
      setBuilderFeedback(
        "Adicione pelo menos uma etapa (assunto, documento ou etapa personalizada)."
      );
      return;
    }

    addCustomPath({
      title,
      description:
        newPathDesc.trim() ||
        "Trilha personalizada criada no Veritas para estudo católico progressivo.",
      level: newPathLevel,
      steps: draftSteps,
    });

    setNewPathTitle("");
    setNewPathDesc("");
    setNewPathLevel("Iniciante");
    setDraftSteps([]);
    setBuilderFeedback("Trilha personalizada salva com sucesso.");
    setBuilderOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Cabeçalho Editorial */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="max-w-3xl">
          <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
            <Shield className="h-3.5 w-3.5" />
            Razões da Esperança · 1Pd 3,15
          </span>
          <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Apologética e Trilhas de Estudos
          </h1>
          <p
            className="font-reading mt-2 text-sm sm:text-base"
            style={{ color: "var(--color-text-muted)" }}
          >
            Aprofunde os fundamentos bíblicos, magisteriais e históricos da fé
            católica com serenidade, rigor documental e respeito às demais
            tradições, ou organize sua formação por meio das trilhas curadas e
            personalizadas.
          </p>
        </div>

        {/* Alternador de Abas */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--color-border)" }}>
          <div
            role="tablist"
            aria-label="Seções de Apologética e Trilhas de Estudos"
            className="inline-flex rounded-xl border p-1"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor: "var(--color-border)",
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "dossies"}
              onClick={() => setActiveTab("dossies")}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm"
              style={
                activeTab === "dossies"
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : { color: "var(--color-text-muted)" }
              }
            >
              <Shield className="h-4 w-4" />
              Questões e Dossiês ({qaItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "trilhas"}
              onClick={() => setActiveTab("trilhas")}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm"
              style={
                activeTab === "trilhas"
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : { color: "var(--color-text-muted)" }
              }
            >
              <GraduationCap className="h-4 w-4" />
              Trilhas de Estudos ({studyPaths.length + customPaths.length})
            </button>
          </div>

          <Link
            href="/conhecimento"
            className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
          >
            <Network className="h-3.5 w-3.5" />
            Explorar Árvore do Conhecimento
          </Link>
        </div>
      </section>

      {/* ====================================================================
          ABA 1: QUESTÕES E DOSSIÊS DE APOLOGÉTICA
         ==================================================================== */}
      {activeTab === "dossies" && (
        <section aria-label="Questões e Dossiês de Apologética" className="space-y-6">
          {/* Busca e Filtro por Complexidade */}
          <div className="veritas-surface rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 md:max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--color-text-muted)" }}
                />
                <input
                  type="search"
                  value={qaQuery}
                  onChange={(e) => setQaQuery(e.target.value)}
                  placeholder="Buscar por questão, tema ou passagem bíblica..."
                  aria-label="Buscar dossiês de apologética"
                  className="w-full rounded-xl border py-2.5 pr-9 pl-10 text-sm"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor: "var(--color-border)",
                    color: "var(--color-text)",
                  }}
                />
                {qaQuery && (
                  <button
                    type="button"
                    onClick={() => setQaQuery("")}
                    aria-label="Limpar busca"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Complexidade:
                </span>
                {(["Todos", ...LEVELS] as const).map((lvl) => {
                  const active = complexityFilter === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setComplexityFilter(lvl)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                      style={
                        active
                          ? {
                              backgroundColor: "var(--color-liturgical)",
                              borderColor: "var(--color-liturgical)",
                              color: "var(--color-liturgical-on)",
                            }
                          : {
                              borderColor: "var(--color-border)",
                              backgroundColor: "var(--color-background)",
                              color: "var(--color-text-muted)",
                            }
                      }
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Lista de Dossiês Q&A */}
          <div className="space-y-5">
            {filteredQA.map((qa) => {
              const isOpen = expandedQaIds.includes(qa.qa_id);
              const bibRefs: ReferenceItemProps[] = [
                ...qa.magisterial_references.map((m) => ({
                  docId: m.doc_id,
                  title: m.title,
                  author: docTitleMap[m.doc_id]?.author,
                  pages: m.digital_pages,
                  authorityTier: "A" as const,
                  classification: "Documento oficial" as const,
                })),
                ...qa.historical_references.map((h) => ({
                  docId: h.doc_id,
                  title: h.title,
                  author: docTitleMap[h.doc_id]?.author,
                  pages: h.digital_pages,
                  authorityTier: "B" as const,
                  classification: "Contextualização histórica" as const,
                })),
                ...qa.complementary_doc_ids
                  .filter((id) => docTitleMap[id])
                  .map((id) => ({
                    docId: id,
                    title: docTitleMap[id].title,
                    author: docTitleMap[id].author,
                    classification: "Estudo teológico" as const,
                  })),
              ];

              return (
                <article
                  key={qa.qa_id}
                  id={qa.qa_id}
                  className="veritas-surface overflow-hidden rounded-2xl scroll-mt-24"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                          {qa.complexity_level}
                        </span>
                        <span
                          className="font-mono text-[11px]"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {qa.qa_id}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <FavoriteButton
                          entityType="study"
                          entityCode={qa.qa_id}
                          title={qa.question}
                          href={`/apologetica#${qa.qa_id}`}
                          subtitle={`Apologética · ${qa.complexity_level}`}
                          compact
                        />
                        <CompletionToggleButton
                          completionKey={`apologetics:${qa.qa_id}`}
                          labelPending="Marcar estudado"
                          labelDone="Estudado"
                        />
                      </div>
                    </div>

                    <h2 className="font-editorial mt-3 text-2xl font-semibold leading-snug">
                      {qa.question}
                    </h2>

                    {/* Contextualização respeitosa */}
                    <div
                      className="mt-4 rounded-xl border p-4"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                      }}
                    >
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
                        <HeartHandshake className="h-3.5 w-3.5" />
                        Contextualização e Diálogo Respeitoso
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed">
                        {qa.contextualization}
                      </p>
                    </div>

                    {/* Posição Católica */}
                    <div
                      className="mt-3 rounded-xl border p-4"
                      style={{
                        borderColor: "var(--color-liturgical-border)",
                        backgroundColor: "var(--color-liturgical-soft)",
                      }}
                    >
                      <p
                        className="text-xs font-semibold uppercase tracking-wide"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        Posição da Igreja Católica
                      </p>
                      <p className="font-reading mt-1.5 font-medium">
                        {qa.catholic_position}
                      </p>
                    </div>

                    {/* Botão para expandir/recolher o dossiê completo */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="text-xs font-medium"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          Escritura:
                        </span>
                        {qa.biblical_references.map((ref) => (
                          <span
                            key={ref}
                            className="rounded-md border px-2 py-0.5 text-xs font-medium"
                            style={{
                              borderColor: "var(--color-border)",
                              backgroundColor: "var(--color-background)",
                            }}
                          >
                            {ref}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleQaExpand(qa.qa_id)}
                        aria-expanded={isOpen}
                        className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
                      >
                        {isOpen
                          ? "Recolher fundamentação completa"
                          : "Ler fundamentação, nuances e fontes"}
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Corpo completo expandido */}
                  {isOpen && (
                    <div
                      className="space-y-5 border-t p-5 sm:p-6"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                      }}
                    >
                      {/* Explicação Fundamentada */}
                      <div>
                        <h3 className="font-editorial text-xl font-semibold">
                          Explicação Fundamentada
                        </h3>
                        <p className="font-reading mt-2">
                          {qa.grounded_explanation}
                        </p>
                      </div>

                      {/* Nuances e Divergências de Interpretação */}
                      <div
                        className="flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-surface)",
                        }}
                      >
                        <Info
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: "var(--color-liturgical)" }}
                        />
                        <div>
                          <p className="font-semibold">
                            Nuances, Cuidado Pastoral e Precisão Histórica
                          </p>
                          <p
                            className="mt-1 leading-relaxed"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {qa.interpretation_divergences_and_nuances}
                          </p>
                        </div>
                      </div>

                      {/* Referências Magisteriais, Históricas e Complementares */}
                      <BibliographicReferences
                        heading="Fontes Magisteriais, Históricas e Complementares"
                        references={bibRefs}
                      />
                    </div>
                  )}
                </article>
              );
            })}

            {filteredQA.length === 0 && (
              <div className="veritas-surface rounded-2xl p-8 text-center">
                <p className="font-editorial text-xl font-semibold">
                  Nenhum dossiê encontrado para o filtro atual.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQaQuery("");
                    setComplexityFilter("Todos");
                  }}
                  className="veritas-btn-secondary mt-4 rounded-xl px-4 py-2 text-xs font-medium"
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ====================================================================
          ABA 2: TRILHAS DE ESTUDOS (9 CURADAS + CONSTRUTOR PERSONALIZADO)
         ==================================================================== */}
      {activeTab === "trilhas" && (
        <section aria-label="Trilhas de Estudos" className="space-y-8">
          {/* Bloco do Construtor de Trilhas Personalizadas */}
          <div className="veritas-surface rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                  <Sparkles className="h-3 w-3" />
                  Estudo Sob Medida
                </span>
                <h2 className="font-editorial mt-1.5 text-2xl font-semibold">
                  Suas Trilhas Personalizadas ({customPaths.length})
                </h2>
                <p
                  className="text-xs sm:text-sm"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Monte sua própria sequência de estudos combinando assuntos da
                  Árvore do Conhecimento, obras da Biblioteca e metas pessoais.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBuilderOpen((o) => !o);
                  setBuilderFeedback(null);
                }}
                className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium sm:text-sm"
              >
                {builderOpen ? (
                  <>
                    <X className="h-4 w-4" />
                    Fechar construtor
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Criar trilha personalizada
                  </>
                )}
              </button>
            </div>

            {builderFeedback && (
              <p
                role="status"
                className="mt-3 rounded-lg border px-3 py-2 text-xs font-medium"
                style={{
                  borderColor: "var(--color-liturgical-border)",
                  backgroundColor: "var(--color-liturgical-soft)",
                  color: "var(--color-liturgical)",
                }}
              >
                {builderFeedback}
              </p>
            )}

            {/* Formulário do Construtor */}
            {builderOpen && (
              <form
                onSubmit={handleSaveCustomPath}
                className="mt-5 space-y-5 rounded-2xl border p-5"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="custom-path-title"
                      className="block text-xs font-semibold"
                    >
                      Título da trilha
                    </label>
                    <input
                      id="custom-path-title"
                      type="text"
                      value={newPathTitle}
                      onChange={(e) => setNewPathTitle(e.target.value)}
                      placeholder="Ex.: Minha preparação sobre Eucaristia e Patrística"
                      className="mt-1.5 w-full rounded-xl border px-3.5 py-2 text-sm"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-surface)",
                        color: "var(--color-text)",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="custom-path-level"
                      className="block text-xs font-semibold"
                    >
                      Nível
                    </label>
                    <select
                      id="custom-path-level"
                      value={newPathLevel}
                      onChange={(e) =>
                        setNewPathLevel(e.target.value as LevelKey)
                      }
                      className="mt-1.5 w-full rounded-xl border px-3 py-2 text-sm"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-surface)",
                        color: "var(--color-text)",
                      }}
                    >
                      {LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-path-desc"
                    className="block text-xs font-semibold"
                  >
                    Objetivo ou descrição (opcional)
                  </label>
                  <input
                    id="custom-path-desc"
                    type="text"
                    value={newPathDesc}
                    onChange={(e) => setNewPathDesc(e.target.value)}
                    placeholder="Descreva brevemente o propósito deste percurso de estudo..."
                    className="mt-1.5 w-full rounded-xl border px-3.5 py-2 text-sm"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface)",
                      color: "var(--color-text)",
                    }}
                  />
                </div>

                {/* Adição de Etapas: Assunto / Documento / Personalizada */}
                <div className="grid gap-3 lg:grid-cols-3">
                  {/* 1. Adicionar Assunto */}
                  <div
                    className="rounded-xl border p-3.5"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface)",
                    }}
                  >
                    <label
                      htmlFor="builder-subject-select"
                      className="block text-xs font-semibold"
                    >
                      Adicionar assunto da Árvore
                    </label>
                    <select
                      id="builder-subject-select"
                      value={selectedSubjectCode}
                      onChange={(e) => setSelectedSubjectCode(e.target.value)}
                      className="mt-2 w-full rounded-lg border px-2.5 py-2 text-xs"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                        color: "var(--color-text)",
                      }}
                    >
                      {branches.map((branch) => (
                        <optgroup key={branch.branch_id} label={branch.name}>
                          {branch.subjects.map((sub) => (
                            <option key={sub.subject_id} value={sub.subject_id}>
                              {sub.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddSubjectStep}
                      className="veritas-btn-secondary mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Incluir assunto
                    </button>
                  </div>

                  {/* 2. Adicionar Documento da Biblioteca */}
                  <div
                    className="rounded-xl border p-3.5"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface)",
                    }}
                  >
                    <label
                      htmlFor="builder-doc-select"
                      className="block text-xs font-semibold"
                    >
                      Adicionar obra da Biblioteca
                    </label>
                    <select
                      id="builder-doc-select"
                      value={selectedDocCode}
                      onChange={(e) => setSelectedDocCode(e.target.value)}
                      className="mt-2 w-full rounded-lg border px-2.5 py-2 text-xs"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                        color: "var(--color-text)",
                      }}
                    >
                      {builderDocuments.map((doc) => (
                        <option key={doc.doc_id} value={doc.doc_id}>
                          [Cat. {doc.authority_tier}] {doc.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddDocumentStep}
                      className="veritas-btn-secondary mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Incluir documento
                    </button>
                  </div>

                  {/* 3. Adicionar Etapa Personalizada */}
                  <div
                    className="rounded-xl border p-3.5"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface)",
                    }}
                  >
                    <label
                      htmlFor="builder-custom-step"
                      className="block text-xs font-semibold"
                    >
                      Adicionar etapa livre
                    </label>
                    <input
                      id="builder-custom-step"
                      type="text"
                      value={customStepText}
                      onChange={(e) => setCustomStepText(e.target.value)}
                      placeholder="Ex.: Revisar notas sobre Concílio de Trento"
                      className="mt-2 w-full rounded-lg border px-2.5 py-2 text-xs"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                        color: "var(--color-text)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomStep}
                      className="veritas-btn-secondary mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Incluir etapa livre
                    </button>
                  </div>
                </div>

                {/* Lista de Etapas do Rascunho com Reordenação (Subir/Descer) */}
                <div>
                  <p className="text-xs font-semibold">
                    Sequência de etapas ({draftSteps.length})
                  </p>
                  {draftSteps.length === 0 ? (
                    <p
                      className="mt-1.5 text-xs"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Nenhuma etapa adicionada ainda. Utilize os painéis acima
                      para compor e ordenar sua trilha.
                    </p>
                  ) : (
                    <ol className="mt-2 space-y-2">
                      {draftSteps.map((step, idx) => (
                        <li
                          key={step.id}
                          className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-surface)",
                          }}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                              style={{
                                backgroundColor: "var(--color-liturgical-soft)",
                                color: "var(--color-liturgical)",
                              }}
                            >
                              {idx + 1}
                            </span>
                            <span className="truncate font-medium">
                              {step.title}
                            </span>
                            {step.refCode && (
                              <span
                                className="hidden font-mono text-[10px] sm:inline"
                                style={{ color: "var(--color-text-muted)" }}
                              >
                                ({step.refCode})
                              </span>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveDraftStep(idx, -1)}
                              aria-label={`Subir etapa ${idx + 1}`}
                              className="rounded border p-1 hover:opacity-80 disabled:opacity-35"
                              style={{ borderColor: "var(--color-border)" }}
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === draftSteps.length - 1}
                              onClick={() => handleMoveDraftStep(idx, 1)}
                              aria-label={`Descer etapa ${idx + 1}`}
                              className="rounded border p-1 hover:opacity-80 disabled:opacity-35"
                              style={{ borderColor: "var(--color-border)" }}
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveDraftStep(step.id)}
                              aria-label={`Remover etapa ${idx + 1}`}
                              className="rounded border p-1 hover:opacity-80"
                              style={{ borderColor: "var(--color-border)" }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBuilderOpen(false)}
                    className="veritas-btn-secondary rounded-xl px-4 py-2 text-xs font-medium"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="veritas-btn-primary rounded-xl px-5 py-2 text-xs font-semibold"
                  >
                    Salvar trilha personalizada
                  </button>
                </div>
              </form>
            )}

            {/* Lista de Trilhas Personalizadas Salvas */}
            {customPaths.length > 0 && (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {customPaths.map((cp) => {
                  const doneCount = cp.steps.filter((s) => s.completed).length;
                  const pct = Math.round(
                    (doneCount / Math.max(1, cp.steps.length)) * 100
                  );

                  return (
                    <article
                      key={cp.id}
                      className="rounded-xl border p-4"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                            {cp.level} · Personalizada
                          </span>
                          <h3 className="font-editorial mt-2 text-xl font-semibold">
                            {cp.title}
                          </h3>
                          <p
                            className="mt-1 text-xs"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {cp.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteCustomPath(cp.id)}
                          aria-label={`Excluir trilha ${cp.title}`}
                          className="rounded-lg border p-1.5 hover:opacity-80"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Barra de progresso */}
                      <div className="mt-3">
                        <div
                          className="flex items-center justify-between text-[11px]"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          <span>
                            {doneCount}/{cp.steps.length} etapas concluídas
                          </span>
                          <span className="font-semibold tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div
                          className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                          style={{
                            backgroundColor: "var(--color-surface-elevated)",
                          }}
                        >
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: "var(--color-liturgical)",
                            }}
                          />
                        </div>
                      </div>

                      {/* Etapas interativas */}
                      <ul className="mt-3 space-y-1.5">
                        {cp.steps.map((step) => {
                          const stepHref =
                            step.kind === "subject" && step.refCode
                              ? `/conhecimento/${step.refCode}`
                              : step.kind === "document" && step.refCode
                                ? `/biblioteca/${step.refCode}`
                                : null;

                          return (
                            <li
                              key={step.id}
                              className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs"
                              style={{
                                borderColor: "var(--color-border)",
                                backgroundColor: "var(--color-surface)",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  toggleCustomPathStep(cp.id, step.id)
                                }
                                aria-pressed={step.completed}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                              >
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0"
                                  style={{
                                    color: step.completed
                                      ? "var(--color-liturgical)"
                                      : "var(--color-text-muted)",
                                    opacity: step.completed ? 1 : 0.45,
                                  }}
                                />
                                <span
                                  className={
                                    step.completed
                                      ? "line-through opacity-70"
                                      : "font-medium"
                                  }
                                >
                                  {step.title}
                                </span>
                              </button>

                              {stepHref && (
                                <Link
                                  href={stepHref}
                                  className="shrink-0 text-[11px] font-medium hover:underline"
                                  style={{ color: "var(--color-liturgical)" }}
                                >
                                  Abrir
                                </Link>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filtro por Nível das 9 Trilhas Curadas */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">
                Trilhas Curadas de Formação Católica ({studyPaths.length})
              </h2>
              <p
                className="text-xs sm:text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Percursos progressivos organizados por nível, integrando
                assuntos da Árvore do Conhecimento e obras verificadas da
                Biblioteca.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["Todos", ...LEVELS] as const).map((lvl) => {
                const active = pathLevelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPathLevelFilter(lvl)}
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: "var(--color-liturgical)",
                            borderColor: "var(--color-liturgical)",
                            color: "var(--color-liturgical-on)",
                          }
                        : {
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-surface)",
                            color: "var(--color-text-muted)",
                          }
                    }
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 9 Trilhas Curadas Agrupadas por Nível */}
          {LEVELS.filter(
            (lvl) => pathLevelFilter === "Todos" || pathLevelFilter === lvl
          ).map((level) => {
            const levelPaths = pathsByLevel[level];
            if (levelPaths.length === 0) return null;

            return (
              <div key={level} className="space-y-4">
                <div className="flex items-center gap-2">
                  <Compass
                    className="h-4 w-4"
                    style={{ color: "var(--color-liturgical)" }}
                  />
                  <h3 className="font-editorial text-xl font-semibold">
                    Nível {level} ({levelPaths.length})
                  </h3>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  {levelPaths.map((sp) => {
                    const completedMods = sp.modules.filter((m) =>
                      isCompleted(`path:${sp.path_id}:m${m.module}`)
                    ).length;
                    const pct = Math.round(
                      (completedMods / Math.max(1, sp.modules.length)) * 100
                    );

                    return (
                      <article
                        key={sp.path_id}
                        id={sp.path_id}
                        className="veritas-surface flex flex-col justify-between rounded-2xl p-5 sm:p-6 scroll-mt-24"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                                {sp.level}
                              </span>
                              <span
                                className="inline-flex items-center gap-1 text-xs"
                                style={{ color: "var(--color-text-muted)" }}
                              >
                                <Clock className="h-3.5 w-3.5" />
                                ~{sp.estimated_weeks} semanas
                              </span>
                            </div>

                            <FavoriteButton
                              entityType="study_path"
                              entityCode={sp.path_id}
                              title={sp.title}
                              href={`/apologetica?tab=trilhas#${sp.path_id}`}
                              subtitle={`Trilha ${sp.level} · ${sp.estimated_weeks} semanas`}
                              compact
                            />
                          </div>

                          <h4 className="font-editorial mt-3 text-xl font-semibold leading-snug">
                            {sp.title}
                          </h4>

                          {/* Objetivos de Aprendizagem */}
                          <ul
                            className="mt-2.5 space-y-1 text-xs"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {sp.learning_objectives.map((obj, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <BookMarked
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                  style={{ color: "var(--color-liturgical)" }}
                                />
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Barra de progresso da trilha */}
                          <div className="mt-4">
                            <div
                              className="flex items-center justify-between text-[11px]"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              <span>
                                {completedMods} de {sp.modules.length} módulos
                                concluídos
                              </span>
                              <span className="font-semibold tabular-nums">
                                {pct}%
                              </span>
                            </div>
                            <div
                              className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                              style={{
                                backgroundColor: "var(--color-surface-elevated)",
                              }}
                            >
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: "var(--color-liturgical)",
                                }}
                              />
                            </div>
                          </div>

                          {/* Módulos e Etapas Concluíveis */}
                          <div className="mt-4 space-y-2.5">
                            {sp.modules.map((mod) => {
                              const compKey = `path:${sp.path_id}:m${mod.module}`;
                              const done = isCompleted(compKey);

                              return (
                                <div
                                  key={mod.module}
                                  className="rounded-xl border p-3.5"
                                  style={{
                                    borderColor: done
                                      ? "var(--color-liturgical-border)"
                                      : "var(--color-border)",
                                    backgroundColor: done
                                      ? "var(--color-liturgical-soft)"
                                      : "var(--color-background)",
                                  }}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => toggleCompleted(compKey)}
                                      aria-pressed={done}
                                      className="flex flex-1 items-start gap-2 text-left"
                                    >
                                      <CheckCircle2
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        style={{
                                          color: done
                                            ? "var(--color-liturgical)"
                                            : "var(--color-text-muted)",
                                          opacity: done ? 1 : 0.5,
                                        }}
                                      />
                                      <span className="text-sm font-semibold">
                                        Módulo {mod.module}: {mod.title}
                                      </span>
                                    </button>
                                  </div>

                                  {/* Assuntos vinculados */}
                                  {mod.subjects.length > 0 && (
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                      {mod.subjects.map((sid) => (
                                        <Link
                                          key={sid}
                                          href={`/conhecimento/${sid}`}
                                          className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium hover:border-[var(--color-liturgical)]"
                                          style={{
                                            borderColor: "var(--color-border)",
                                            backgroundColor:
                                              "var(--color-surface)",
                                          }}
                                        >
                                          <BookOpen className="h-3 w-3" />
                                          {subjectNameMap[sid]?.name ?? sid}
                                        </Link>
                                      ))}
                                    </div>
                                  )}

                                  {/* Documentos vinculados */}
                                  {mod.docs.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                      {mod.docs.map((docId) => (
                                        <Link
                                          key={docId}
                                          href={`/biblioteca/${docId}`}
                                          className="inline-flex items-center gap-1 text-[11px] underline hover:opacity-80"
                                          style={{
                                            color: "var(--color-liturgical)",
                                          }}
                                        >
                                          <FileText className="h-3 w-3" />
                                          {docTitleMap[docId]?.title ?? docId}
                                        </Link>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div
                          className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          <span className="font-mono">{sp.path_id}</span>
                          <Link
                            href="/catecismos/365-dias"
                            className="inline-flex items-center gap-1 font-medium hover:underline"
                            style={{ color: "var(--color-liturgical)" }}
                          >
                            Combinar com Catecismo em 365 Dias
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
