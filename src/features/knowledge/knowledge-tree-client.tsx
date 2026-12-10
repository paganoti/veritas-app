"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Crown,
  Focus,
  GitBranch,
  Layers,
  ListTree,
  Minus,
  Network,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { AuthorityTier, KnowledgeBranch } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { cn, normalizeText } from "@/lib/utils";

export interface KnowledgeSubjectPreview {
  subject_id: string;
  branch_id: string;
  branch_name: string;
  name: string;
  keywords: string[];
  documents_count: number;
  authority_distribution: Record<string, number>;
  coverage_assessment: string;
  top_sources: Array<{
    doc_id: string;
    title: string;
    author: string;
    authority_tier: AuthorityTier;
  }>;
  related_saints: Array<{
    saint_id: string;
    primary_name: string;
  }>;
}

interface TreeBranchLayout {
  branch: KnowledgeBranch;
  x: number;
  y: number;
  isExpanded: boolean;
  isMatched: boolean;
  visibleSubjects: Array<{
    subject_id: string;
    name: string;
    keywords: string[];
    matched_documents_count: number;
    x: number;
    y: number;
    isMatched: boolean;
  }>;
}

const BRANCH_DESCRIPTIONS: Record<string, string> = {
  "RAMO-01":
    "Trindade, Cristologia, Eclesiologia, Sacramentos, Moral, Catecismos e Doutrina Social.",
  "RAMO-02":
    "Dos Apóstolos aos Concílios Ecumênicos, Patrística, Ordens Religiosas e História da Liturgia.",
  "RAMO-03":
    "Vida de oração, virtudes cristãs, devoções marianas, Rosário, Eucaristia e escritos místicos.",
  "RAMO-04":
    "Harmonia entre fé e razão, cânon bíblico, primado de Pedro, Eucaristia e diálogo respeitoso.",
  "RAMO-05":
    "Santa Missa no Rito Romano, Divina Liturgia Oriental e teologia do Ano Litúrgico.",
  "RAMO-06":
    "Defesa da vida, bioética católica, antropologia cristã, família e ordem social.",
  "RAMO-07":
    "Exegese católica das Escrituras e tesouro patrístico dos séculos I a VIII.",
  "RAMO-08":
    "Filosofia tomista, escolástica, pensamento católico brasileiro e literatura cristã.",
};

export function KnowledgeTreeClient({
  branches,
  subjectPreviews,
  stats,
}: {
  branches: KnowledgeBranch[];
  subjectPreviews: Record<string, KnowledgeSubjectPreview>;
  stats: {
    totalBranches: number;
    totalSubjects: number;
    totalCatechisms: number;
    totalSaints: number;
  };
}) {
  const { isCompleted } = useVeritas();

  // Visualização padrão: lista hierárquica em telas < 768px; árvore visual em desktop
  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");
  const [viewInitialized, setViewInitialized] = useState(false);

  // Expansão sob demanda — inicia tudo recolhido para nunca renderizar tudo de uma vez
  const [expandedBranches, setExpandedBranches] = useState<string[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [hoveredBranchId, setHoveredBranchId] = useState<string | null>(null);
  const [hoveredSubjectId, setHoveredSubjectId] = useState<string | null>(null);

  // Busca de conceitos
  const [searchQuery, setSearchQuery] = useState("");

  // Controles de zoom e centralização da Árvore Visual
  const [zoom, setZoom] = useState(1);
  const canvasScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (viewInitialized) return;
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      setViewMode("list");
    }
    setViewInitialized(true);
  }, [viewInitialized]);

  const normalizedQuery = useMemo(() => normalizeText(searchQuery), [searchQuery]);

  // Determina correspondências da busca
  const searchMatches = useMemo(() => {
    const matchedBranches = new Set<string>();
    const matchedSubjects = new Set<string>();
    if (!normalizedQuery) {
      return { matchedBranches, matchedSubjects, totalMatchedSubjects: 0 };
    }

    for (const branch of branches) {
      const branchHay = normalizeText(
        `${branch.name} ${BRANCH_DESCRIPTIONS[branch.branch_id] ?? ""}`
      );
      let hasChildMatch = false;
      for (const sub of branch.subjects) {
        const subHay = normalizeText(
          `${sub.name} ${sub.keywords.join(" ")} ${branch.name}`
        );
        if (subHay.includes(normalizedQuery)) {
          matchedSubjects.add(sub.subject_id);
          hasChildMatch = true;
        }
      }
      if (branchHay.includes(normalizedQuery) || hasChildMatch) {
        matchedBranches.add(branch.branch_id);
      }
    }

    return {
      matchedBranches,
      matchedSubjects,
      totalMatchedSubjects: matchedSubjects.size,
    };
  }, [branches, normalizedQuery]);

  // Ramos efetivamente expandidos: sob demanda do usuário + ramos correspondentes durante busca
  const effectiveExpandedSet = useMemo(() => {
    const set = new Set(expandedBranches);
    if (normalizedQuery) {
      for (const bId of searchMatches.matchedBranches) {
        set.add(bId);
      }
    }
    return set;
  }, [expandedBranches, normalizedQuery, searchMatches.matchedBranches]);

  const toggleBranch = useCallback((branchId: string) => {
    setExpandedBranches((prev) =>
      prev.includes(branchId)
        ? prev.filter((id) => id !== branchId)
        : [...prev, branchId]
    );
    setSelectedBranchId(branchId);
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedBranches([]);
    setSelectedSubjectId(null);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 100) / 100));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(0.65, Math.round((z - 0.1) * 100) / 100));
  }, []);

  const handleCenterView = useCallback(() => {
    setZoom(1);
    const el = canvasScrollRef.current;
    if (el) {
      el.scrollTo({
        top: Math.max(0, (el.scrollHeight - el.clientHeight) / 2),
        left: 0,
        behavior: "smooth",
      });
    }
  }, []);

  // Conexões cruzadas para o assunto selecionado (assuntos de outros ramos que compartilham palavras-chave ou obras)
  const selectedSubjectPreview = selectedSubjectId
    ? subjectPreviews[selectedSubjectId] ?? null
    : null;

  const crossConnections = useMemo(() => {
    if (!selectedSubjectPreview) return [];
    const targetKeywords = new Set(
      selectedSubjectPreview.keywords.map((k) => normalizeText(k))
    );
    const targetDocs = new Set(
      selectedSubjectPreview.top_sources.map((s) => s.doc_id)
    );

    const scored: Array<{
      preview: KnowledgeSubjectPreview;
      score: number;
      reason: string;
    }> = [];

    for (const candidate of Object.values(subjectPreviews)) {
      if (candidate.subject_id === selectedSubjectPreview.subject_id) continue;
      let sharedKw = 0;
      for (const kw of candidate.keywords) {
        if (targetKeywords.has(normalizeText(kw))) sharedKw++;
      }
      let sharedDocs = 0;
      for (const src of candidate.top_sources) {
        if (targetDocs.has(src.doc_id)) sharedDocs++;
      }
      const crossBranchBonus =
        candidate.branch_id !== selectedSubjectPreview.branch_id ? 1 : 0;
      const total = sharedKw * 3 + sharedDocs * 2 + (sharedKw + sharedDocs > 0 ? crossBranchBonus : 0);
      if (total > 0) {
        scored.push({
          preview: candidate,
          score: total,
          reason:
            sharedKw > 0 && sharedDocs > 0
              ? "Conceitos e fontes em comum"
              : sharedKw > 0
                ? "Afinidade temática"
                : "Fontes documentais compartilhadas",
        });
      }
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, 4);
  }, [selectedSubjectPreview, subjectPreviews]);

  // Geometria dinâmica da Árvore Visual (sem sobreposições, renderiza filhos só quando expandidos)
  const treeLayout = useMemo(() => {
    const ROOT_X = 32;
    const ROOT_W = 240;
    const BRANCH_X = 340;
    const BRANCH_W = 290;
    const SUBJECT_X = 710;
    const SUBJECT_W = 310;
    const SUBJECT_ROW_H = 66;
    const BRANCH_COLLAPSED_H = 92;
    const BLOCK_GAP = 18;
    const TOP_PAD = 36;

    let cursorY = TOP_PAD;
    const branchLayouts: TreeBranchLayout[] = [];

    for (const branch of branches) {
      const isExpanded = effectiveExpandedSet.has(branch.branch_id);
      const isMatched =
        !normalizedQuery || searchMatches.matchedBranches.has(branch.branch_id);

      const subjectsToShow = isExpanded
        ? normalizedQuery
          ? branch.subjects.filter(
              (s) =>
                searchMatches.matchedSubjects.has(s.subject_id) ||
                normalizeText(branch.name).includes(normalizedQuery)
            )
          : branch.subjects
        : [];

      const blockHeight = Math.max(
        BRANCH_COLLAPSED_H,
        subjectsToShow.length * SUBJECT_ROW_H
      );
      const branchCenterY = cursorY + blockHeight / 2;

      const visibleSubjects = subjectsToShow.map((sub, idx) => {
        const subStartY =
          cursorY +
          (blockHeight - subjectsToShow.length * SUBJECT_ROW_H) / 2 +
          idx * SUBJECT_ROW_H +
          SUBJECT_ROW_H / 2;
        return {
          ...sub,
          x: SUBJECT_X,
          y: subStartY,
          isMatched:
            !normalizedQuery || searchMatches.matchedSubjects.has(sub.subject_id),
        };
      });

      branchLayouts.push({
        branch,
        x: BRANCH_X,
        y: branchCenterY,
        isExpanded,
        isMatched,
        visibleSubjects,
      });

      cursorY += blockHeight + BLOCK_GAP;
    }

    const totalHeight = Math.max(640, cursorY + TOP_PAD);
    const hasAnyExpanded = branchLayouts.some(
      (b) => b.visibleSubjects.length > 0
    );
    const totalWidth = hasAnyExpanded ? SUBJECT_X + SUBJECT_W + 48 : BRANCH_X + BRANCH_W + 72;
    const rootY = totalHeight / 2;

    return {
      ROOT_X,
      ROOT_W,
      BRANCH_X,
      BRANCH_W,
      SUBJECT_X,
      SUBJECT_W,
      rootY,
      totalWidth,
      totalHeight,
      branchLayouts,
    };
  }, [branches, effectiveExpandedSet, normalizedQuery, searchMatches]);

  const activeHighlightBranchId =
    hoveredBranchId ??
    (hoveredSubjectId ? subjectPreviews[hoveredSubjectId]?.branch_id : null) ??
    (selectedSubjectPreview ? selectedSubjectPreview.branch_id : null) ??
    selectedBranchId;

  const selectedBranchObj = selectedBranchId
    ? branches.find((b) => b.branch_id === selectedBranchId) ?? null
    : null;

  const completedSubjectsCount = useMemo(() => {
    let count = 0;
    for (const b of branches) {
      for (const s of b.subjects) {
        if (isCompleted(`subject:${s.subject_id}`)) count++;
      }
    }
    return count;
  }, [branches, isCompleted]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho Editorial */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
                <Network className="h-3.5 w-3.5" />
                Cartografia da Fé Católica
              </span>
              <span style={{ color: "var(--color-text-muted)" }}>
                {stats.totalBranches} ramos · {stats.totalSubjects} assuntos verificados
              </span>
              {completedSubjectsCount > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium"
                  style={{
                    borderColor: "var(--color-liturgical-border)",
                    color: "var(--color-liturgical)",
                  }}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {completedSubjectsCount}/{stats.totalSubjects} estudados
                </span>
              )}
            </div>

            <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Árvore do Conhecimento Católico
            </h1>
            <p
              className="font-reading mt-2 max-w-2xl text-sm sm:text-base"
              style={{ color: "var(--color-text-muted)" }}
            >
              Navegue pelos grandes ramos da Doutrina, História da Igreja,
              Espiritualidade, Apologética, Liturgia, Moral, Patrística e
              Filosofia. Expanda cada ramo sob demanda para descobrir fontes
              documentais verificadas, catecismos e santos vinculados.
            </p>
          </div>

          {/* Atalho direto à Central de Catecismos */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/catecismos"
              className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              <BookOpen className="h-4 w-4" />
              Central de Catecismos ({stats.totalCatechisms})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Barra de Busca e Alternador de Visualização */}
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--color-text-muted)" }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar conceitos, dogmas, sacramentos ou palavras-chave..."
              aria-label="Buscar conceitos na Árvore do Conhecimento"
              className="w-full rounded-xl border py-2.5 pr-9 pl-10 text-sm"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 hover:opacity-80"
                style={{ color: "var(--color-text-muted)" }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Modo de visualização da Árvore do Conhecimento"
            className="inline-flex rounded-xl border p-1"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor: "var(--color-border)",
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "tree"}
              onClick={() => setViewMode("tree")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm"
              )}
              style={
                viewMode === "tree"
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : { color: "var(--color-text-muted)" }
              }
            >
              <GitBranch className="h-4 w-4" />
              Árvore Visual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm"
              )}
              style={
                viewMode === "list"
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : { color: "var(--color-text-muted)" }
              }
            >
              <ListTree className="h-4 w-4" />
              Lista Hierárquica
            </button>
          </div>
        </div>

        {normalizedQuery && (
          <p
            className="mt-3 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            Encontrados{" "}
            <strong style={{ color: "var(--color-text)" }}>
              {searchMatches.totalMatchedSubjects}
            </strong>{" "}
            assuntos em{" "}
            <strong style={{ color: "var(--color-text)" }}>
              {searchMatches.matchedBranches.size}
            </strong>{" "}
            ramos para &ldquo;{searchQuery}&rdquo;.
          </p>
        )}
      </section>

      {/* ====================================================================
          VISUALIZAÇÃO 1: ÁRVORE VISUAL INTERATIVA (EXPANSÍVEL SOB DEMANDA)
         ==================================================================== */}
      {viewMode === "tree" && (
        <div className="grid gap-6 xl:grid-cols-12">
          <section
            aria-label="Canvas interativo da Árvore do Conhecimento"
            className="veritas-surface flex flex-col overflow-hidden rounded-2xl xl:col-span-8"
          >
            {/* Barra de controles de Zoom e Centralização */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
              }}
            >
              <div className="flex items-center gap-2 text-xs">
                <Compass
                  className="h-4 w-4"
                  style={{ color: "var(--color-liturgical)" }}
                />
                <span style={{ color: "var(--color-text-muted)" }}>
                  Clique em um ramo para expandir ou recolher seus assuntos (
                  {effectiveExpandedSet.size}/{branches.length} expandidos)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {expandedBranches.length > 0 && (
                  <button
                    type="button"
                    onClick={collapseAll}
                    className="veritas-btn-secondary rounded-lg px-2.5 py-1.5 text-xs font-medium"
                  >
                    Recolher todos
                  </button>
                )}
                <div
                  className="inline-flex items-center rounded-lg border"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-surface)",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    aria-label="Diminuir zoom"
                    className="p-1.5 hover:opacity-80"
                    title="Diminuir zoom"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[46px] text-center text-xs font-medium tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    aria-label="Aumentar zoom"
                    className="p-1.5 hover:opacity-80"
                    title="Aumentar zoom"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCenterView}
                  className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                >
                  <Focus className="h-3.5 w-3.5" />
                  Centralizar
                </button>
              </div>
            </div>

            {/* Área interativa com zoom e conectores SVG */}
            <div
              ref={canvasScrollRef}
              className="relative max-h-[680px] min-h-[540px] overflow-auto p-4"
              style={{ backgroundColor: "var(--color-background)" }}
            >
              <div
                style={{
                  width: `${treeLayout.totalWidth * zoom}px`,
                  height: `${treeLayout.totalHeight * zoom}px`,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${treeLayout.totalWidth}px`,
                    height: `${treeLayout.totalHeight}px`,
                    transform: `scale(${zoom})`,
                    transformOrigin: "top left",
                    position: "relative",
                  }}
                >
                  {/* Conectores Curvos SVG */}
                  <svg
                    width={treeLayout.totalWidth}
                    height={treeLayout.totalHeight}
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                  >
                    {treeLayout.branchLayouts.map((bl) => {
                      const x1 = treeLayout.ROOT_X + treeLayout.ROOT_W;
                      const y1 = treeLayout.rootY;
                      const x2 = bl.x;
                      const y2 = bl.y;
                      const midX = (x1 + x2) / 2;
                      const isBranchActive =
                        activeHighlightBranchId === bl.branch.branch_id ||
                        bl.isExpanded;

                      return (
                        <g key={bl.branch.branch_id}>
                          <path
                            d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                            fill="none"
                            stroke={
                              isBranchActive
                                ? "var(--color-liturgical)"
                                : "var(--color-border)"
                            }
                            strokeWidth={isBranchActive ? 2.5 : 1.5}
                            opacity={bl.isMatched ? 1 : 0.25}
                          />

                          {/* Conectores Ramo -> Assuntos expandidos */}
                          {bl.visibleSubjects.map((sub) => {
                            const sx1 = bl.x + treeLayout.BRANCH_W;
                            const sy1 = bl.y;
                            const sx2 = sub.x;
                            const sy2 = sub.y;
                            const sMidX = (sx1 + sx2) / 2;
                            const isSubActive =
                              selectedSubjectId === sub.subject_id ||
                              hoveredSubjectId === sub.subject_id;

                            return (
                              <path
                                key={sub.subject_id}
                                d={`M ${sx1} ${sy1} C ${sMidX} ${sy1}, ${sMidX} ${sy2}, ${sx2} ${sy2}`}
                                fill="none"
                                stroke={
                                  isSubActive
                                    ? "var(--color-liturgical)"
                                    : "var(--color-accent-decor)"
                                }
                                strokeWidth={isSubActive ? 2.5 : 1.4}
                                strokeDasharray={isSubActive ? undefined : "4 3"}
                                opacity={sub.isMatched ? 0.95 : 0.3}
                              />
                            );
                          })}
                        </g>
                      );
                    })}
                  </svg>

                  {/* Nó Raiz Central */}
                  <div
                    className="veritas-surface absolute flex flex-col justify-center rounded-2xl p-4 shadow-sm"
                    style={{
                      left: `${treeLayout.ROOT_X}px`,
                      top: `${treeLayout.rootY - 64}px`,
                      width: `${treeLayout.ROOT_W}px`,
                      minHeight: "128px",
                      borderColor: "var(--color-liturgical)",
                      borderWidth: "2px",
                    }}
                  >
                    <span className="font-ceremonial text-[11px] font-semibold tracking-wider uppercase" style={{ color: "var(--color-liturgical)" }}>
                      Depositum Fidei
                    </span>
                    <h2 className="font-editorial mt-1 text-xl font-semibold leading-tight">
                      Fé e Tradição Católica
                    </h2>
                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {stats.totalBranches} ramos · {stats.totalSubjects} assuntos ·
                      fontes verificadas
                    </p>
                  </div>

                  {/* Nós dos 8 Ramos */}
                  {treeLayout.branchLayouts.map((bl) => {
                    const isDoctrine = bl.branch.slug === "doutrina";
                    const isActive =
                      activeHighlightBranchId === bl.branch.branch_id;
                    const completedInBranch = bl.branch.subjects.filter((s) =>
                      isCompleted(`subject:${s.subject_id}`)
                    ).length;

                    return (
                      <React.Fragment key={bl.branch.branch_id}>
                        <div
                          onMouseEnter={() =>
                            setHoveredBranchId(bl.branch.branch_id)
                          }
                          onMouseLeave={() => setHoveredBranchId(null)}
                          className="veritas-surface absolute rounded-xl p-3 transition-shadow"
                          style={{
                            left: `${bl.x}px`,
                            top: `${bl.y - 40}px`,
                            width: `${treeLayout.BRANCH_W}px`,
                            minHeight: "80px",
                            opacity: bl.isMatched ? 1 : 0.35,
                            borderColor:
                              isActive || bl.isExpanded
                                ? "var(--color-liturgical)"
                                : "var(--color-border)",
                            boxShadow:
                              isActive || bl.isExpanded
                                ? "0 0 0 1px var(--color-liturgical-border)"
                                : undefined,
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => toggleBranch(bl.branch.branch_id)}
                              aria-expanded={bl.isExpanded}
                              className="flex flex-1 items-start gap-2 text-left"
                            >
                              <span
                                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                                style={{
                                  backgroundColor: bl.isExpanded
                                    ? "var(--color-liturgical)"
                                    : "var(--color-liturgical-soft)",
                                  color: bl.isExpanded
                                    ? "var(--color-liturgical-on)"
                                    : "var(--color-liturgical)",
                                }}
                              >
                                {bl.isExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5" />
                                )}
                              </span>
                              <div>
                                <p className="font-editorial text-sm font-semibold leading-snug">
                                  {bl.branch.name}
                                </p>
                                <p
                                  className="mt-0.5 text-[11px]"
                                  style={{ color: "var(--color-text-muted)" }}
                                >
                                  {bl.branch.subjects.length} assuntos
                                  {completedInBranch > 0
                                    ? ` · ${completedInBranch} lidos`
                                    : ""}
                                </p>
                              </div>
                            </button>
                          </div>

                          {isDoctrine && (
                            <div className="mt-2 border-t pt-2" style={{ borderColor: "var(--color-border)" }}>
                              <Link
                                href="/catecismos"
                                className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
                                style={{ color: "var(--color-liturgical)" }}
                              >
                                <BookOpen className="h-3 w-3" />
                                Ir à Central de Catecismos
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          )}
                        </div>

                        {/* Nós dos Assuntos (somente quando o ramo está expandido) */}
                        {bl.visibleSubjects.map((sub) => {
                          const isSelected = selectedSubjectId === sub.subject_id;
                          const done = isCompleted(`subject:${sub.subject_id}`);

                          return (
                            <button
                              key={sub.subject_id}
                              type="button"
                              onClick={() => {
                                setSelectedSubjectId(sub.subject_id);
                                setSelectedBranchId(bl.branch.branch_id);
                              }}
                              onMouseEnter={() =>
                                setHoveredSubjectId(sub.subject_id)
                              }
                              onMouseLeave={() => setHoveredSubjectId(null)}
                              className="veritas-surface absolute flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-colors"
                              style={{
                                left: `${sub.x}px`,
                                top: `${sub.y - 26}px`,
                                width: `${treeLayout.SUBJECT_W}px`,
                                minHeight: "52px",
                                borderColor: isSelected
                                  ? "var(--color-liturgical)"
                                  : "var(--color-border)",
                                backgroundColor: isSelected
                                  ? "var(--color-liturgical-soft)"
                                  : "var(--color-surface)",
                                opacity: sub.isMatched ? 1 : 0.4,
                              }}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold sm:text-[13px]">
                                  {sub.name}
                                </p>
                                <p
                                  className="mt-0.5 truncate text-[11px]"
                                  style={{ color: "var(--color-text-muted)" }}
                                >
                                  {sub.matched_documents_count} obras ·{" "}
                                  {sub.keywords.slice(0, 2).join(", ")}
                                </p>
                              </div>
                              {done ? (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: "var(--color-liturgical)" }}
                                />
                              ) : (
                                <ChevronRight
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: "var(--color-text-muted)" }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Painel Lateral de Inspeção e Conexões */}
          <aside
            aria-label="Detalhes do ramo ou assunto selecionado"
            className="veritas-surface flex flex-col justify-between rounded-2xl p-5 xl:col-span-4"
          >
            {selectedSubjectPreview ? (
              <div className="space-y-4">
                <div>
                  <span className="veritas-liturgical-badge inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                    {selectedSubjectPreview.branch_name}
                  </span>
                  <h2 className="font-editorial mt-2 text-2xl font-semibold leading-snug">
                    {selectedSubjectPreview.name}
                  </h2>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Cobertura documental:{" "}
                    <strong className="capitalize" style={{ color: "var(--color-text)" }}>
                      {selectedSubjectPreview.coverage_assessment}
                    </strong>{" "}
                    · {selectedSubjectPreview.documents_count} obras indexadas
                  </p>
                </div>

                {/* Palavras-chave */}
                <div className="flex flex-wrap gap-1.5">
                  {selectedSubjectPreview.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border px-2 py-0.5 text-[11px]"
                      style={{
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {kw}
                    </span>
                  ))}
                </div>

                {/* Distribuição de autoridade A/B/C */}
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
                    Distribuição de Autoridade
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                    {(["A", "B", "C"] as const).map((tier) => (
                      <div
                        key={tier}
                        className="rounded-lg border px-2 py-1.5"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-surface)",
                        }}
                      >
                        <div className="text-xs font-semibold">Cat. {tier}</div>
                        <div
                          className="text-sm font-bold tabular-nums"
                          style={{ color: "var(--color-liturgical)" }}
                        >
                          {selectedSubjectPreview.authority_distribution[tier] ?? 0}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Principais obras verificadas */}
                {selectedSubjectPreview.top_sources.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
                      Principais fontes verificadas
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      {selectedSubjectPreview.top_sources.map((src) => (
                        <li key={src.doc_id} className="text-xs">
                          <Link
                            href={`/biblioteca/${src.doc_id}`}
                            className="flex items-start justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors hover:opacity-90"
                            style={{
                              borderColor: "var(--color-border)",
                              backgroundColor: "var(--color-background)",
                            }}
                          >
                            <span className="font-medium leading-snug">
                              {src.title}
                            </span>
                            <span
                              className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: "var(--color-liturgical-soft)",
                                color: "var(--color-liturgical)",
                              }}
                            >
                              Cat. {src.authority_tier}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Santos vinculados */}
                {selectedSubjectPreview.related_saints.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
                      <Crown className="h-3.5 w-3.5" />
                      Santos relacionados
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedSubjectPreview.related_saints.map((saint) => (
                        <Link
                          key={saint.saint_id}
                          href={`/santos/${saint.saint_id}`}
                          className="rounded-lg border px-2.5 py-1 text-xs font-medium hover:underline"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-liturgical)",
                          }}
                        >
                          {saint.primary_name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conexões transversais na árvore */}
                {crossConnections.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
                      <Sparkles className="h-3.5 w-3.5" />
                      Conexões na Árvore
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      {crossConnections.map((conn) => (
                        <li key={conn.preview.subject_id}>
                          <button
                            type="button"
                            onClick={() => {
                              if (!expandedBranches.includes(conn.preview.branch_id)) {
                                setExpandedBranches((prev) => [
                                  ...prev,
                                  conn.preview.branch_id,
                                ]);
                              }
                              setSelectedBranchId(conn.preview.branch_id);
                              setSelectedSubjectId(conn.preview.subject_id);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors hover:opacity-85"
                            style={{
                              borderColor: "var(--color-border)",
                              backgroundColor: "var(--color-background)",
                            }}
                          >
                            <span className="truncate font-medium">
                              {conn.preview.name}
                            </span>
                            <span
                              className="shrink-0 text-[10px]"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {conn.reason}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2">
                  <Link
                    href={`/conhecimento/${selectedSubjectPreview.subject_id}`}
                    className="veritas-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
                  >
                    Abrir página completa do assunto
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : selectedBranchObj ? (
              <div className="space-y-4">
                <div>
                  <span className="veritas-liturgical-badge inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                    {selectedBranchObj.branch_id}
                  </span>
                  <h2 className="font-editorial mt-2 text-2xl font-semibold">
                    {selectedBranchObj.name}
                  </h2>
                  <p
                    className="font-reading mt-2 text-sm"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {BRANCH_DESCRIPTIONS[selectedBranchObj.branch_id] ??
                      "Ramo temático da Árvore do Conhecimento Católico."}
                  </p>
                </div>

                <div
                  className="rounded-xl border p-3.5 text-xs"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <p className="font-medium">
                    {selectedBranchObj.subjects.length} assuntos neste ramo
                  </p>
                  <p
                    className="mt-1"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Selecione qualquer assunto expandido à direita na árvore para
                    inspecionar fontes, autoridade e conexões, ou clique abaixo:
                  </p>
                </div>

                {selectedBranchObj.slug === "doutrina" && (
                  <div
                    className="rounded-xl border p-4"
                    style={{
                      borderColor: "var(--color-liturgical-border)",
                      backgroundColor: "var(--color-liturgical-soft)",
                    }}
                  >
                    <p
                      className="text-xs font-semibold uppercase tracking-wide"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Acesso Direto · Doutrina
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      Central de Catecismos, Comparação e Plano em 365 Dias
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href="/catecismos"
                        className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                      >
                        Abrir Catecismos
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href="/catecismos/comparar"
                        className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                      >
                        Comparar 5 Catecismos
                      </Link>
                    </div>
                  </div>
                )}

                <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                  {selectedBranchObj.subjects.map((sub) => (
                    <li key={sub.subject_id}>
                      <Link
                        href={`/conhecimento/${sub.subject_id}`}
                        className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:opacity-85"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-background)",
                        }}
                      >
                        <span className="truncate">{sub.name}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--color-liturgical)" }}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                    <Layers className="h-3 w-3" />
                    Exploração Progressiva
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold">
                    Selecione um ramo para começar
                  </h2>
                  <p
                    className="font-reading text-sm"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Para preservar a clareza de estudo, os {stats.totalSubjects}{" "}
                    assuntos são revelados sob demanda conforme você expande cada
                    ramo.
                  </p>
                  <ul
                    className="space-y-2 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <li className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--color-liturgical)" }}
                      />
                      Clique em qualquer ramo para abrir seus assuntos.
                    </li>
                    <li className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--color-liturgical)" }}
                      />
                      Use os controles de zoom (+ / -) e Centralizar.
                    </li>
                    <li className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--color-liturgical)" }}
                      />
                      Clique em um assunto para ver fontes, santos e conexões.
                    </li>
                  </ul>
                </div>

                <div
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: "var(--color-liturgical-border)",
                    backgroundColor: "var(--color-liturgical-soft)",
                  }}
                >
                  <p
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    Ramo Doutrina · Destaque
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    Estude os grandes Catecismos da Igreja Católica
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href="/catecismos"
                      className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      Central de Catecismos
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/catecismos/365-dias"
                      className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      Catecismo em 365 Dias
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ====================================================================
          VISUALIZAÇÃO 2: LISTA HIERÁRQUICA DE NAVEGAÇÃO (PADRÃO MOBILE & TECLADO)
         ==================================================================== */}
      {viewMode === "list" && (
        <section
          aria-label="Lista hierárquica de ramos e assuntos"
          className="space-y-4"
        >
          {branches.map((branch) => {
            const isMatchedBranch =
              !normalizedQuery ||
              searchMatches.matchedBranches.has(branch.branch_id);
            if (!isMatchedBranch) return null;

            const isExpanded = effectiveExpandedSet.has(branch.branch_id);
            const isDoctrine = branch.slug === "doutrina";
            const visibleSubjects = normalizedQuery
              ? branch.subjects.filter(
                  (s) =>
                    searchMatches.matchedSubjects.has(s.subject_id) ||
                    normalizeText(branch.name).includes(normalizedQuery)
                )
              : branch.subjects;
            const completedCount = branch.subjects.filter((s) =>
              isCompleted(`subject:${s.subject_id}`)
            ).length;

            const panelId = `branch-panel-${branch.branch_id}`;

            return (
              <article
                key={branch.branch_id}
                className="veritas-surface overflow-hidden rounded-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => toggleBranch(branch.branch_id)}
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: isExpanded
                          ? "var(--color-liturgical)"
                          : "var(--color-liturgical-soft)",
                        color: isExpanded
                          ? "var(--color-liturgical-on)"
                          : "var(--color-liturgical)",
                      }}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-editorial text-xl font-semibold">
                          {branch.name}
                        </h2>
                        <span
                          className="rounded-full border px-2 py-0.5 text-[11px]"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          {branch.subjects.length} assuntos
                        </span>
                        {completedCount > 0 && (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-medium"
                            style={{ color: "var(--color-liturgical)" }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {completedCount} concluídos
                          </span>
                        )}
                      </div>
                      <p
                        className="mt-1 text-xs sm:text-sm"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {BRANCH_DESCRIPTIONS[branch.branch_id]}
                      </p>
                    </div>
                  </button>

                  {isDoctrine && (
                    <Link
                      href="/catecismos"
                      className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                    >
                      <BookOpen
                        className="h-3.5 w-3.5"
                        style={{ color: "var(--color-liturgical)" }}
                      />
                      Central de Catecismos
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                {isExpanded && (
                  <div
                    id={panelId}
                    className="border-t p-4 sm:p-5"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                      {visibleSubjects.map((sub) => {
                        const preview = subjectPreviews[sub.subject_id];
                        const done = isCompleted(`subject:${sub.subject_id}`);

                        return (
                          <li key={sub.subject_id}>
                            <Link
                              href={`/conhecimento/${sub.subject_id}`}
                              className="veritas-surface flex h-full flex-col justify-between rounded-xl p-4 transition-colors hover:border-[var(--color-liturgical)]"
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="font-editorial text-lg font-semibold leading-snug">
                                    {sub.name}
                                  </h3>
                                  {done && (
                                    <CheckCircle2
                                      className="mt-0.5 h-4 w-4 shrink-0"
                                      style={{
                                        color: "var(--color-liturgical)",
                                      }}
                                    />
                                  )}
                                </div>

                                <div className="mt-2 flex flex-wrap gap-1">
                                  {sub.keywords.slice(0, 4).map((kw) => (
                                    <span
                                      key={kw}
                                      className="rounded border px-1.5 py-0.5 text-[11px]"
                                      style={{
                                        borderColor: "var(--color-border)",
                                        color: "var(--color-text-muted)",
                                      }}
                                    >
                                      {kw}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div
                                className="mt-4 flex items-center justify-between border-t pt-2.5 text-xs"
                                style={{
                                  borderColor: "var(--color-border)",
                                  color: "var(--color-text-muted)",
                                }}
                              >
                                <span>
                                  {sub.matched_documents_count} obras
                                  {preview?.authority_distribution?.A
                                    ? ` · ${preview.authority_distribution.A} Cat. A`
                                    : ""}
                                </span>
                                <span
                                  className="inline-flex items-center gap-1 font-medium"
                                  style={{ color: "var(--color-liturgical)" }}
                                >
                                  Explorar
                                  <ArrowRight className="h-3 w-3" />
                                </span>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}

          {normalizedQuery && searchMatches.matchedBranches.size === 0 && (
            <div className="veritas-surface rounded-2xl p-8 text-center">
              <p className="font-editorial text-xl font-semibold">
                Nenhum conceito encontrado para &ldquo;{searchQuery}&rdquo;
              </p>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Tente termos como &ldquo;Eucaristia&rdquo;, &ldquo;Trindade&rdquo;,
                &ldquo;Concílio&rdquo;, &ldquo;Rosário&rdquo; ou &ldquo;Tomismo&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="veritas-btn-secondary mt-4 rounded-xl px-4 py-2 text-xs font-medium"
              >
                Limpar busca
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
