"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  HeartHandshake,
  History,
  Sparkles,
} from "lucide-react";
import type { DailyTriadBundle } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import { BibliographicReferences } from "@/components/ui/bibliographic-references";
import { shiftIsoDate } from "@/lib/utils";

interface HistoryEntry {
  dateIso: string;
  formattedDate: string;
  seasonName: string;
  curiosityTitle: string;
  studyTitle: string;
  prayerTitle: string;
}

export function DailyFormationView({
  bundle,
  history,
  isToday,
}: {
  bundle: DailyTriadBundle;
  history: HistoryEntry[];
  isToday: boolean;
}) {
  const { preferences, recordFormationVisit } = useVeritas();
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

  return (
    <div className="space-y-8">
      {/* Composição Editorial — Museu de Arte Sacra (compacta para não empurrar os 3 pilares!) */}
      <section className="veritas-surface overflow-hidden rounded-2xl">
        <div className="grid gap-0 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="veritas-liturgical-badge rounded-full px-3 py-1 font-medium">
                  {bundle.liturgy.seasonName} · Cor {bundle.liturgy.colorName}
                </span>
                <span
                  className="capitalize"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {bundle.liturgy.formattedDate}
                </span>
              </div>

              <h1 className="font-editorial mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                {greeting}, {preferences.displayName}.
              </h1>

              {bundle.liturgy.celebrationName ? (
                <p
                  className="mt-2 text-sm font-medium"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {bundle.liturgy.celebrationName}
                </p>
              ) : (
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {bundle.liturgy.liturgicalNote}
                </p>
              )}
            </div>

            {/* Navegação de dias e acessos rápidos discretos */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex items-center gap-2">
                <Link
                  href={`/inicio?data=${prevDate}`}
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs"
                  aria-label="Formação do dia anterior"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </Link>
                {!isToday && (
                  <Link
                    href="/inicio"
                    className="veritas-btn-primary rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    Hoje
                  </Link>
                )}
                <Link
                  href={`/inicio?data=${nextDate}`}
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs"
                  aria-label="Formação do dia seguinte"
                >
                  Seguinte
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
                <span
                  className="ml-1 text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Dia {bundle.dayOfYear} de {bundle.totalAvailableDays}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                <History className="h-3.5 w-3.5" />
                {showHistory ? "Ocultar histórico" : "Formações anteriores"}
              </button>
            </div>
          </div>

          {/* Obra de Arte Sacra com crédito discreto */}
          <figure className="relative min-h-[210px] lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bundle.liturgy.heroArtwork.src}
              alt={bundle.liturgy.heroArtwork.alt}
              className="sacred-artwork-img h-full w-full object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 py-3 text-[11px] text-[#F2EBDD]">
              <span className="font-medium">{bundle.liturgy.heroArtwork.title}</span>
              <span className="block opacity-80">
                {bundle.liturgy.heroArtwork.credit}
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Histórico rápido expansível */}
      {showHistory && (
        <section
          aria-label="Histórico recente de formações"
          className="veritas-surface rounded-xl p-5"
        >
          <h2 className="font-editorial text-xl font-semibold">
            Formações dos últimos dias
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((h) => (
              <Link
                key={h.dateIso}
                href={`/inicio?data=${h.dateIso}`}
                className="rounded-lg border p-3 text-xs transition-colors hover:border-[var(--color-liturgical)] hover:bg-[var(--color-liturgical-soft)]"
                style={{ borderColor: "var(--color-border)" }}
              >
                <p className="font-medium capitalize">{h.formattedDate}</p>
                <p
                  className="mt-1 line-clamp-1"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {h.curiosityTitle}
                </p>
                <p
                  className="mt-0.5 line-clamp-1"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {h.studyTitle}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* OS TRÊS PILARES DA FORMAÇÃO DIÁRIA */}
      <section aria-label="Os três pilares da formação diária" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p
              className="font-ceremonial text-xs tracking-[0.2em] uppercase"
              style={{ color: "var(--color-liturgical)" }}
            >
              Formação Diária
            </p>
            <h2 className="font-editorial text-2xl font-semibold sm:text-3xl">
              Os Três Pilares de Hoje
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              href="/rosario"
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Santo Rosário
            </Link>
            <Link
              href="/exame-de-consciencia"
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5"
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              Exame de Consciência
            </Link>
            <Link
              href="/catecismos/365-dias"
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Catecismo 365 Dias
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* PILAR 1 — CURIOSIDADE CATÓLICA */}
          <article className="veritas-surface flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                  Pilar I · Curiosidade Católica
                </span>
                <span
                  className="text-[11px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {bundle.curiosity.category}
                </span>
              </div>

              <h3 className="font-editorial mt-3 text-2xl font-semibold leading-snug">
                {bundle.curiosity.title}
              </h3>

              <p className="font-reading mt-3 text-sm">
                {bundle.curiosity.original_summary}
              </p>

              {expandedPillar === "curiosity" && (
                <div
                  className="mt-4 space-y-3 border-t pt-4 text-sm"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                      Contextualização histórica
                    </p>
                    <p className="mt-1 leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
                      {bundle.curiosity.contextualization}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                      Aprofundamento sugerido
                    </p>
                    <p className="mt-1 text-xs" style={{ color: "var(--color-text-muted)" }}>
                      {bundle.curiosity.deepening_suggestion}
                    </p>
                  </div>
                  <p className="text-xs italic" style={{ color: "var(--color-text-muted)" }}>
                    Arte sacra associada: {bundle.curiosity.sacred_art_suggestion}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-3 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              <div
                className="flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                <Link
                  href={`/biblioteca/${bundle.curiosity.source_doc_id}`}
                  className="underline hover:opacity-80"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {bundle.curiosity.source_title} ({bundle.curiosity.source_doc_id}, pp.{" "}
                  {bundle.curiosity.digital_pages.join(", ")})
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPillar(
                      expandedPillar === "curiosity" ? null : "curiosity"
                    )
                  }
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  {expandedPillar === "curiosity"
                    ? "Recolher detalhes"
                    : "Ler explicação completa"}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      expandedPillar === "curiosity" ? "rotate-180" : ""
                    }`}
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

          {/* PILAR 2 — ESTUDO E MEDITAÇÃO */}
          <article className="veritas-surface flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                  Pilar II · Estudo e Meditação
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  <Clock className="h-3 w-3" />
                  {bundle.study.estimated_minutes} min · {bundle.study.difficulty_level}
                </span>
              </div>

              <h3 className="font-editorial mt-3 text-2xl font-semibold leading-snug">
                {bundle.study.title}
              </h3>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Fonte: {bundle.study.primary_source_title} ({bundle.study.primary_source_author}) ·{" "}
                {bundle.study.biblical_reference}
              </p>

              <div className="mt-3 space-y-2.5">
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
                    Ensinamento da Fonte Primária
                  </p>
                  <p className="font-reading mt-1 text-sm">
                    {bundle.study.source_teaching_explanation}
                  </p>
                </div>

                {expandedPillar === "study" && (
                  <>
                    <div
                      className="rounded-lg border p-3"
                      style={{
                        borderColor: "var(--color-liturgical-border)",
                        backgroundColor: "var(--color-liturgical-soft)",
                      }}
                    >
                      <p
                        className="text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        Meditação Editorial Original (Veritas)
                      </p>
                      <p className="font-reading mt-1 text-sm italic">
                        {bundle.study.original_meditation}
                      </p>
                    </div>

                    <div className="text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                        Aplicação prática
                      </p>
                      <p className="mt-1" style={{ color: "var(--color-text-muted)" }}>
                        {bundle.study.practical_application}
                      </p>
                    </div>

                    {bundle.study.reflection_questions.length > 0 && (
                      <div className="text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                          Perguntas para reflexão
                        </p>
                        <ul
                          className="mt-1 list-disc space-y-1 pl-4 text-xs"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {bundle.study.reflection_questions.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPillar(
                      expandedPillar === "study" ? null : "study"
                    )
                  }
                  className="veritas-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  {expandedPillar === "study"
                    ? "Recolher meditação"
                    : "Meditar e refletir"}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      expandedPillar === "study" ? "rotate-180" : ""
                    }`}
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

          {/* PILAR 3 — ORAÇÃO DO DIA */}
          <article className="veritas-surface flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                  Pilar III · Oração do Dia
                </span>
                <span
                  className="text-[11px] uppercase"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {bundle.dailyPrayer.language === "la" ? "Latim" : "Português"}
                </span>
              </div>

              <h3 className="font-editorial mt-3 text-2xl font-semibold leading-snug">
                {bundle.dailyPrayer.title}
              </h3>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {bundle.dailyPrayer.category} · {bundle.dailyPrayer.author_or_attribution}
              </p>

              <p className="font-reading mt-3 text-sm">
                Esta proposta diária integra a tradição orante verificada no acervo documental do Veritas (
                <strong>{bundle.dailyPrayer.source_doc_id}</strong>, p. digital{" "}
                {bundle.dailyPrayer.digital_page}).
                {bundle.dailyPrayer.liturgical_season
                  ? ` Indicada especialmente para: ${bundle.dailyPrayer.liturgical_season}.`
                  : ""}
              </p>

              {expandedPillar === "prayer" && (
                <div
                  className="mt-4 space-y-2 border-t pt-4 text-xs"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  <p>
                    <strong>Referência de catálogo:</strong>{" "}
                    {bundle.dailyPrayer.prayer_ref_id}
                  </p>
                  <p>
                    <strong>Situação editorial:</strong>{" "}
                    {bundle.dailyPrayer.usage_rights_status.replaceAll("_", " ")}. Por respeito rigoroso aos direitos autorais de traduções comerciais, o texto integral protegido não é reproduzido automaticamente na web pública.
                  </p>
                  <Link
                    href="/oracoes"
                    className="inline-block font-medium underline"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    Abrir na Central de Orações e Devoções →
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-3 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPillar(
                      expandedPillar === "prayer" ? null : "prayer"
                    )
                  }
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  {expandedPillar === "prayer"
                    ? "Recolher contexto"
                    : "Contexto e fonte"}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      expandedPillar === "prayer" ? "rotate-180" : ""
                    }`}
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
                <Link
                  href={`/biblioteca/${bundle.dailyPrayer.source_doc_id}`}
                  className="text-xs underline hover:opacity-80"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Fonte ({bundle.dailyPrayer.source_doc_id})
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Santo em Destaque (discreto) + Referências consolidadas do dia */}
      <div className="grid gap-6 lg:grid-cols-12">
        {bundle.saintOfTheDay && (
          <aside className="veritas-surface flex flex-col justify-between rounded-xl p-5 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium" style={{ color: "var(--color-liturgical)" }}>
                <Crown className="h-4 w-4" />
                <span>Testemunho dos Santos</span>
              </div>
              <h3 className="font-editorial mt-2 text-2xl font-semibold">
                {bundle.saintOfTheDay.primary_name}
              </h3>
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {bundle.saintOfTheDay.ecclesiastical_category} · Memória:{" "}
                {bundle.saintOfTheDay.feast_day}
              </p>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
                {bundle.saintOfTheDay.biography_summary}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3" style={{ borderColor: "var(--color-border)" }}>
              <Link
                href={`/santos/${bundle.saintOfTheDay.saint_id}`}
                className="text-xs font-medium underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                Ler biografia completa →
              </Link>
              <Link
                href="/santos"
                className="text-xs hover:underline"
                style={{ color: "var(--color-text-muted)" }}
              >
                Ver 75 santos
              </Link>
            </div>
          </aside>
        )}

        <div className={bundle.saintOfTheDay ? "lg:col-span-7" : "lg:col-span-12"}>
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
      </div>

      {/* Nota discreta sobre determinação da data */}
      <div
        className="flex items-center gap-2 text-xs"
        style={{ color: "var(--color-text-muted)" }}
      >
        <CalendarDays className="h-3.5 w-3.5" />
        <span>
          Publicação determinística sincronizada pelo fuso {preferences.timezone} · Cobertura validada: 365/365 dias da tríade.
        </span>
      </div>
    </div>
  );
}
