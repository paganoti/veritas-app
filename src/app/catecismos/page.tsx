import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  Filter,
  GitCompare,
  Layers,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  getCatechismChapters,
  getCatechismComparisons,
  getCatechismPlans,
  getCatechisms,
} from "@/repositories/research-repository";
import { FavoriteButton } from "@/components/ui/favorite-button";
import { normalizeText } from "@/lib/utils";
import type { AuthorityTier } from "@/types/veritas";

export const metadata: Metadata = {
  title: "Central de Catecismos — Veritas",
  description:
    "Explore 21 catecismos e compêndios da Fé Católica (CIC, Compêndio, Catecismo Romano, São Pio X, Denzinger, Patrística), compare ensinamentos lado a lado e acompanhe planos de leitura em 365 dias.",
};

const TIER_META: Record<
  AuthorityTier,
  { label: string; short: string; description: string }
> = {
  A: {
    label: "Categoria A · Oficial / Magistério",
    short: "Cat. A",
    description: "Catecismos oficiais, compêndios pontifícios e documentos normativos.",
  },
  B: {
    label: "Categoria B · Patrística / Doutores",
    short: "Cat. B",
    description: "Sínteses catequéticas dos Padres da Igreja, Doutores e santos.",
  },
  C: {
    label: "Categoria C · Formação / Temático",
    short: "Cat. C",
    description: "Catecismos temáticos e manuais pedagógicos de formação católica.",
  },
  D: {
    label: "Categoria D · Registro com Ressalva",
    short: "Cat. D",
    description: "Obra preservada apenas para consulta documental crítica.",
  },
};

export default async function CatecismosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tier?: string; filtro?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const tierFilter = (params.tier ?? "all").toUpperCase();
  const extraFilter = params.filtro ?? "todos";

  const catechisms = getCatechisms();
  const comparisons = getCatechismComparisons();
  const plans = getCatechismPlans();

  const planByCatechism = new Map(plans.map((p) => [p.catechism_id, p]));
  const chapterCountByCatechism = new Map<string, number>();
  for (const cat of catechisms) {
    chapterCountByCatechism.set(
      cat.catechism_id,
      getCatechismChapters(cat.catechism_id).length
    );
  }

  const normalizedQ = normalizeText(q);
  const filtered = catechisms.filter((cat) => {
    if (tierFilter !== "ALL" && cat.authority_tier !== tierFilter) {
      return false;
    }
    if (extraFilter === "com-plano" && !planByCatechism.has(cat.catechism_id)) {
      return false;
    }
    if (
      extraFilter === "com-capitulos" &&
      (chapterCountByCatechism.get(cat.catechism_id) ?? 0) === 0
    ) {
      return false;
    }
    if (normalizedQ) {
      const hay = normalizeText(
        `${cat.title} ${cat.author} ${cat.publisher} ${cat.nature_and_purpose} ${cat.publication_date}`
      );
      return hay.includes(normalizedQ);
    }
    return true;
  });

  const buildFilterHref = (next: {
    q?: string;
    tier?: string;
    filtro?: string;
  }) => {
    const sp = new URLSearchParams();
    const nextQ = next.q !== undefined ? next.q : q;
    const nextTier = next.tier !== undefined ? next.tier : params.tier ?? "all";
    const nextFiltro = next.filtro !== undefined ? next.filtro : extraFilter;
    if (nextQ) sp.set("q", nextQ);
    if (nextTier && nextTier !== "all") sp.set("tier", nextTier);
    if (nextFiltro && nextFiltro !== "todos") sp.set("filtro", nextFiltro);
    const qs = sp.toString();
    return qs ? `/catecismos?${qs}` : "/catecismos";
  };

  return (
    <div className="space-y-8">
      {/* Cabeçalho Editorial da Central de Catecismos */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
              <BookOpen className="h-3.5 w-3.5" />
              Central de Catecismos e Compêndios da Fé
            </span>
            <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Catecismos da Igreja Católica
            </h1>
            <p
              className="font-reading mt-2 text-sm sm:text-base"
              style={{ color: "var(--color-text-muted)" }}
            >
              Consulte as {catechisms.length} obras catequéticas e compêndios
              catalogados no acervo — do Catecismo da Igreja Católica e do
              Catecismo Romano de Trento a São Pio X, Didaqué, Denzinger e
              catequeses patrísticas — com selo de autoridade, estrutura de
              capítulos e continuidade doutrinária.
            </p>
          </div>
        </div>

        {/* Atalhos Principais: Comparar Catecismos & Catecismo em 365 Dias */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link
            href="/catecismos/comparar"
            className="group flex items-start justify-between gap-4 rounded-2xl border p-5 transition-colors hover:border-[var(--color-liturgical)]"
            style={{
              borderColor: "var(--color-liturgical-border)",
              backgroundColor: "var(--color-liturgical-soft)",
            }}
          >
            <div>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
                style={{ color: "var(--color-liturgical)" }}
              >
                <GitCompare className="h-4 w-4" />
                Estudo Comparado · {comparisons.length} tópicos
              </span>
              <h2 className="font-editorial mt-1.5 text-xl font-semibold">
                Comparar Catecismos Lado a Lado
              </h2>
              <p
                className="mt-1 text-xs leading-relaxed sm:text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Compare CIC, Compêndio do CIC, Catecismo Maior de São Pio X,
                Catecismo Romano e Denzinger sobre o mesmo tema, com nota de
                continuidade doutrinária.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: "var(--color-liturgical)" }}
            />
          </Link>

          <Link
            href="/catecismos/365-dias"
            className="group flex items-start justify-between gap-4 rounded-2xl border p-5 transition-colors hover:border-[var(--color-liturgical)]"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <div>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
                style={{ color: "var(--color-liturgical)" }}
              >
                <CalendarDays className="h-4 w-4" />
                Leitura Guiada · {plans.length} planos reais
              </span>
              <h2 className="font-editorial mt-1.5 text-xl font-semibold">
                Catecismo em 365 Dias
              </h2>
              <p
                className="mt-1 text-xs leading-relaxed sm:text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Siga planos diários estruturados para o CIC (365 dias),
                Catecismo Romano (365 dias), São Pio X (164 dias) ou Compêndio
                de Teologia de São Tomás (130 dias) no seu ritmo.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: "var(--color-liturgical)" }}
            />
          </Link>
        </div>
      </section>

      {/* Filtros e Busca */}
      <section
        aria-label="Filtros do catálogo de catecismos"
        className="veritas-surface rounded-2xl p-4 sm:p-5"
      >
        <form
          method="GET"
          action="/catecismos"
          className="flex flex-col gap-3 md:flex-row md:items-center"
        >
          {params.tier && params.tier !== "all" && (
            <input type="hidden" name="tier" value={params.tier} />
          )}
          {extraFilter !== "todos" && (
            <input type="hidden" name="filtro" value={extraFilter} />
          )}

          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--color-text-muted)" }}
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Buscar por título, autor, editora ou finalidade..."
              aria-label="Buscar catecismos"
              className="w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
              }}
            />
          </div>

          <button
            type="submit"
            className="veritas-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Filter className="h-4 w-4" />
            Filtrar
          </button>

          {(q || tierFilter !== "ALL" || extraFilter !== "todos") && (
            <Link
              href="/catecismos"
              className="veritas-btn-secondary inline-flex items-center justify-center rounded-xl px-3.5 py-2.5 text-xs font-medium"
            >
              Limpar filtros
            </Link>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className="text-xs font-medium"
            style={{ color: "var(--color-text-muted)" }}
          >
            Autoridade:
          </span>
          {(["all", "A", "B", "C", "D"] as const).map((tier) => {
            const active =
              (tier === "all" && tierFilter === "ALL") || tierFilter === tier;
            return (
              <Link
                key={tier}
                href={buildFilterHref({ tier })}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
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
                {tier === "all" ? "Todas" : `Categoria ${tier}`}
              </Link>
            );
          })}

          <span
            className="ml-2 text-xs font-medium"
            style={{ color: "var(--color-text-muted)" }}
          >
            Recursos:
          </span>
          {[
            { key: "todos", label: "Todos" },
            { key: "com-plano", label: "Com plano diário" },
            { key: "com-capitulos", label: "Com índice de capítulos" },
          ].map((item) => {
            const active = extraFilter === item.key;
            return (
              <Link
                key={item.key}
                href={buildFilterHref({ filtro: item.key })}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: "var(--color-liturgical-soft)",
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical)",
                      }
                    : {
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                        color: "var(--color-text-muted)",
                      }
                }
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Grade dos 21 Catecismos e Compêndios */}
      <section aria-label="Catálogo completo de catecismos" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl font-semibold">
            Acervo Catequético ({filtered.length} de {catechisms.length} obras)
          </h2>
          <span
            className="inline-flex items-center gap-1 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Classificação rigorosa por autoridade e direitos autorais
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="veritas-surface rounded-2xl p-8 text-center">
            <p className="font-editorial text-xl font-semibold">
              Nenhuma obra corresponde aos filtros selecionados.
            </p>
            <Link
              href="/catecismos"
              className="veritas-btn-secondary mt-4 inline-flex rounded-xl px-4 py-2 text-xs font-medium"
            >
              Exibir todos os {catechisms.length} catecismos
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((cat) => {
              const tierInfo = TIER_META[cat.authority_tier];
              const linkedPlan = planByCatechism.get(cat.catechism_id);
              const chapterCount =
                chapterCountByCatechism.get(cat.catechism_id) ?? 0;
              const isTierD = cat.authority_tier === "D";

              return (
                <article
                  key={cat.catechism_id}
                  className="veritas-surface flex flex-col justify-between rounded-2xl p-5"
                  style={
                    isTierD
                      ? { backgroundColor: "var(--color-surface-elevated)" }
                      : undefined
                  }
                >
                  <div>
                    {/* Selos superiores */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={
                          isTierD
                            ? "inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold border"
                            : "veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium"
                        }
                        style={
                          isTierD
                            ? {
                                borderColor: "var(--color-border)",
                                color: "var(--color-text)",
                              }
                            : undefined
                        }
                      >
                        {isTierD && <AlertTriangle className="h-3 w-3" />}
                        {tierInfo.label}
                      </span>
                      <span
                        className="font-mono text-[11px]"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {cat.catechism_id}
                      </span>
                    </div>

                    {/* Título e Autor */}
                    <h3 className="font-editorial mt-3 text-xl font-semibold leading-snug">
                      <Link
                        href={`/catecismos/${cat.catechism_id}`}
                        className="hover:underline"
                      >
                        {cat.title}
                      </Link>
                    </h3>
                    <p
                      className="mt-1 text-xs font-medium"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {cat.author}
                    </p>

                    {/* Metadados editoriais */}
                    <div
                      className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px]"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {cat.publisher && cat.publisher !== "Desconhecido" && (
                        <span>Ed.: {cat.publisher}</span>
                      )}
                      {cat.publication_date &&
                        cat.publication_date !== "Desconhecido" && (
                          <span>Data: {cat.publication_date}</span>
                        )}
                      <span>{cat.page_count} páginas</span>
                      {cat.language && cat.language !== "Desconhecido" && (
                        <span>Idioma: {cat.language.toUpperCase()}</span>
                      )}
                    </div>

                    {/* Contexto Histórico e Finalidade */}
                    <p
                      className="mt-3 text-xs leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {cat.nature_and_purpose}
                    </p>

                    {/* Badges de Recursos Disponíveis */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {chapterCount > 0 && (
                        <span
                          className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px]"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-background)",
                          }}
                        >
                          <Layers className="h-3 w-3" />
                          {chapterCount} capítulos indexados
                        </span>
                      )}
                      {linkedPlan && (
                        <Link
                          href={`/catecismos/365-dias?plano=${linkedPlan.plan_id}`}
                          className="veritas-liturgical-badge inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium hover:opacity-85"
                        >
                          <CalendarDays className="h-3 w-3" />
                          Plano de {linkedPlan.total_days} dias
                        </Link>
                      )}
                      {cat.extraction_status !== "extracted" && (
                        <span
                          className="rounded-md border px-2 py-0.5 text-[11px]"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          OCR pendente
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Ações */}
                  <div
                    className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/catecismos/${cat.catechism_id}`}
                        className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                      >
                        Estudar obra
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/biblioteca/${cat.doc_id}`}
                        className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                        title="Ver documento na Biblioteca"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {cat.doc_id}
                      </Link>
                    </div>

                    <FavoriteButton
                      entityType="catechism"
                      entityCode={cat.catechism_id}
                      title={cat.title}
                      href={`/catecismos/${cat.catechism_id}`}
                      subtitle={cat.author}
                      compact
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
