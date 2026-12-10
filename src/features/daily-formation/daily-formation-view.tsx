"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { DailyTriadBundle } from "@/types/veritas";
import type { DailyLiturgyBundle } from "@/services/daily-liturgy";
import type { MonthlySacredArtInfo } from "@/services/monthly-sacred-art";
import { useVeritas } from "@/components/providers/veritas-provider";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import { BibliographicReferences } from "@/components/ui/bibliographic-references";
import { DailyLiturgySummary } from "@/components/liturgy/daily-liturgy-summary";
import { MonthlyDevotionCard } from "@/components/sacred-art/monthly-devotion-card";
import { shiftIsoDate } from "@/lib/utils";

interface HistoryEntry {
  dateIso: string;
  formattedDate: string;
  seasonName: string;
  curiosityTitle: string;
  studyTitle: string;
  prayerTitle: string;
}

const QUICK_ROOMS = [
  {
    numeral: "I",
    title: "Santo Rosário",
    subtitle: "Mistérios meditados em ritmo contemplativo",
    href: "/rosario",
  },
  {
    numeral: "II",
    title: "Exame de Consciência",
    subtitle: "Reflexão privada e volátil à luz do CIC",
    href: "/exame-de-consciencia",
  },
  {
    numeral: "III",
    title: "Catecismo 365 Dias",
    subtitle: "Percurso diário pela doutrina católica",
    href: "/catecismos/365-dias",
  },
] as const;

export function DailyFormationView({
  bundle,
  history,
  isToday,
  dailyLiturgy,
  monthlyArt,
}: {
  bundle: DailyTriadBundle;
  history: HistoryEntry[];
  isToday: boolean;
  dailyLiturgy: DailyLiturgyBundle;
  monthlyArt: MonthlySacredArtInfo;
}) {
  const {
    preferences,
    readingProgress,
    catechismPlans,
    recordFormationVisit,
  } = useVeritas();
  const [expandedPillar, setExpandedPillar] = useState<
    "curiosity" | "study" | "prayer" | null
  >(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    recordFormationVisit(bundle.dateIso);
  }, [bundle.dateIso, recordFormationVisit]);

  const prevDate = shiftIsoDate(bundle.dateIso, -1);
  const nextDate = shiftIsoDate(bundle.dateIso, 1);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  })();

  // Continuidade silenciosa: última leitura registrada ou plano de catecismo ativo
  const latestReading = useMemo(() => {
    const entries = Object.values(readingProgress);
    if (entries.length === 0) return null;
    return entries.sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))[0];
  }, [readingProgress]);

  const activePlan = useMemo(() => {
    const entries = Object.values(catechismPlans).filter(
      (p) => !p.isPaused && p.completedDays.length > 0
    );
    return entries[0] ?? null;
  }, [catechismPlans]);

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* ===================================================================
          1. HERO EDITORIAL — MUSEU DE ARTE SACRA (SEM CAIXA EXTERNA)
         =================================================================== */}
      <section aria-label="Abertura litúrgica e obra do tempo" className="space-y-8">
        {/* Linha superior de curadoria e navegação entre dias */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 text-xs"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--color-liturgical)" }}
            />
            <span
              className="tracking-[0.16em] uppercase"
              style={{ color: "var(--color-liturgical)" }}
            >
              {bundle.liturgy.seasonName}
            </span>
            <span className="opacity-30">·</span>
            <span style={{ color: "var(--color-text-muted)" }}>
              Cor {bundle.liturgy.colorName}
            </span>
            <span className="hidden opacity-30 sm:inline">·</span>
            <span
              className="hidden capitalize sm:inline"
              style={{ color: "var(--color-text-muted)" }}
            >
              {bundle.liturgy.formattedDate}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-3 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <Link
              href={`/inicio?data=${prevDate}`}
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--color-text)]"
              aria-label="Formação do dia anterior"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Anterior</span>
            </Link>

            <span className="opacity-35">·</span>

            <span className="tabular-nums">
              Dia {bundle.dayOfYear} / {bundle.totalAvailableDays}
            </span>

            {!isToday && (
              <>
                <span className="opacity-35">·</span>
                <Link
                  href="/inicio"
                  className="font-medium underline underline-offset-4"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Hoje
                </Link>
              </>
            )}

            <span className="opacity-35">·</span>

            <Link
              href={`/inicio?data=${nextDate}`}
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--color-text)]"
              aria-label="Formação do dia seguinte"
            >
              <span>Seguinte</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>

            <span className="hidden opacity-35 sm:inline">|</span>

            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="transition-colors hover:text-[var(--color-text)]"
              style={{
                color: showHistory
                  ? "var(--color-liturgical)"
                  : "var(--color-text-muted)",
              }}
            >
              {showHistory ? "Ocultar arquivo" : "Dias anteriores"}
            </button>
          </div>
        </div>

        {/* Histórico discreto expansível em lista de catálogo */}
        {showHistory && (
          <div
            aria-label="Histórico recente de formações"
            className="border-b pb-8"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <p className="veritas-eyebrow mb-4">Arquivo recente</p>
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((h) => (
                <Link
                  key={h.dateIso}
                  href={`/inicio?data=${h.dateIso}`}
                  className="group border-l pl-3.5 transition-colors hover:border-[var(--color-liturgical)]"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <p className="text-[11px] capitalize tracking-wide opacity-75">
                    {h.formattedDate}
                  </p>
                  <p className="font-editorial mt-0.5 line-clamp-1 text-base font-medium transition-colors group-hover:text-[var(--color-liturgical)]">
                    {h.curiosityTitle}
                  </p>
                  <p
                    className="line-clamp-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {h.studyTitle}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Composição tipográfica principal */}
        <div className="max-w-3xl space-y-4 pt-2">
          <h1 className="font-editorial text-4xl font-normal leading-[1.06] tracking-[-0.02em] sm:text-5xl lg:text-[3.5rem]">
            {greeting}, {preferences.displayName}.
          </h1>

          {bundle.liturgy.celebrationName ? (
            <p
              className="font-reading text-base italic sm:text-lg"
              style={{ color: "var(--color-liturgical)" }}
            >
              {bundle.liturgy.celebrationName}
            </p>
          ) : (
            <p
              className="font-reading max-w-2xl text-base leading-relaxed sm:text-[1.0625rem]"
              style={{ color: "var(--color-text-muted)" }}
            >
              {bundle.liturgy.liturgicalNote}
            </p>
          )}
        </div>

        {/* Prancha de Arte Sacra em destaque generoso — legenda museológica abaixo */}
        <figure className="space-y-3">
          <div
            className="overflow-hidden rounded-[2px] border"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bundle.liturgy.heroArtwork.src}
              alt={bundle.liturgy.heroArtwork.alt}
              className="sacred-artwork-img aspect-[16/10] w-full object-cover sm:aspect-[21/9]"
            />
          </div>
          <figcaption
            className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <span className="font-editorial text-[15px] italic">
              {bundle.liturgy.heroArtwork.title}
            </span>
            <span className="text-[11px] tracking-wide opacity-80">
              {bundle.liturgy.heroArtwork.credit}
            </span>
          </figcaption>
        </figure>
      </section>

      {/* ===================================================================
          2. ACESSOS RÁPIDOS — BOTÕES DE CAMINHO CONTEMPLATIVO
         =================================================================== */}
      <section aria-label="Caminhos contemplativos">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {QUICK_ROOMS.map((room) => (
            <Link
              key={room.href}
              href={room.href}
              className="veritas-option-btn group flex items-center justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span
                    className="font-editorial text-xs italic"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {room.numeral}.
                  </span>
                  <span className="font-editorial text-xl font-medium transition-colors group-hover:text-[var(--color-liturgical)]">
                    {room.title}
                  </span>
                </div>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {room.subtitle}
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 opacity-50 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                strokeWidth={1.75}
                style={{ color: "var(--color-liturgical)" }}
              />
            </Link>
          ))}
        </div>
      </section>

      {/* ===================================================================
          3. FORMAÇÃO DIÁRIA — TRÍPTICO EDITORIAL ABERTO (SEM CARDS PESADOS)
         =================================================================== */}
      <section
        aria-label="Os três pilares da formação diária"
        className="space-y-10"
      >
        <div
          className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <div>
            <p className="veritas-eyebrow">Formação Diária</p>
            <h2 className="font-editorial mt-1.5 text-3xl font-normal sm:text-4xl">
              Os Três Pilares de Hoje
            </h2>
          </div>
          <p
            className="text-xs italic"
            style={{ color: "var(--color-text-muted)" }}
          >
            Leitura, meditação e oração — um ritmo diário de contemplação
          </p>
        </div>

        <div
          className="grid divide-y lg:grid-cols-3 lg:divide-x lg:divide-y-0"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          {/* PILAR I — CURIOSIDADE CATÓLICA */}
          <article
            className="flex flex-col justify-between py-8 first:pt-0 lg:py-0 lg:pr-8"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div>
              <div className="flex items-baseline justify-between gap-2 text-[11px]">
                <span
                  className="tracking-[0.14em] uppercase"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Pilar I · Curiosidade Católica
                </span>
                <span style={{ color: "var(--color-text-muted)" }}>
                  {bundle.curiosity.category}
                </span>
              </div>

              <h3 className="font-editorial mt-4 text-[1.75rem] font-normal leading-[1.18]">
                {bundle.curiosity.title}
              </h3>

              <p
                className="font-reading mt-4 text-[15px]"
                style={{ color: "var(--color-text)" }}
              >
                {bundle.curiosity.original_summary}
              </p>

              {expandedPillar === "curiosity" && (
                <div
                  className="mt-6 space-y-4 border-l pl-4 text-sm"
                  style={{ borderColor: "var(--color-liturgical-border)" }}
                >
                  <div>
                    <p className="veritas-eyebrow">Contextualização histórica</p>
                    <p
                      className="font-reading mt-1.5 text-sm"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {bundle.curiosity.contextualization}
                    </p>
                  </div>
                  <div>
                    <p className="veritas-eyebrow">Aprofundamento sugerido</p>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {bundle.curiosity.deepening_suggestion}
                    </p>
                  </div>
                  <p
                    className="font-editorial text-sm italic"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Arte sacra associada: {bundle.curiosity.sacred_art_suggestion}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-4">
              <p
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                <Link
                  href={`/biblioteca/${bundle.curiosity.source_doc_id}`}
                  className="veritas-editorial-link"
                >
                  {bundle.curiosity.source_title} ({bundle.curiosity.source_doc_id}
                  , pp. {bundle.curiosity.digital_pages.join(", ")})
                </Link>
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPillar(
                      expandedPillar === "curiosity" ? null : "curiosity"
                    )
                  }
                  className="veritas-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
                >
                  <span>
                    {expandedPillar === "curiosity"
                      ? "Recolher detalhes"
                      : "Ler explicação completa"}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      expandedPillar === "curiosity" ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                <FavoriteButton
                  compact
                  entityType="curiosity"
                  entityCode={bundle.curiosity.curiosity_id}
                  title={bundle.curiosity.title}
                  href={`/inicio?data=${bundle.dateIso}`}
                  subtitle={bundle.curiosity.category}
                />
                <CompletionToggleButton
                  completionKey={`curiosity:${bundle.curiosity.curiosity_id}`}
                  labelPending="Lida"
                  labelDone="Lida"
                />
              </div>
            </div>
          </article>

          {/* PILAR II — ESTUDO E MEDITAÇÃO */}
          <article
            className="flex flex-col justify-between py-8 lg:px-8 lg:py-0"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div>
              <div className="flex items-baseline justify-between gap-2 text-[11px]">
                <span
                  className="tracking-[0.14em] uppercase"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Pilar II · Estudo e Meditação
                </span>
                <span style={{ color: "var(--color-text-muted)" }}>
                  {bundle.study.estimated_minutes} min ·{" "}
                  {bundle.study.difficulty_level}
                </span>
              </div>

              <h3 className="font-editorial mt-4 text-[1.75rem] font-normal leading-[1.18]">
                {bundle.study.title}
              </h3>

              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                {bundle.study.primary_source_title} (
                {bundle.study.primary_source_author}) ·{" "}
                {bundle.study.biblical_reference}
              </p>

              <div className="mt-4 space-y-4">
                <p className="font-reading text-[15px]">
                  {bundle.study.source_teaching_explanation}
                </p>

                {expandedPillar === "study" && (
                  <div className="space-y-5 pt-2">
                    <blockquote
                      className="border-l-2 pl-4"
                      style={{ borderColor: "var(--color-liturgical)" }}
                    >
                      <p
                        className="veritas-eyebrow"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        Meditação Editorial
                      </p>
                      <p className="font-reading mt-1.5 text-sm italic">
                        {bundle.study.original_meditation}
                      </p>
                    </blockquote>

                    <div>
                      <p className="veritas-eyebrow">Aplicação prática</p>
                      <p
                        className="mt-1.5 text-xs leading-relaxed"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {bundle.study.practical_application}
                      </p>
                    </div>

                    {bundle.study.reflection_questions.length > 0 && (
                      <div>
                        <p className="veritas-eyebrow">
                          Perguntas para reflexão
                        </p>
                        <ul
                          className="mt-2 space-y-1.5 text-xs leading-relaxed"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {bundle.study.reflection_questions.map((q, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="opacity-45">—</span>
                              <span>{q}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPillar(
                      expandedPillar === "study" ? null : "study"
                    )
                  }
                  className="veritas-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
                >
                  <span>
                    {expandedPillar === "study"
                      ? "Recolher meditação"
                      : "Meditar e refletir"}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      expandedPillar === "study" ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                <FavoriteButton
                  compact
                  entityType="study"
                  entityCode={bundle.study.study_id}
                  title={bundle.study.title}
                  href={`/inicio?data=${bundle.dateIso}`}
                  subtitle={bundle.study.primary_source_author}
                />
                <CompletionToggleButton
                  completionKey={`study:${bundle.study.study_id}`}
                  labelPending="Concluir"
                  labelDone="Estudado"
                />
              </div>
            </div>
          </article>

          {/* PILAR III — ORAÇÃO DO DIA */}
          <article
            className="flex flex-col justify-between py-8 last:pb-0 lg:py-0 lg:pl-8"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div>
              <div className="flex items-baseline justify-between gap-2 text-[11px]">
                <span
                  className="tracking-[0.14em] uppercase"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Pilar III · Oração do Dia
                </span>
                <span style={{ color: "var(--color-text-muted)" }}>
                  {bundle.dailyPrayer.language === "la" ? "Latim" : "Português"}
                </span>
              </div>

              <h3 className="font-editorial mt-4 text-[1.75rem] font-normal leading-[1.18]">
                {bundle.dailyPrayer.title}
              </h3>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {bundle.dailyPrayer.category} ·{" "}
                {bundle.dailyPrayer.author_or_attribution}
              </p>

              <p className="font-reading mt-4 text-[15px]">
                Proposta diária pertencente à tradição orante verificada no
                acervo do Veritas ({bundle.dailyPrayer.source_doc_id}, p.
                digital {bundle.dailyPrayer.digital_page}).
                {bundle.dailyPrayer.liturgical_season
                  ? ` Recomendada especialmente para ${bundle.dailyPrayer.liturgical_season}.`
                  : ""}
              </p>

              {expandedPillar === "prayer" && (
                <div
                  className="mt-6 space-y-2.5 border-l pl-4 text-xs leading-relaxed"
                  style={{
                    borderColor: "var(--color-liturgical-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  <p>
                    <strong className="font-medium text-[var(--color-text)]">
                      Catálogo:
                    </strong>{" "}
                    {bundle.dailyPrayer.prayer_ref_id}
                  </p>
                  <p>
                    <strong className="font-medium text-[var(--color-text)]">
                      Nota editorial:
                    </strong>{" "}
                    {bundle.dailyPrayer.usage_rights_status.replaceAll("_", " ")}
                    . Por respeito aos direitos autorais de compilações
                    comerciais, o texto integral protegido não é reproduzido na
                    web pública.
                  </p>
                  <Link
                    href="/oracoes"
                    className="veritas-editorial-link inline-block pt-1"
                  >
                    Abrir na Central de Orações →
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-4">
              <p className="text-xs">
                <Link
                  href={`/biblioteca/${bundle.dailyPrayer.source_doc_id}`}
                  className="veritas-editorial-link"
                >
                  Ver obra fonte ({bundle.dailyPrayer.source_doc_id})
                </Link>
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPillar(
                      expandedPillar === "prayer" ? null : "prayer"
                    )
                  }
                  className="veritas-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
                >
                  <span>
                    {expandedPillar === "prayer"
                      ? "Recolher contexto"
                      : "Contexto e fonte"}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      expandedPillar === "prayer" ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                <FavoriteButton
                  compact
                  entityType="prayer"
                  entityCode={bundle.dailyPrayer.daily_prayer_id}
                  title={bundle.dailyPrayer.title}
                  href="/oracoes"
                  subtitle={bundle.dailyPrayer.category}
                />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ===================================================================
          3B. LITURGIA DO DIA (COMPACTA) E ARTE SACRA MENSAL
          Posicionada abaixo dos Três Pilares, preservando a Formação Diária
          como funcionalidade principal do Veritas.
         =================================================================== */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <DailyLiturgySummary dailyLiturgy={dailyLiturgy} />
        </div>
        <div className="lg:col-span-5">
          <MonthlyDevotionCard
            monthly={monthlyArt}
            seasonName={bundle.liturgy.seasonName}
            compact
          />
        </div>
      </div>

      {/* ===================================================================
          4. CONTEÚDO SECUNDÁRIO — CONTINUIDADE, SANTO DO DIA E FONTES
         =================================================================== */}
      {(latestReading || activePlan) && (
        <section
          aria-label="Continuidade de leitura"
          className="border-t pt-10"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <p className="veritas-eyebrow mb-4">Continuidade de leitura</p>
          <div className="grid gap-6 md:grid-cols-2">
            {latestReading && (
              <Link
                href={`/biblioteca/${latestReading.docCode}`}
                className="group flex items-baseline justify-between gap-4 border-l pl-4 transition-colors hover:border-[var(--color-liturgical)]"
                style={{ borderColor: "var(--color-border)" }}
              >
                <div className="min-w-0">
                  <p className="font-editorial text-xl font-medium transition-colors group-hover:text-[var(--color-liturgical)]">
                    {latestReading.title}
                  </p>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Página {latestReading.currentPage}
                    {latestReading.totalPages
                      ? ` de ${latestReading.totalPages}`
                      : ""}{" "}
                    · {latestReading.docCode}
                  </p>
                </div>
                <span className="veritas-editorial-link shrink-0 text-xs">
                  Retomar →
                </span>
              </Link>
            )}

            {activePlan && (
              <Link
                href={`/catecismos/365-dias?plano=${activePlan.planId}`}
                className="group flex items-baseline justify-between gap-4 border-l pl-4 transition-colors hover:border-[var(--color-liturgical)]"
                style={{ borderColor: "var(--color-border)" }}
              >
                <div className="min-w-0">
                  <p className="font-editorial text-xl font-medium transition-colors group-hover:text-[var(--color-liturgical)]">
                    Plano de Catecismo em andamento
                  </p>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {activePlan.completedDays.length} dias concluídos
                  </p>
                </div>
                <span className="veritas-editorial-link shrink-0 text-xs">
                  Continuar →
                </span>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Santo em destaque + Aparato bibliográfico */}
      <section
        aria-label="Testemunho dos santos e fontes verificadas"
        className="grid gap-12 border-t pt-12 lg:grid-cols-12"
        style={{ borderColor: "var(--color-hairline)" }}
      >
        {bundle.saintOfTheDay && (
          <aside className="flex flex-col justify-between space-y-6 lg:col-span-5">
            <div>
              <p
                className="veritas-eyebrow"
                style={{ color: "var(--color-liturgical)" }}
              >
                Testemunho dos Santos
              </p>
              <h3 className="font-editorial mt-2 text-3xl font-normal leading-tight">
                {bundle.saintOfTheDay.primary_name}
              </h3>
              <p
                className="mt-1.5 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {bundle.saintOfTheDay.ecclesiastical_category} · Memória:{" "}
                {bundle.saintOfTheDay.feast_day}
              </p>
              <p
                className="font-reading mt-5 text-[15px]"
                style={{ color: "var(--color-text-muted)" }}
              >
                {bundle.saintOfTheDay.biography_summary}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs">
              <Link
                href={`/santos/${bundle.saintOfTheDay.saint_id}`}
                className="veritas-editorial-link font-medium"
              >
                Ler biografia completa →
              </Link>
              <Link
                href="/santos"
                className="transition-colors hover:text-[var(--color-text)]"
                style={{ color: "var(--color-text-muted)" }}
              >
                Enciclopédia (75)
              </Link>
            </div>
          </aside>
        )}

        <div
          className={
            bundle.saintOfTheDay
              ? "lg:col-span-7 lg:border-l lg:pl-10"
              : "lg:col-span-12"
          }
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <BibliographicReferences
            heading="Fontes Verificadas da Formação de Hoje"
            references={[
              {
                docId: bundle.curiosity.source_doc_id,
                title: bundle.curiosity.source_title,
                pages: bundle.curiosity.digital_pages,
                printedPages: bundle.curiosity.printed_pages,
                section: `Pilar I · ${bundle.curiosity.category}`,
                classification: "Contextualização histórica",
              },
              {
                docId: bundle.study.primary_source_doc_id,
                title: bundle.study.primary_source_title,
                author: bundle.study.primary_source_author,
                pages: bundle.study.primary_source_digital_pages,
                printedPages: bundle.study.primary_source_printed_pages,
                authorityTier: bundle.study.primary_source_authority_tier,
                section: `Pilar II · ${bundle.study.original_context}`,
                classification:
                  bundle.study.primary_source_authority_tier === "A"
                    ? "Documento oficial"
                    : "Estudo teológico",
              },
              {
                docId: bundle.dailyPrayer.source_doc_id,
                title: bundle.dailyPrayer.title,
                author: bundle.dailyPrayer.author_or_attribution,
                pages: [bundle.dailyPrayer.digital_page],
                section: `Pilar III · ${bundle.dailyPrayer.category}`,
                classification: "Tradição devocional",
              },
            ]}
            editorialNote={bundle.study.content_separation_note}
          />
        </div>
      </section>

      {/* Nota discreta de sincronização */}
      <p
        className="text-[11px] tracking-wide opacity-70"
        style={{ color: "var(--color-text-muted)" }}
      >
        Publicação determinística sincronizada pelo fuso {preferences.timezone}{" "}
        · Cobertura integral 365/365 dias.
      </p>
    </div>
  );
}
