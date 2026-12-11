"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { AuthorityTier, LibraryDocument } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { cn } from "@/lib/utils";

export interface LibraryCatalogProps {
  items: LibraryDocument[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: {
    categories: string[];
    languages: string[];
    tiers: string[];
  };
  currentFilters: {
    q: string;
    category: string;
    tier: string;
    language: string;
    online: boolean;
    sort: "title" | "author" | "pages_desc" | "tier";
  };
}

interface CoverPalette {
  bg: string;
  spine: string;
  ornament: string;
  label: string;
}

const CATEGORY_COVER_PALETTES: Record<string, CoverPalette> = {
  Doutrina: {
    bg: "#4A2130",
    spine: "#351521",
    ornament: "#D7B878",
    label: "Doutrina",
  },
  "Sagrada Escritura e Patrística": {
    bg: "#5A3825",
    spine: "#3F2517",
    ornament: "#DEC089",
    label: "Escritura & Patrística",
  },
  "Liturgia e Sacramentos": {
    bg: "#214A38",
    spine: "#163527",
    ornament: "#D7B878",
    label: "Liturgia",
  },
  "História da Igreja": {
    bg: "#263B54",
    spine: "#1A293C",
    ornament: "#D6BA82",
    label: "História",
  },
  Espiritualidade: {
    bg: "#432E59",
    spine: "#2F1E40",
    ornament: "#D9C190",
    label: "Espiritualidade",
  },
  Apologética: {
    bg: "#2C354C",
    spine: "#1E2436",
    ornament: "#D8B979",
    label: "Apologética",
  },
  "Filosofia e Cultura Cristã": {
    bg: "#5A4728",
    spine: "#41321B",
    ornament: "#E3C88E",
    label: "Filosofia",
  },
  "Moral, Família e Doutrina Social": {
    bg: "#642B2B",
    spine: "#491D1D",
    ornament: "#DEC089",
    label: "Moral & Social",
  },
};

const DEFAULT_COVER_PALETTE: CoverPalette = {
  bg: "#45332B",
  spine: "#2F221C",
  ornament: "#D7B878",
  label: "Acervo",
};

export function getCategoryPalette(category: string): CoverPalette {
  return CATEGORY_COVER_PALETTES[category] ?? DEFAULT_COVER_PALETTE;
}

const LANGUAGE_LABELS: Record<string, string> = {
  pt: "Português",
  la: "Latim",
  en: "Inglês",
  Desconhecido: "Idioma não identificado",
};

const TIER_SHORT_LABELS: Record<AuthorityTier, string> = {
  A: "Cat. A · Oficial / Normativa",
  B: "Cat. B · Teológica / Histórica",
  C: "Cat. C · Formação / Espiritualidade",
  D: "Cat. D · Revisão Obrigatória",
};

const TIER_BADGE_STYLES: Record<AuthorityTier, React.CSSProperties> = {
  A: {
    backgroundColor: "#24573A",
    color: "#FAF6EE",
    borderColor: "#1B432C",
  },
  B: {
    backgroundColor: "#263B54",
    color: "#FAF6EE",
    borderColor: "#1B2A3D",
  },
  C: {
    backgroundColor: "#6C5442",
    color: "#FAF6EE",
    borderColor: "#513E30",
  },
  D: {
    backgroundColor: "#8A3A1B",
    color: "#FAF6EE",
    borderColor: "#6B2B12",
  },
};

function formatLanguage(lang: string): string {
  return LANGUAGE_LABELS[lang] ?? lang;
}

function buildLibraryHref(params: {
  q?: string;
  category?: string;
  tier?: string;
  language?: string;
  online?: boolean;
  sort?: string;
  page?: number;
}): string {
  const qs = new URLSearchParams();
  if (params.q && params.q.trim()) qs.set("q", params.q.trim());
  if (params.category && params.category !== "all") qs.set("category", params.category);
  if (params.tier && params.tier !== "all") qs.set("tier", params.tier);
  if (params.language && params.language !== "all") qs.set("language", params.language);
  if (params.online) qs.set("online", "1");
  if (params.sort && params.sort !== "title") qs.set("sort", params.sort);
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  const query = qs.toString();
  return query ? `/biblioteca?${query}` : "/biblioteca";
}

function buildPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function LibraryCatalogClient({
  items,
  total,
  page,
  pageSize,
  totalPages,
  facets,
  currentFilters,
}: LibraryCatalogProps) {
  const router = useRouter();
  const { hydrated, readingProgress } = useVeritas();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchInput, setSearchInput] = useState(currentFilters.q);
  const [showFilters, setShowFilters] = useState(
    currentFilters.category !== "all" ||
      currentFilters.tier !== "all" ||
      currentFilters.language !== "all" ||
      currentFilters.sort !== "title"
  );

  useEffect(() => {
    setSearchInput(currentFilters.q);
  }, [currentFilters.q]);

  const recentReads = useMemo(() => {
    if (!hydrated) return [];
    return Object.values(readingProgress)
      .sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))
      .slice(0, 4);
  }, [hydrated, readingProgress]);

  const hasActiveFilters =
    Boolean(currentFilters.q) ||
    currentFilters.category !== "all" ||
    currentFilters.tier !== "all" ||
    currentFilters.language !== "all" ||
    currentFilters.online ||
    currentFilters.sort !== "title";

  const navigateWith = (patch: Partial<LibraryCatalogProps["currentFilters"]> & { page?: number }) => {
    const next = {
      q: patch.q !== undefined ? patch.q : currentFilters.q,
      category: patch.category !== undefined ? patch.category : currentFilters.category,
      tier: patch.tier !== undefined ? patch.tier : currentFilters.tier,
      language: patch.language !== undefined ? patch.language : currentFilters.language,
      online: patch.online ?? currentFilters.online,
      sort: patch.sort !== undefined ? patch.sort : currentFilters.sort,
      page: patch.page ?? 1,
    };
    router.push(buildLibraryHref(next));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWith({ q: searchInput, page: 1 });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    router.push("/biblioteca");
  };

  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  return (
    <div className="space-y-12">
      {/* Abertura Editorial — Biblioteca Histórica */}
      <section className="space-y-8">
        <div
          className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <div className="max-w-2xl">
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              Acervo Rastreado · Categorias A–D
            </p>
            <h1 className="font-editorial mt-2 text-4xl font-normal tracking-tight sm:text-5xl">
              Biblioteca Digital Católica
            </h1>
            <p
              className="font-reading mt-3 text-[15px]"
              style={{ color: "var(--color-text-muted)" }}
            >
              Catálogo bibliográfico de obras do Magistério, Padres da Igreja,
              teologia, história e espiritualidade católica, com classificação
              rigorosa de autoridade e rastreabilidade documental.
            </p>
          </div>

          <div
            className="text-right text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <p className="font-editorial text-2xl font-normal text-[var(--color-text)]">
              {total}{" "}
              <span className="text-base italic opacity-75">
                {total === 1 ? "obra" : "obras"}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] tracking-wide">
              {facets.categories.length} ramos catalográficos
            </p>
          </div>
        </div>

        <figure className="space-y-2.5">
          <div
            className="overflow-hidden rounded-[2px] border"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/library-banner.jpg"
              alt="Biblioteca histórica monástica iluminada por lanterna, com estantes de madeira e volumes encadernados"
              className="sacred-artwork-img aspect-[21/7] w-full object-cover"
            />
          </div>
          <figcaption
            className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <span className="font-editorial text-sm italic">
              Biblioteca Histórica Monástica em Luz de Lanterna
            </span>
            <span className="text-[11px] opacity-80">
              Pintura digital autoral criada para o Projeto Veritas
            </span>
          </figcaption>
        </figure>
      </section>

      {/* Seção discreta: Continuar leitura (somente quando houver livros iniciados) */}
      {recentReads.length > 0 && (
        <section
          aria-label="Continuar leitura"
          className="veritas-surface rounded-2xl p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
              <Clock
                className="h-4 w-4"
                style={{ color: "var(--color-liturgical)" }}
              />
              Continuar leitura
            </h2>
            <Link
              href="/minha-colecao"
              className="text-xs font-medium underline-offset-4 hover:underline"
              style={{ color: "var(--color-liturgical)" }}
            >
              Ver histórico na Minha coleção
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentReads.map((entry) => {
              const pct =
                entry.totalPages && entry.totalPages > 0
                  ? Math.min(
                      100,
                      Math.round((entry.currentPage / entry.totalPages) * 100)
                    )
                  : null;

              return (
                <Link
                  key={entry.docCode}
                  href={`/biblioteca/${entry.docCode}`}
                  className="group rounded-xl border p-3.5 transition-colors hover:border-[var(--color-liturgical)]"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className="font-ceremonial tracking-wider uppercase"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {entry.docCode}
                    </span>
                    {entry.bookmarks.length > 0 && (
                      <span
                        className="inline-flex items-center gap-1"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        <BookMarked className="h-3 w-3" />
                        {entry.bookmarks.length}
                      </span>
                    )}
                  </div>
                  <p className="font-editorial mt-1.5 line-clamp-2 text-base font-semibold leading-snug group-hover:underline">
                    {entry.title}
                  </p>
                  <p
                    className="mt-2 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Página {entry.currentPage}
                    {entry.totalPages ? ` de ${entry.totalPages}` : ""}
                    {pct !== null ? ` · ${pct}%` : ""}
                  </p>
                  {pct !== null && (
                    <div
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--color-border)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: "var(--color-liturgical)",
                        }}
                      />
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Barra de Busca, Filtros Discretos e Alternância Grade / Lista */}
      <section className="veritas-surface space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div
              className="flex flex-1 items-center gap-2 rounded-xl border px-3 py-2"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
              }}
            >
              <Search
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--color-text-muted)" }}
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Buscar por título, autor, assunto ou palavra-chave..."
                aria-label="Buscar obras na Biblioteca"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              className="veritas-btn-primary shrink-0 rounded-xl px-4 py-2 text-xs font-medium"
            >
              Buscar
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 md:justify-end">
            <button
              type="button"
              aria-pressed={currentFilters.online}
              onClick={() => navigateWith({ online: !currentFilters.online, q: searchInput })}
              className={cn(currentFilters.online ? "veritas-btn-primary" : "veritas-btn-secondary", "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium")}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              PDF online
            </button>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filtros</span>
              {hasActiveFilters && (
                <span
                  className="ml-0.5 inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--color-liturgical)" }}
                  aria-hidden="true"
                />
              )}
            </button>

            <div
              role="group"
              aria-label="Modo de visualização"
              className="inline-flex rounded-xl border p-0.5"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors"
                )}
                style={
                  viewMode === "grid"
                    ? {
                        backgroundColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical-on)",
                      }
                    : { color: "var(--color-text-muted)" }
                }
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Grade</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors"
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
                <List className="h-3.5 w-3.5" />
                <span>Lista</span>
              </button>
            </div>
          </div>
        </div>

        {/* Painel de Filtros Discretos */}
        {showFilters && (
          <div
            className="grid gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            <label className="block space-y-1 text-xs">
              <span
                className="flex items-center gap-1 font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                <Filter className="h-3 w-3" />
                Categoria
              </span>
              <select
                value={currentFilters.category}
                onChange={(e) =>
                  navigateWith({ category: e.target.value, page: 1 })
                }
                className="w-full rounded-lg border px-2.5 py-2 text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                  color: "var(--color-text)",
                }}
              >
                <option value="all">Todas as categorias</option>
                {facets.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span
                className="font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                Autoridade Doutrinal
              </span>
              <select
                value={currentFilters.tier}
                onChange={(e) =>
                  navigateWith({ tier: e.target.value, page: 1 })
                }
                className="w-full rounded-lg border px-2.5 py-2 text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                  color: "var(--color-text)",
                }}
              >
                <option value="all">Todas as categorias (A–D)</option>
                {facets.tiers.map((tier) => (
                  <option key={tier} value={tier}>
                    {TIER_SHORT_LABELS[tier as AuthorityTier] ?? `Categoria ${tier}`}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span
                className="font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                Idioma
              </span>
              <select
                value={currentFilters.language}
                onChange={(e) =>
                  navigateWith({ language: e.target.value, page: 1 })
                }
                className="w-full rounded-lg border px-2.5 py-2 text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                  color: "var(--color-text)",
                }}
              >
                <option value="all">Todos os idiomas</option>
                {facets.languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {formatLanguage(lang)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span
                className="font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                Ordenação
              </span>
              <select
                value={currentFilters.sort}
                onChange={(e) =>
                  navigateWith({
                    sort: e.target.value as LibraryCatalogProps["currentFilters"]["sort"],
                    page: 1,
                  })
                }
                className="w-full rounded-lg border px-2.5 py-2 text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                  color: "var(--color-text)",
                }}
              >
                <option value="title">Título (A–Z)</option>
                <option value="author">Autor (A–Z)</option>
                <option value="pages_desc">Mais páginas primeiro</option>
                <option value="tier">Autoridade (A → D)</option>
              </select>
            </label>
          </div>
        )}

        {/* Resumo da busca e botão limpar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ color: "var(--color-text-muted)" }}
        >
          <p>
            {total === 0
              ? "Nenhuma obra corresponde aos filtros aplicados."
              : `Exibindo ${rangeStart}–${rangeEnd} de ${total} ${total === 1 ? "obra" : "obras"} (página ${page} de ${totalPages}).`}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
              style={{ color: "var(--color-liturgical)" }}
            >
              <RotateCcw className="h-3 w-3" />
              Limpar filtros
            </button>
          )}
        </div>
      </section>

      {/* Resultados: Grade Tipográfica Clássica ou Lista Editorial */}
      {items.length === 0 ? (
        <div className="veritas-surface rounded-2xl p-10 text-center">
          <BookOpen
            className="mx-auto h-8 w-8 opacity-50"
            style={{ color: "var(--color-liturgical)" }}
          />
          <h2 className="font-editorial mt-3 text-2xl font-semibold">
            Nenhuma obra encontrada
          </h2>
          <p
            className="mx-auto mt-1.5 max-w-md text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            Experimente buscar por termos mais amplos ou remover algum filtro de
            categoria, idioma ou autoridade.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="veritas-btn-primary mt-5 rounded-xl px-4 py-2 text-xs font-medium"
            >
              Restaurar catálogo completo
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((doc) => {
            const palette = getCategoryPalette(doc.primary_category);
            const savedProg = hydrated ? readingProgress[doc.doc_id] : undefined;

            return (
              <Link
                key={doc.doc_id}
                href={`/biblioteca/${doc.doc_id}`}
                className="veritas-surface group flex flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-0.5 hover:border-[var(--color-liturgical)]"
              >
                {/* Capa Tipográfica Clássica de Biblioteca Histórica */}
                <div
                  className="relative flex min-h-[228px] flex-col justify-between p-5 pl-7"
                  style={{
                    backgroundColor: palette.bg,
                    color: "#FAF5E8",
                  }}
                >
                  {/* Lombada do livro */}
                  <div
                    className="absolute inset-y-0 left-0 w-3.5"
                    style={{
                      backgroundColor: palette.spine,
                      borderRight: `1px solid ${palette.ornament}55`,
                    }}
                    aria-hidden="true"
                  />

                  {/* Moldura ornamental clássica */}
                  <div
                    className="pointer-events-none absolute inset-2.5 left-5 rounded-sm border"
                    style={{ borderColor: `${palette.ornament}44` }}
                    aria-hidden="true"
                  />

                  {/* Cabeçalho da capa: categoria e selo A/B/C/D */}
                  <div className="relative flex items-start justify-between gap-2">
                    <span
                      className="font-ceremonial text-[10px] tracking-[0.14em] uppercase"
                      style={{ color: palette.ornament }}
                    >
                      {palette.label}
                    </span>
                    <span
                      title={TIER_SHORT_LABELS[doc.authority_tier]}
                      className="inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide"
                      style={TIER_BADGE_STYLES[doc.authority_tier]}
                    >
                      {doc.authority_tier === "D" && (
                        <AlertTriangle className="h-2.5 w-2.5" />
                      )}
                      Cat. {doc.authority_tier}
                    </span>
                  </div>

                  {/* Título clássico centralizado */}
                  <div className="relative my-3 text-center">
                    <div
                      className="mx-auto mb-2.5 h-px w-10"
                      style={{ backgroundColor: `${palette.ornament}88` }}
                      aria-hidden="true"
                    />
                    <h2 className="font-editorial line-clamp-3 text-xl font-semibold leading-snug text-[#FAF5E8] group-hover:underline">
                      {doc.title}
                    </h2>
                    <div
                      className="mx-auto mt-2.5 h-px w-10"
                      style={{ backgroundColor: `${palette.ornament}88` }}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Rodapé da capa: autor */}
                  <div className="relative flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-medium text-[#EFE6D2]">
                      {doc.author}
                    </span>
                    <span
                      className="shrink-0 font-mono text-[10px] opacity-75"
                      style={{ color: palette.ornament }}
                    >
                      {doc.doc_id}
                    </span>
                  </div>
                </div>

                {/* Metadados abaixo da capa */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="space-y-1.5">
                    {doc.subtitle && (
                      <p
                        className="line-clamp-1 text-xs font-medium"
                        style={{ color: "var(--color-text)" }}
                      >
                        {doc.subtitle}
                      </p>
                    )}
                    <p
                      className="line-clamp-2 text-xs leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {doc.original_summary ??
                        `Obra de ${doc.primary_category} atribuída a ${doc.author}.`}
                    </p>
                  </div>

                  <div
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <span>
                      {doc.page_count ? `${doc.page_count} págs.` : "Págs. n/d"} ·{" "}
                      {formatLanguage(doc.language)}
                    </span>
                    {savedProg && (
                      <span
                        className="font-medium"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        Pág. {savedProg.currentPage}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((doc) => {
            const palette = getCategoryPalette(doc.primary_category);
            const savedProg = hydrated ? readingProgress[doc.doc_id] : undefined;

            return (
              <Link
                key={doc.doc_id}
                href={`/biblioteca/${doc.doc_id}`}
                className="veritas-surface group flex flex-col gap-3 rounded-xl p-4 transition-colors hover:border-[var(--color-liturgical)] sm:flex-row sm:items-center"
              >
                {/* Faixa de cor da categoria */}
                <div
                  className="hidden h-16 w-2 shrink-0 rounded-full sm:block"
                  style={{ backgroundColor: palette.bg }}
                  aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className="inline-flex items-center gap-1 rounded border px-2 py-0.5 font-semibold"
                      style={TIER_BADGE_STYLES[doc.authority_tier]}
                    >
                      {doc.authority_tier === "D" && (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      Categoria {doc.authority_tier}
                    </span>
                    <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-medium">
                      {doc.primary_category}
                    </span>
                    <span
                      className="font-mono"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {doc.doc_id}
                    </span>
                    {savedProg && (
                      <span
                        className="font-medium"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        · Retomar pág. {savedProg.currentPage}
                      </span>
                    )}
                  </div>

                  <h2 className="font-editorial mt-1.5 text-xl font-semibold group-hover:underline">
                    {doc.title}
                  </h2>

                  <div
                    className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <span className="font-medium" style={{ color: "var(--color-text)" }}>
                      {doc.author}
                    </span>
                    {doc.publisher !== "Desconhecido" && (
                      <span>Editora: {doc.publisher}</span>
                    )}
                    <span>{formatLanguage(doc.language)}</span>
                    {doc.page_count && <span>{doc.page_count} páginas</span>}
                  </div>
                </div>

                <span
                  className="shrink-0 text-xs font-medium"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Detalhes →
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Paginação Server-Side */}
      {totalPages > 1 && (
        <nav
          aria-label="Paginação da Biblioteca"
          className="veritas-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs"
        >
          <span style={{ color: "var(--color-text-muted)" }}>
            Página <strong style={{ color: "var(--color-text)" }}>{page}</strong>{" "}
            de <strong style={{ color: "var(--color-text)" }}>{totalPages}</strong>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {page > 1 ? (
              <Link
                href={buildLibraryHref({ ...currentFilters, page: page - 1 })}
                className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Anterior
              </Link>
            ) : (
              <span
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 opacity-45"
                style={{ borderColor: "var(--color-border)" }}
                aria-disabled="true"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Anterior
              </span>
            )}

            <div className="hidden items-center gap-1 sm:flex">
              {buildPageNumbers(page, totalPages).map((entry, idx) =>
                entry === "ellipsis" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-2"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    …
                  </span>
                ) : (
                  <Link
                    key={entry}
                    href={buildLibraryHref({ ...currentFilters, page: entry })}
                    aria-current={entry === page ? "page" : undefined}
                    className="min-w-[32px] rounded-lg px-2.5 py-1.5 text-center font-medium transition-colors"
                    style={
                      entry === page
                        ? {
                            backgroundColor: "var(--color-liturgical)",
                            color: "var(--color-liturgical-on)",
                          }
                        : {
                            border: "1px solid var(--color-border)",
                            color: "var(--color-text)",
                          }
                    }
                  >
                    {entry}
                  </Link>
                )
              )}
            </div>

            {page < totalPages ? (
              <Link
                href={buildLibraryHref({ ...currentFilters, page: page + 1 })}
                className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium"
              >
                Próxima
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 opacity-45"
                style={{ borderColor: "var(--color-border)" }}
                aria-disabled="true"
              >
                Próxima
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
