"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  GitCompare,
  Layers,
  List,
  Scale,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type {
  CatechismCatalogItem,
  CatechismChapter,
} from "@/types/veritas";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";
import { normalizeText } from "@/lib/utils";

const PAGE_SIZE = 25;

const COPYRIGHT_EXPLANATION: Record<string, string> = {
  magisterio_traducao_verificar_origem:
    "Texto do Magistério cuja tradução em português possui direitos editoriais a respeitar. O Veritas exibe a síntese original, a estrutura verificada de capítulos e a paginação para consulta local ou no portal oficial da Santa Sé.",
  magisterio_lev_verificar_reproducao:
    "Publicação sob direitos da Libreria Editrice Vaticana (LEV) ou editora licenciada. Não reproduzimos o texto integral publicamente; utilize os links oficiais em vatican.va ou a ficha na Biblioteca.",
  protegido_direitos_autorais:
    "Obra protegida por direitos autorais. O Veritas oferece metadados, síntese, estrutura de estudo e referências verificadas sem reprodução integral pública.",
  obra_original_antiga_traducao_protegida:
    "Obra patrística antiga em tradução moderna protegida (Coleção Patrística). Respeitamos integralmente os direitos da tradução editorial.",
  direitos_nao_verificados_restrito_local:
    "Situação de direitos autorais sob trava conservadora. Mantemos apenas indexação estrutural e consulta rastreável na Biblioteca.",
};

function cleanChapterTitle(title: string): string {
  return title.replace(/[\t\r\n]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

export function CatechismDetailClient({
  catechism,
  chapters,
  plans,
  comparisons,
  docKeywords,
  officialLink,
}: {
  catechism: CatechismCatalogItem;
  chapters: CatechismChapter[];
  plans: Array<{
    plan_id: string;
    title: string;
    total_days: number;
    total_source_pages: number;
    note: string;
  }>;
  comparisons: Array<{
    comparison_id: string;
    topic: string;
  }>;
  docKeywords: string[];
  officialLink: {
    label: string;
    url: string;
  };
}) {
  const [mode, setMode] = useState<"resumido" | "integral">("resumido");
  const [chapterQuery, setChapterQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<number | "all">("all");
  const [page, setPage] = useState(1);

  const availableLevels = useMemo(() => {
    const set = new Set(chapters.map((c) => c.level));
    return Array.from(set).sort((a, b) => a - b);
  }, [chapters]);

  // Principais seções de nível 1 (ou nível mais alto disponível) para o Modo Resumido
  const topSections = useMemo(() => {
    if (chapters.length === 0) return [];
    const minLevel = availableLevels[0] ?? 1;
    return chapters.filter((c) => c.level === minLevel).slice(0, 12);
  }, [chapters, availableLevels]);

  const filteredChapters = useMemo(() => {
    const q = normalizeText(chapterQuery);
    return chapters.filter((ch) => {
      if (levelFilter !== "all" && ch.level !== levelFilter) return false;
      if (q) {
        const hay = normalizeText(
          `${cleanChapterTitle(ch.title)} pagina ${ch.digital_page} ${ch.printed_page ?? ""}`
        );
        return hay.includes(q);
      }
      return true;
    });
  }, [chapters, chapterQuery, levelFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredChapters.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedChapters = filteredChapters.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const isTierD = catechism.authority_tier === "D";

  const references: ReferenceItemProps[] = [
    {
      docId: catechism.doc_id,
      title: catechism.title,
      author: catechism.author,
      edition:
        catechism.publisher !== "Desconhecido"
          ? `${catechism.publisher} (${catechism.publication_date})`
          : catechism.publication_date,
      authorityTier: catechism.authority_tier,
      classification:
        catechism.authority_tier === "A"
          ? "Documento oficial"
          : catechism.authority_tier === "B"
            ? "Estudo teológico"
            : "Contextualização histórica",
      url: officialLink.url,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Navegação superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/catecismos"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: "var(--color-liturgical)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar à Central de Catecismos
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <FavoriteButton
            entityType="catechism"
            entityCode={catechism.catechism_id}
            title={catechism.title}
            href={`/catecismos/${catechism.catechism_id}`}
            subtitle={catechism.author}
          />
          <CompletionToggleButton
            completionKey={`catechism:${catechism.catechism_id}`}
            labelPending="Marcar como consultado"
            labelDone="Consultado"
          />
        </div>
      </div>

      {/* Cabeçalho da Obra */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="veritas-liturgical-badge rounded-full px-3 py-1 font-medium">
            Categoria {catechism.authority_tier}
          </span>
          <span
            className="font-mono"
            style={{ color: "var(--color-text-muted)" }}
          >
            {catechism.catechism_id} · {catechism.doc_id}
          </span>
          <span style={{ color: "var(--color-text-muted)" }}>
            · {catechism.page_count} páginas
          </span>
          {chapters.length > 0 && (
            <span style={{ color: "var(--color-text-muted)" }}>
              · {chapters.length} capítulos indexados
            </span>
          )}
        </div>

        <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {catechism.title}
        </h1>
        <p
          className="mt-1.5 text-sm font-medium"
          style={{ color: "var(--color-text-muted)" }}
        >
          {catechism.author}
        </p>

        {isTierD && (
          <div
            className="mt-4 flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface-elevated)",
            }}
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">
                Aviso Editorial — Obra de Categoria D
              </p>
              <p className="mt-1" style={{ color: "var(--color-text-muted)" }}>
                {catechism.nature_and_purpose}
              </p>
            </div>
          </div>
        )}

        {/* Alternador entre Modo Resumido e Modo Integral / Estrutura de Capítulos */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5" style={{ borderColor: "var(--color-border)" }}>
          <div
            role="tablist"
            aria-label="Modo de leitura do catecismo"
            className="inline-flex rounded-xl border p-1"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor: "var(--color-border)",
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "resumido"}
              onClick={() => setMode("resumido")}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm"
              style={
                mode === "resumido"
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : { color: "var(--color-text-muted)" }
              }
            >
              <BookOpen className="h-4 w-4" />
              Modo Resumido
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "integral"}
              onClick={() => setMode("integral")}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm"
              style={
                mode === "integral"
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : { color: "var(--color-text-muted)" }
              }
            >
              <List className="h-4 w-4" />
              Estrutura de Capítulos ({chapters.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/biblioteca/${catechism.doc_id}`}
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              <FileText className="h-3.5 w-3.5" />
              Abrir na Biblioteca ({catechism.doc_id})
            </Link>
            <a
              href={officialLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              vatican.va
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ====================================================================
          MODO 1: MODO RESUMIDO
         ==================================================================== */}
      {mode === "resumido" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Síntese, finalidade e contexto histórico */}
            <section className="veritas-surface rounded-2xl p-6 lg:col-span-7">
              <h2 className="font-editorial text-2xl font-semibold">
                Finalidade, Natureza e Contexto Histórico
              </h2>
              <p className="font-reading mt-3">
                {catechism.nature_and_purpose}
              </p>

              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Autor / Promulgação", value: catechism.author },
                  {
                    label: "Editora",
                    value:
                      catechism.publisher === "Desconhecido"
                        ? "Não informada no PDF"
                        : catechism.publisher,
                  },
                  {
                    label: "Data / Edição",
                    value:
                      catechism.publication_date === "Desconhecido"
                        ? "Histórica (a confirmar)"
                        : catechism.publication_date,
                  },
                  {
                    label: "Extensão",
                    value: `${catechism.page_count} páginas digitais`,
                  },
                  {
                    label: "Idioma",
                    value:
                      catechism.language === "pt"
                        ? "Português"
                        : catechism.language,
                  },
                  {
                    label: "Qualidade de Extração",
                    value:
                      catechism.extracted_text_quality === "alta"
                        ? "Texto digital verificado (alta)"
                        : catechism.extracted_text_quality.replaceAll("_", " "),
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl border p-3"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <dt
                      className="text-[11px] font-medium uppercase tracking-wide"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {row.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>

              {docKeywords.length > 0 && (
                <div className="mt-5">
                  <p
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Temas e descritores catalográficos
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {docKeywords.slice(0, 14).map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md border px-2 py-0.5 text-xs"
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
                </div>
              )}
            </section>

            {/* Acesso aos Planos e Comparações */}
            <aside className="space-y-4 lg:col-span-5">
              {plans.length > 0 && (
                <div
                  className="rounded-2xl border p-5"
                  style={{
                    borderColor: "var(--color-liturgical-border)",
                    backgroundColor: "var(--color-liturgical-soft)",
                  }}
                >
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    <CalendarDays className="h-4 w-4" />
                    Plano de Leitura Disponível
                  </span>
                  {plans.map((p) => (
                    <div key={p.plan_id} className="mt-2">
                      <h3 className="font-editorial text-xl font-semibold">
                        {p.title}
                      </h3>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {p.note}
                      </p>
                      <Link
                        href={`/catecismos/365-dias?plano=${p.plan_id}`}
                        className="veritas-btn-primary mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium"
                      >
                        Iniciar ou continuar plano ({p.total_days} dias)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              {comparisons.length > 0 && (
                <div className="veritas-surface rounded-2xl p-5">
                  <h3 className="font-editorial flex items-center gap-2 text-xl font-semibold">
                    <GitCompare
                      className="h-4 w-4"
                      style={{ color: "var(--color-liturgical)" }}
                    />
                    Tópicos em Comparação ({comparisons.length})
                  </h3>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Compare como esta obra expõe a doutrina em continuidade com
                    os demais catecismos:
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {comparisons.slice(0, 6).map((cmp) => (
                      <li key={cmp.comparison_id}>
                        <Link
                          href={`/catecismos/comparar?topico=${cmp.comparison_id}`}
                          className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:border-[var(--color-liturgical)]"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-background)",
                          }}
                        >
                          <span className="truncate">{cmp.topic}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: "var(--color-liturgical)" }}
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/catecismos/comparar"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium hover:underline"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    Ver todas as comparações
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}

              {/* Seções principais (preview) */}
              {topSections.length > 0 && (
                <div className="veritas-surface rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial flex items-center gap-2 text-xl font-semibold">
                      <Layers
                        className="h-4 w-4"
                        style={{ color: "var(--color-liturgical)" }}
                      />
                      Grandes Seções
                    </h3>
                    <button
                      type="button"
                      onClick={() => setMode("integral")}
                      className="text-xs font-medium hover:underline"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Ver todos ({chapters.length})
                    </button>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {topSections.slice(0, 8).map((sec) => (
                      <li
                        key={sec.chapter_id}
                        className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-background)",
                        }}
                      >
                        <span className="truncate font-medium">
                          {cleanChapterTitle(sec.title)}
                        </span>
                        <span
                          className="shrink-0 tabular-nums"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          p. {sec.digital_page}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODO 2: MODO INTEGRAL / ESTRUTURA DE CAPÍTULOS
         ==================================================================== */}
      {mode === "integral" && (
        <section className="space-y-5">
          {/* Aviso honesto de Direitos Autorais e Fontes Oficiais */}
          <div
            className="rounded-2xl border p-5"
            style={{
              borderColor: "var(--color-liturgical-border)",
              backgroundColor: "var(--color-liturgical-soft)",
            }}
          >
            <div className="flex items-start gap-3">
              <Scale
                className="mt-0.5 h-5 w-5 shrink-0"
                style={{ color: "var(--color-liturgical)" }}
              />
              <div className="space-y-2 text-xs sm:text-sm">
                <p className="font-semibold">
                  Transparência Editorial e Direitos Autorais
                </p>
                <p style={{ color: "var(--color-text-muted)" }}>
                  {COPYRIGHT_EXPLANATION[catechism.copyright_status] ??
                    "Por respeito rigoroso aos direitos autorais e editoriais, o texto integral desta obra não é reproduzido publicamente aqui. Abaixo você encontra a estrutura real verificada de capítulos com paginação digital e impressa para estudo direto."}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={officialLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    {officialLink.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={`/biblioteca/${catechism.doc_id}`}
                    className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Abrir documento na Biblioteca ({catechism.doc_id})
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {chapters.length > 0 ? (
            <div className="veritas-surface rounded-2xl p-5 sm:p-6">
              {/* Filtros da estrutura de capítulos */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-md">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--color-text-muted)" }}
                  />
                  <input
                    type="search"
                    value={chapterQuery}
                    onChange={(e) => {
                      setChapterQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Filtrar capítulos por título ou página..."
                    aria-label="Filtrar capítulos do catecismo"
                    className="w-full rounded-xl border py-2 pr-8 pl-9 text-sm"
                    style={{
                      backgroundColor: "var(--color-background)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                  />
                  {chapterQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setChapterQuery("");
                        setPage(1);
                      }}
                      aria-label="Limpar filtro de capítulos"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {availableLevels.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="text-xs"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Nível:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setLevelFilter("all");
                        setPage(1);
                      }}
                      className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                      style={
                        levelFilter === "all"
                          ? {
                              backgroundColor: "var(--color-liturgical)",
                              borderColor: "var(--color-liturgical)",
                              color: "var(--color-liturgical-on)",
                            }
                          : {
                              borderColor: "var(--color-border)",
                              color: "var(--color-text-muted)",
                            }
                      }
                    >
                      Todos
                    </button>
                    {availableLevels.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          setLevelFilter(lvl);
                          setPage(1);
                        }}
                        className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                        style={
                          levelFilter === lvl
                            ? {
                                backgroundColor: "var(--color-liturgical)",
                                borderColor: "var(--color-liturgical)",
                                color: "var(--color-liturgical-on)",
                              }
                            : {
                                borderColor: "var(--color-border)",
                                color: "var(--color-text-muted)",
                              }
                        }
                      >
                        Nível {lvl}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                <span>
                  Exibindo {paginatedChapters.length} de{" "}
                  {filteredChapters.length} entradas (página {safePage} de{" "}
                  {totalPages})
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Sumário extraído e verificado no PDF
                </span>
              </div>

              {/* Lista paginada dos capítulos */}
              <ul className="mt-4 space-y-2">
                {paginatedChapters.map((ch) => {
                  const indentClass =
                    ch.level <= 1
                      ? "ml-0"
                      : ch.level === 2
                        ? "ml-3 sm:ml-6"
                        : "ml-6 sm:ml-12";
                  return (
                    <li key={ch.chapter_id} className={indentClass}>
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor:
                            ch.level === 1
                              ? "var(--color-surface-elevated)"
                              : "var(--color-background)",
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={
                              ch.level === 1
                                ? "font-editorial text-base font-semibold"
                                : "text-sm font-medium"
                            }
                          >
                            {cleanChapterTitle(ch.title)}
                          </p>
                          <div
                            className="mt-0.5 flex flex-wrap gap-3 text-[11px]"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            <span>Pág. digital: {ch.digital_page}</span>
                            {ch.printed_page && (
                              <span>Pág. impressa: {ch.printed_page}</span>
                            )}
                            <span>Nível {ch.level}</span>
                          </div>
                        </div>

                        <Link
                          href={`/biblioteca/${ch.doc_id}?pagina=${ch.digital_page}`}
                          className="veritas-btn-secondary inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                        >
                          Consultar p. {ch.digital_page}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Paginação */}
              {totalPages > 1 && (
                <div
                  className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Anterior
                  </button>
                  <span
                    className="text-xs font-medium tabular-nums"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Página {safePage} de {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                  >
                    Próxima
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="veritas-surface rounded-2xl p-6 text-center">
              <p className="font-editorial text-xl font-semibold">
                Índice detalhado de capítulos ainda não extraído para esta edição
              </p>
              <p
                className="mx-auto mt-2 max-w-xl text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                {catechism.extraction_status !== "extracted"
                  ? "Este volume possui páginas escaneadas aguardando OCR estruturado. Você pode inspecionar a ficha completa e o acervo local diretamente na Biblioteca."
                  : "Este volume encontra-se catalogado com texto verificado na Biblioteca. Utilize a ficha documental para navegar pelas páginas digitais."}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Link
                  href={`/biblioteca/${catechism.doc_id}`}
                  className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium"
                >
                  Abrir na Biblioteca ({catechism.doc_id})
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Referências Bibliográficas */}
      <BibliographicReferences
        references={references}
        editorialNote="Rastreabilidade catalográfica mantida em conformidade com as diretrizes editoriais e direitos de tradução da Santa Sé e editoras católicas."
      />
    </div>
  );
}
