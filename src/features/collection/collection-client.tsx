"use client";

import { SaintAvatar, UserAvatar } from "@/components/ui/user-avatar";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flame,
  History,
  Lock,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { FavoriteEntityType } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { cn, formatPortugueseDate, parseIsoDateParts } from "@/lib/utils";

export interface CollectionPlanMeta {
  planId: string;
  catechismId: string;
  title: string;
  totalDays: number;
}

export interface CollectionNovenaMeta {
  novenaId: string;
  title: string;
  author: string;
  liturgicalPeriod: string;
  totalDays: number;
}

type MainTab =
  | "favorites"
  | "reading"
  | "formation"
  | "catechisms"
  | "novenas"
  | "paths";

const FAVORITE_TYPE_LABELS: Record<FavoriteEntityType, string> = {
  prayer: "Orações",
  saint: "Santos",
  document: "Livros",
  curiosity: "Curiosidades",
  study: "Estudos",
  subject: "Assuntos",
  catechism: "Catecismos",
  study_path: "Trilhas",
  devotion: "Devoções",
};

const FAVORITE_TYPE_ORDER: FavoriteEntityType[] = [
  "prayer",
  "saint",
  "document",
  "curiosity",
  "study",
  "subject",
  "catechism",
  "study_path",
  "devotion",
];

function formatDateTimePt(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dt);
}

function formatIsoDayPt(iso: string): string {
  const parts = parseIsoDateParts(iso);
  if (!parts) return iso;
  const formatted = formatPortugueseDate(parts.year, parts.month, parts.day);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function CollectionClient({
  plansMeta,
  novenasMeta,
}: {
  plansMeta: CollectionPlanMeta[];
  novenasMeta: CollectionNovenaMeta[];
}) {
  const {
    hydrated,
    favorites,
    readingProgress,
    formationHistory,
    catechismPlans,
    novenaDays,
    customPaths,
    completedKeys,
    toggleFavorite,
    clearReadingHistory,
    configureCatechismPlan,
    toggleNovenaDay,
    toggleCustomPathStep,
    deleteCustomPath,
  } = useVeritas();

  const [activeTab, setActiveTab] = useState<MainTab>("favorites");
  const [favoriteFilter, setFavoriteFilter] = useState<
    "all" | FavoriteEntityType
  >("all");
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmDeletePathId, setConfirmDeletePathId] = useState<string | null>(
    null
  );
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const plansById = useMemo(
    () => new Map(plansMeta.map((p) => [p.planId, p])),
    [plansMeta]
  );
  const novenasById = useMemo(
    () => new Map(novenasMeta.map((n) => [n.novenaId, n])),
    [novenasMeta]
  );

  const readingList = useMemo(
    () =>
      Object.values(readingProgress).sort(
        (a, b) =>
          new Date(b.lastReadAt).getTime() - new Date(a.lastReadAt).getTime()
      ),
    [readingProgress]
  );

  const catechismPlanList = useMemo(
    () => Object.values(catechismPlans),
    [catechismPlans]
  );

  const activeNovenas = useMemo(
    () =>
      Object.entries(novenaDays).filter(
        ([, days]) => Array.isArray(days) && days.length > 0
      ),
    [novenaDays]
  );

  const favoriteCounts = useMemo(() => {
    const counts: Record<string, number> = { all: favorites.length };
    for (const type of FAVORITE_TYPE_ORDER) {
      counts[type] = 0;
    }
    for (const item of favorites) {
      counts[item.entityType] = (counts[item.entityType] ?? 0) + 1;
    }
    return counts;
  }, [favorites]);

  const filteredFavorites = useMemo(() => {
    if (favoriteFilter === "all") return favorites;
    return favorites.filter((f) => f.entityType === favoriteFilter);
  }, [favorites, favoriteFilter]);

  const handleConfirmClearHistory = () => {
    clearReadingHistory();
    setConfirmClearHistory(false);
    setFeedbackMessage(
      "Histórico de leitura e de formação diária limpo com sucesso."
    );
  };

  const tabs: Array<{
    id: MainTab;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    {
      id: "favorites",
      label: "Favoritos",
      count: favorites.length,
      icon: <Bookmark className="h-4 w-4" />,
    },
    {
      id: "reading",
      label: "Livros em Leitura",
      count: readingList.length,
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "formation",
      label: "Formação Diária",
      count: formationHistory.length,
      icon: <History className="h-4 w-4" />,
    },
    {
      id: "catechisms",
      label: "Catecismos",
      count: catechismPlanList.length,
      icon: <CalendarDays className="h-4 w-4" />,
    },
    {
      id: "novenas",
      label: "Novenas",
      count: activeNovenas.length,
      icon: <Flame className="h-4 w-4" />,
    },
    {
      id: "paths",
      label: "Trilhas Personalizadas",
      count: customPaths.length,
      icon: <Compass className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho editorial */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="font-ceremonial text-xs tracking-[0.2em] uppercase"
            style={{ color: "var(--color-liturgical)" }}
          >
            Área Pessoal
          </p>
          <h1 className="font-editorial mt-1 flex items-center gap-3 text-3xl font-semibold sm:text-4xl">
            <UserAvatar size={40} name="" />
            Minha Coleção
          </h1>
          <p
            className="mt-1.5 max-w-2xl text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            Seus favoritos salvos, leituras em andamento, percursos de formação
            diária, planos de catecismo, novenas e trilhas de estudo reunidos em
            um só lugar.
          </p>
        </div>

        {(readingList.length > 0 || formationHistory.length > 0) && (
          <div className="shrink-0">
            {!confirmClearHistory ? (
              <button
                type="button"
                onClick={() => {
                  setConfirmClearHistory(true);
                  setFeedbackMessage(null);
                }}
                className="veritas-btn-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Limpar histórico</span>
              </button>
            ) : (
              <div
                className="veritas-surface flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-xs"
                role="alert"
              >
                <span>Remover histórico de leitura e formação?</span>
                <button
                  type="button"
                  onClick={handleConfirmClearHistory}
                  className="veritas-btn-primary rounded-md px-2.5 py-1 font-medium"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(false)}
                  className="veritas-btn-secondary rounded-md px-2.5 py-1 font-medium"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Nota explícita e serena sobre o Exame de Consciência (Confessio) */}
      <section
        aria-label="Sigilo do Exame de Consciência"
        className="veritas-surface flex items-start gap-3 rounded-xl p-4"
        style={{ borderColor: "var(--color-liturgical-border)" }}
      >
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: "var(--color-liturgical-soft)",
            color: "var(--color-liturgical)",
          }}
        >
          <Lock className="h-4 w-4" />
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-medium">
            Sigilo do Exame de Consciência (Confessio)
          </p>
          <p
            className="mt-0.5 leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            Por respeito absoluto à sua consciência e à natureza reservada da
            preparação para a Confissão, respostas ou reflexões feitas no{" "}
            <Link
              href="/exame-de-consciencia"
              className="underline underline-offset-2"
              style={{ color: "var(--color-liturgical)" }}
            >
              Exame de Consciência
            </Link>{" "}
            <strong>não fazem parte desta coleção</strong> e jamais são
            armazenadas em banco de dados, nuvem ou histórico local.
          </p>
        </div>
      </section>

      {feedbackMessage && (
        <div
          role="status"
          className="veritas-liturgical-badge flex items-center justify-between rounded-xl px-4 py-3 text-sm"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {feedbackMessage}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-xs underline underline-offset-2"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Resumo numérico rápido */}
      <section
        aria-label="Resumo da coleção pessoal"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <div className="veritas-surface rounded-xl p-4">
          <p
            className="text-xs tracking-wide uppercase"
            style={{ color: "var(--color-text-muted)" }}
          >
            Favoritos
          </p>
          <p className="font-editorial mt-1 text-2xl font-semibold">
            {hydrated ? favorites.length : "—"}
          </p>
        </div>
        <div className="veritas-surface rounded-xl p-4">
          <p
            className="text-xs tracking-wide uppercase"
            style={{ color: "var(--color-text-muted)" }}
          >
            Livros em leitura
          </p>
          <p className="font-editorial mt-1 text-2xl font-semibold">
            {hydrated ? readingList.length : "—"}
          </p>
        </div>
        <div className="veritas-surface rounded-xl p-4">
          <p
            className="text-xs tracking-wide uppercase"
            style={{ color: "var(--color-text-muted)" }}
          >
            Dias de formação
          </p>
          <p className="font-editorial mt-1 text-2xl font-semibold">
            {hydrated ? formationHistory.length : "—"}
          </p>
        </div>
        <div className="veritas-surface rounded-xl p-4">
          <p
            className="text-xs tracking-wide uppercase"
            style={{ color: "var(--color-text-muted)" }}
          >
            Itens concluídos
          </p>
          <p className="font-editorial mt-1 text-2xl font-semibold">
            {hydrated ? completedKeys.length : "—"}
          </p>
        </div>
      </section>

      {/* Abas principais */}
      <nav
        aria-label="Seções da Minha Coleção"
        className="flex flex-wrap gap-2 border-b pb-3"
        style={{ borderColor: "var(--color-border)" }}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors"
              )}
              style={
                active
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : {
                      backgroundColor: "var(--color-surface)",
                      color: "var(--color-text)",
                      border: "1px solid var(--color-border)",
                    }
              }
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[11px]"
                style={{
                  backgroundColor: active
                    ? "rgba(255,255,255,0.18)"
                    : "var(--color-liturgical-soft)",
                  color: active
                    ? "var(--color-liturgical-on)"
                    : "var(--color-liturgical)",
                }}
              >
                {hydrated ? tab.count : 0}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Conteúdo por aba */}
      {!hydrated ? (
        <div
          className="veritas-surface rounded-xl p-8 text-center text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          Carregando sua coleção pessoal…
        </div>
      ) : (
        <>
          {/* ABA 1: FAVORITOS */}
          {activeTab === "favorites" && (
            <section aria-label="Itens favoritados" className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFavoriteFilter("all")}
                  aria-pressed={favoriteFilter === "all"}
                  className="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                  style={
                    favoriteFilter === "all"
                      ? {
                          backgroundColor: "var(--color-liturgical)",
                          color: "var(--color-liturgical-on)",
                        }
                      : {
                          backgroundColor: "var(--color-surface)",
                          color: "var(--color-text-muted)",
                          border: "1px solid var(--color-border)",
                        }
                  }
                >
                  Todos ({favoriteCounts.all})
                </button>
                {FAVORITE_TYPE_ORDER.map((typeKey) => {
                  const count = favoriteCounts[typeKey] ?? 0;
                  const active = favoriteFilter === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setFavoriteFilter(typeKey)}
                      aria-pressed={active}
                      className="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                      style={
                        active
                          ? {
                              backgroundColor: "var(--color-liturgical)",
                              color: "var(--color-liturgical-on)",
                            }
                          : {
                              backgroundColor: "var(--color-surface)",
                              color: "var(--color-text-muted)",
                              border: "1px solid var(--color-border)",
                            }
                      }
                    >
                      {FAVORITE_TYPE_LABELS[typeKey]} ({count})
                    </button>
                  );
                })}
              </div>

              {filteredFavorites.length === 0 ? (
                <EmptyStateCard
                  title={
                    favoriteFilter === "all"
                      ? "Nenhum item salvo nos favoritos ainda"
                      : `Nenhum favorito em ${FAVORITE_TYPE_LABELS[favoriteFilter]}`
                  }
                  description="Ao explorar orações, santos, livros da biblioteca, catecismos, assuntos da árvore do conhecimento ou estudos diários, clique em Favoritar para guardá-los aqui."
                  actions={[
                    { label: "Ir para o Início", href: "/inicio" },
                    { label: "Explorar Biblioteca", href: "/biblioteca" },
                    { label: "Orações e Devoções", href: "/oracoes" },
                  ]}
                />
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {filteredFavorites.map((item) => (
                    <article
                      key={`${item.entityType}-${item.entityCode}`}
                      className="veritas-surface flex flex-col justify-between gap-3 rounded-xl p-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                            {FAVORITE_TYPE_LABELS[item.entityType]}
                          </span>
                          <span
                            className="text-[11px]"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            Salvo em {formatDateTimePt(item.savedAt)}
                          </span>
                        </div>
                        <h2 className="font-editorial mt-2 text-xl font-semibold leading-snug">
                          <Link
                            href={item.href}
                            className="hover:underline"
                            style={{ color: "var(--color-text)" }}
                          >
                            {item.entityType === "saint" && <SaintAvatar saintId={item.entityCode} size={32} />}
                            {" "}{item.title}
                          </Link>
                        </h2>
                        {item.subtitle && (
                          <p
                            className="mt-1 text-xs leading-relaxed"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {item.subtitle}
                          </p>
                        )}
                      </div>

                      <div
                        className="flex items-center justify-between border-t pt-3"
                        style={{ borderColor: "var(--color-border)" }}
                      >
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                          style={{ color: "var(--color-liturgical)" }}
                        >
                          <span>Abrir conteúdo</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            toggleFavorite({
                              entityType: item.entityType,
                              entityCode: item.entityCode,
                              title: item.title,
                              href: item.href,
                              subtitle: item.subtitle,
                            });
                            setFeedbackMessage(
                              `"${item.title}" foi removido dos seus favoritos.`
                            );
                          }}
                          className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs"
                          aria-label={`Remover ${item.title} dos favoritos`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remover</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ABA 2: LIVROS EM LEITURA */}
          {activeTab === "reading" && (
            <section aria-label="Livros em leitura" className="space-y-4">
              {readingList.length === 0 ? (
                <EmptyStateCard
                  title="Nenhuma leitura em andamento"
                  description="Quando você abrir uma obra na Biblioteca Digital, o progresso de página e seus marcadores aparecerão automaticamente nesta seção."
                  actions={[
                    { label: "Abrir Biblioteca", href: "/biblioteca" },
                    { label: "Central de Catecismos", href: "/catecismos" },
                  ]}
                />
              ) : (
                <div className="space-y-3">
                  {readingList.map((book) => {
                    const percent =
                      book.totalPages && book.totalPages > 0
                        ? Math.min(
                            100,
                            Math.round((book.currentPage / book.totalPages) * 100)
                          )
                        : null;
                    return (
                      <article
                        key={book.docCode}
                        className="veritas-surface rounded-xl p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-mono text-[11px]">
                                {book.docCode}
                              </span>
                              <span style={{ color: "var(--color-text-muted)" }}>
                                Última leitura: {formatDateTimePt(book.lastReadAt)}
                              </span>
                            </div>
                            <h2 className="font-editorial mt-2 text-2xl font-semibold">
                              {book.title}
                            </h2>
                            <p
                              className="mt-1 text-sm"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              Página {book.currentPage}
                              {book.totalPages
                                ? ` de ${book.totalPages} (${percent}%)`
                                : ""}
                            </p>
                          </div>

                          <Link
                            href={`/biblioteca/${book.docCode}?page=${book.currentPage}`}
                            className="veritas-btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
                          >
                            <span>Continuar leitura</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        {percent !== null && (
                          <div
                            className="mt-3 h-2 w-full overflow-hidden rounded-full"
                            style={{
                              backgroundColor: "var(--color-surface-elevated)",
                            }}
                            aria-label={`Progresso de leitura: ${percent}%`}
                          >
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${percent}%`,
                                backgroundColor: "var(--color-liturgical)",
                              }}
                            />
                          </div>
                        )}

                        {book.bookmarks.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            <span style={{ color: "var(--color-text-muted)" }}>
                              Marcadores:
                            </span>
                            {book.bookmarks.map((pageNum) => (
                              <Link
                                key={pageNum}
                                href={`/biblioteca/${book.docCode}?page=${pageNum}`}
                                className="veritas-btn-secondary rounded-md px-2 py-0.5 font-medium"
                              >
                                p. {pageNum}
                              </Link>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ABA 3: HISTÓRICO DE FORMAÇÃO DIÁRIA */}
          {activeTab === "formation" && (
            <section
              aria-label="Histórico de formação diária"
              className="space-y-4"
            >
              {formationHistory.length === 0 ? (
                <EmptyStateCard
                  title="Nenhum dia de formação registrado"
                  description="Sempre que você visitar a Formação Diária no Início (com o histórico ativado nas Configurações), as datas consultadas ficam acessíveis aqui para revisão."
                  actions={[{ label: "Abrir Formação de Hoje", href: "/inicio" }]}
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {formationHistory.map((entry) => (
                    <Link
                      key={entry.dateIso}
                      href={`/inicio?date=${entry.dateIso}`}
                      className="veritas-surface flex flex-col justify-between rounded-xl p-4 transition-colors hover:border-[var(--color-liturgical)]"
                    >
                      <div>
                        <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                          {entry.dateIso}
                        </span>
                        <h2 className="font-editorial mt-2 text-xl font-semibold">
                          {formatIsoDayPt(entry.dateIso)}
                        </h2>
                      </div>
                      <div
                        className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs"
                        style={{
                          borderColor: "var(--color-border)",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        <span>Visitado em {formatDateTimePt(entry.visitedAt)}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ABA 4: PROGRESSO NOS CATECISMOS */}
          {activeTab === "catechisms" && (
            <section
              aria-label="Progresso nos planos de catecismo"
              className="space-y-4"
            >
              {catechismPlanList.length === 0 ? (
                <EmptyStateCard
                  title="Nenhum plano de catecismo iniciado"
                  description="Na Central de Catecismos você pode iniciar planos anuais guiados de leitura (como o Catecismo da Igreja Católica em 365 dias) e acompanhar seu avanço aqui."
                  actions={[
                    { label: "Ir para Central de Catecismos", href: "/catecismos" },
                  ]}
                />
              ) : (
                <div className="space-y-3">
                  {catechismPlanList.map((plan) => {
                    const meta = plansById.get(plan.planId);
                    const totalDays = meta?.totalDays || 365;
                    const doneCount = plan.completedDays.length;
                    const percent = Math.min(
                      100,
                      Math.round((doneCount / totalDays) * 100)
                    );
                    return (
                      <article
                        key={plan.planId}
                        className="veritas-surface rounded-xl p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-medium">
                                {plan.isPaused ? "Pausado" : "Em andamento"}
                              </span>
                              <span style={{ color: "var(--color-text-muted)" }}>
                                Início em {plan.startDate}
                              </span>
                            </div>
                            <h2 className="font-editorial mt-2 text-2xl font-semibold">
                              {meta?.title ?? `Plano ${plan.planId}`}
                            </h2>
                            <p
                              className="mt-1 text-sm"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {doneCount} de {totalDays} dias concluídos (
                              {percent}%)
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                configureCatechismPlan(plan.planId, {
                                  isPaused: !plan.isPaused,
                                })
                              }
                              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
                            >
                              {plan.isPaused ? (
                                <>
                                  <PlayCircle className="h-3.5 w-3.5" />
                                  <span>Retomar</span>
                                </>
                              ) : (
                                <>
                                  <PauseCircle className="h-3.5 w-3.5" />
                                  <span>Pausar</span>
                                </>
                              )}
                            </button>
                            <Link
                              href="/catecismos"
                              className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
                            >
                              <span>Continuar plano</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>

                        <div
                          className="mt-3 h-2 w-full overflow-hidden rounded-full"
                          style={{
                            backgroundColor: "var(--color-surface-elevated)",
                          }}
                        >
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${percent}%`,
                              backgroundColor: "var(--color-liturgical)",
                            }}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ABA 5: NOVENAS ACOMPANHADAS */}
          {activeTab === "novenas" && (
            <section aria-label="Novenas acompanhadas" className="space-y-4">
              {activeNovenas.length === 0 ? (
                <EmptyStateCard
                  title="Nenhuma novena em acompanhamento"
                  description="Marque os dias das novenas na página de Orações e Devoções para acompanhar seu percurso de nove dias com tranquilidade."
                  actions={[
                    { label: "Abrir Orações e Novenas", href: "/oracoes" },
                  ]}
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {activeNovenas.map(([novenaId, days]) => {
                    const meta = novenasById.get(novenaId);
                    const totalDays = meta?.totalDays ?? 9;
                    const dayNumbers = Array.from(
                      { length: totalDays },
                      (_, i) => i + 1
                    );
                    return (
                      <article
                        key={novenaId}
                        className="veritas-surface flex flex-col justify-between gap-4 rounded-xl p-5"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-medium">
                              {days.length}/{totalDays} dias rezados
                            </span>
                            {meta?.liturgicalPeriod && (
                              <span style={{ color: "var(--color-text-muted)" }}>
                                {meta.liturgicalPeriod}
                              </span>
                            )}
                          </div>
                          <h2 className="font-editorial mt-2 text-2xl font-semibold">
                            {meta?.title ?? `Novena ${novenaId}`}
                          </h2>
                          {meta?.author && (
                            <p
                              className="mt-0.5 text-xs"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {meta.author}
                            </p>
                          )}

                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {dayNumbers.map((dayNum) => {
                              const done = days.includes(dayNum);
                              return (
                                <button
                                  key={dayNum}
                                  type="button"
                                  onClick={() => toggleNovenaDay(novenaId, dayNum)}
                                  aria-pressed={done}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-medium transition-colors"
                                  style={
                                    done
                                      ? {
                                          backgroundColor:
                                            "var(--color-liturgical)",
                                          borderColor: "var(--color-liturgical)",
                                          color: "var(--color-liturgical-on)",
                                        }
                                      : {
                                          borderColor: "var(--color-border)",
                                          color: "var(--color-text-muted)",
                                        }
                                  }
                                  title={`Dia ${dayNum} — ${done ? "Concluído" : "Pendente"}`}
                                >
                                  {dayNum}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div
                          className="border-t pt-3"
                          style={{ borderColor: "var(--color-border)" }}
                        >
                          <Link
                            href="/oracoes"
                            className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                            style={{ color: "var(--color-liturgical)" }}
                          >
                            <span>Abrir central de orações</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ABA 6: TRILHAS PERSONALIZADAS */}
          {activeTab === "paths" && (
            <section aria-label="Trilhas personalizadas" className="space-y-4">
              {customPaths.length === 0 ? (
                <EmptyStateCard
                  title="Nenhuma trilha personalizada criada"
                  description="Você pode montar suas próprias trilhas de estudo combinando assuntos, livros e catecismos na aba de Trilhas em Apologética."
                  actions={[
                    {
                      label: "Explorar Trilhas de Estudo",
                      href: "/apologetica?tab=trilhas",
                    },
                  ]}
                />
              ) : (
                <div className="space-y-4">
                  {customPaths.map((path) => {
                    const completedCount = path.steps.filter(
                      (s) => s.completed
                    ).length;
                    const percent =
                      path.steps.length > 0
                        ? Math.round((completedCount / path.steps.length) * 100)
                        : 0;
                    const confirming = confirmDeletePathId === path.id;
                    return (
                      <article
                        key={path.id}
                        className="veritas-surface rounded-xl p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-medium">
                                {path.level}
                              </span>
                              <span style={{ color: "var(--color-text-muted)" }}>
                                {completedCount}/{path.steps.length} etapas (
                                {percent}%)
                              </span>
                            </div>
                            <h2 className="font-editorial mt-2 text-2xl font-semibold">
                              {path.title}
                            </h2>
                            {path.description && (
                              <p
                                className="mt-1 text-sm"
                                style={{ color: "var(--color-text-muted)" }}
                              >
                                {path.description}
                              </p>
                            )}
                          </div>

                          <div className="shrink-0">
                            {!confirming ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePathId(path.id)}
                                className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Excluir trilha</span>
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 text-xs">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteCustomPath(path.id);
                                    setConfirmDeletePathId(null);
                                    setFeedbackMessage(
                                      `Trilha "${path.title}" removida.`
                                    );
                                  }}
                                  className="veritas-btn-primary rounded-md px-2.5 py-1 font-medium"
                                >
                                  Confirmar exclusão
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePathId(null)}
                                  className="veritas-btn-secondary rounded-md px-2.5 py-1"
                                >
                                  Cancelar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <ul className="mt-4 space-y-2">
                          {path.steps.map((step) => (
                            <li key={step.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleCustomPathStep(path.id, step.id)
                                }
                                aria-pressed={step.completed}
                                className="flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors hover:border-[var(--color-liturgical)]"
                                style={{
                                  borderColor: "var(--color-border)",
                                  backgroundColor: step.completed
                                    ? "var(--color-liturgical-soft)"
                                    : "transparent",
                                }}
                              >
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0"
                                  style={{
                                    color: step.completed
                                      ? "var(--color-liturgical)"
                                      : "var(--color-text-muted)",
                                  }}
                                />
                                <span
                                  className={cn(
                                    "flex-1",
                                    step.completed && "line-through opacity-75"
                                  )}
                                >
                                  {step.title}
                                </span>
                                {step.refCode && (
                                  <span
                                    className="font-mono text-[11px]"
                                    style={{ color: "var(--color-text-muted)" }}
                                  >
                                    {step.refCode}
                                  </span>
                                )}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function EmptyStateCard({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: Array<{ label: string; href: string }>;
}) {
  return (
    <div className="veritas-surface flex flex-col items-center rounded-xl px-6 py-10 text-center">
      <div
        className="flex h-11 w-11 items-center justify-center rounded-full"
        style={{
          backgroundColor: "var(--color-liturgical-soft)",
          color: "var(--color-liturgical)",
        }}
      >
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="font-editorial mt-3 text-2xl font-semibold">{title}</h2>
      <p
        className="mt-1.5 max-w-lg text-sm leading-relaxed"
        style={{ color: "var(--color-text-muted)" }}
      >
        {description}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {actions.map((action, idx) => (
          <Link
            key={action.href}
            href={action.href}
            className={cn(
              "rounded-lg px-4 py-2 text-xs font-medium",
              idx === 0 ? "veritas-btn-primary" : "veritas-btn-secondary"
            )}
          >
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
