"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Info,
  Sparkles,
} from "lucide-react";
import type {
  DailyLiturgyBundle,
  ReadingTabId,
} from "@/services/daily-liturgy";
import { VeritasTabs, type VeritasTabItem } from "@/components/ui/veritas-controls";
import { parseIsoDateParts, shiftIsoDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface WeekStripDay {
  dateIso: string;
  weekdayShort: string;
  dayNumber: number;
  isSelected: boolean;
  isToday: boolean;
}

interface LiturgyReaderClientProps {
  bundle: DailyLiturgyBundle;
  todayIso: string;
  weekDays: WeekStripDay[];
}

export function LiturgyReaderClient({
  bundle,
  todayIso,
  weekDays,
}: LiturgyReaderClientProps) {
  const [activeTab, setActiveTab] = useState<ReadingTabId>("primeira");

  const tabs: VeritasTabItem<ReadingTabId>[] = useMemo(() => {
    const list: VeritasTabItem<ReadingTabId>[] = [
      { id: "primeira", label: "1ª leitura" },
      { id: "salmo", label: "Salmo" },
    ];
    if (bundle.readings.segunda) {
      list.push({ id: "segunda", label: "2ª leitura" });
    }
    list.push({ id: "evangelho", label: "Evangelho" });
    return list;
  }, [bundle.readings.segunda]);

  const effectiveTab: ReadingTabId =
    activeTab === "segunda" && !bundle.readings.segunda
      ? "primeira"
      : activeTab;

  const currentReading =
    effectiveTab === "segunda"
      ? bundle.readings.segunda ?? bundle.readings.primeira
      : bundle.readings[effectiveTab];

  const prevWeekIso = shiftIsoDate(bundle.dateIso, -7);
  const nextWeekIso = shiftIsoDate(bundle.dateIso, 7);
  const tomorrowIso = shiftIsoDate(bundle.dateIso, 1);
  const isToday = bundle.dateIso === todayIso;

  return (
    <div className="mx-auto w-full max-w-[740px] space-y-7 pb-10">
      {/* Cabeçalho discreto com retorno */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/inicio"
            className="veritas-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Voltar ao Início</span>
          </Link>

          {!isToday && (
            <Link
              href={`/liturgia?data=${todayIso}`}
              className="veritas-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Ir para hoje</span>
            </Link>
          )}
        </div>

        <div className="space-y-1">
          <p
            className="veritas-eyebrow"
            style={{ color: "var(--color-liturgical)" }}
          >
            Liturgia Diária · Calendário Brasileiro (CNBB)
          </p>
          <h1 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
            Leituras da missa
          </h1>
          <p
            className="text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            As leituras da missa do dia, na ordem em que são proclamadas pela
            Igreja.
          </p>
        </div>
      </header>

      {/* Navegação horizontal entre datas da semana */}
      <nav
        aria-label="Navegação por datas da liturgia"
        className="veritas-card p-3 sm:p-4"
      >
        <div className="flex items-center justify-between gap-1.5">
          <Link
            href={`/liturgia?data=${prevWeekIso}`}
            aria-label="Semana anterior"
            className="veritas-btn-ghost flex h-10 w-9 shrink-0 items-center justify-center p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>

          <div className="grid flex-1 grid-cols-7 gap-1">
            {weekDays.map((d) => (
              <Link
                key={d.dateIso}
                href={`/liturgia?data=${d.dateIso}`}
                aria-current={d.isSelected ? "date" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center transition-all",
                  d.isSelected ? "font-semibold" : "hover:bg-[var(--color-surface-elevated)]"
                )}
                style={
                  d.isSelected
                    ? {
                        backgroundColor: "var(--color-liturgical-soft)",
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical)",
                      }
                    : {
                        backgroundColor: "transparent",
                        borderColor: "transparent",
                        color: "var(--color-text)",
                      }
                }
              >
                <span
                  className="text-[10px] uppercase tracking-wider"
                  style={{
                    color: d.isSelected
                      ? "var(--color-liturgical)"
                      : "var(--color-text-muted)",
                  }}
                >
                  {d.weekdayShort}
                </span>
                <span className="mt-0.5 text-sm">{d.dayNumber}</span>
                {d.isToday && (
                  <span
                    className="mt-0.5 h-1 w-1 rounded-full"
                    style={{ backgroundColor: "var(--color-liturgical)" }}
                    aria-label="Hoje"
                  />
                )}
              </Link>
            ))}
          </div>

          <Link
            href={`/liturgia?data=${nextWeekIso}`}
            aria-label="Próxima semana"
            className="veritas-btn-ghost flex h-10 w-9 shrink-0 items-center justify-center p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Identificação da celebração e cor litúrgica */}
      <section
        aria-label="Celebração e tempo litúrgico"
        className="veritas-card space-y-3 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 font-medium">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: "var(--color-liturgical)" }}
              aria-hidden="true"
            />
            <span style={{ color: "var(--color-liturgical)" }}>
              Cor do dia: {bundle.liturgy.colorName}
            </span>
          </span>
          <span className="capitalize" style={{ color: "var(--color-text-muted)" }}>
            {bundle.liturgy.formattedDate} · {bundle.lectionaryCycleLabel}
          </span>
        </div>

        <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
          {bundle.liturgicalWeekLabel}
        </h2>

        {bundle.liturgy.celebrationName &&
          bundle.liturgy.celebrationName !== bundle.liturgicalWeekLabel && (
            <p
              className="text-sm font-medium"
              style={{ color: "var(--color-liturgical)" }}
            >
              {bundle.liturgy.celebrationName} ({bundle.liturgy.celebrationRank})
            </p>
          )}

        {bundle.saintHighlight && (
          <div
            className="flex items-start gap-2.5 border-t pt-3 text-xs"
            style={{
              borderColor: "var(--color-hairline)",
              color: "var(--color-text-muted)",
            }}
          >
            <Sparkles
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <span>
              <strong className="text-[var(--color-text)]">
                {bundle.saintHighlight.name}:
              </strong>{" "}
              {bundle.saintHighlight.subtitle}
            </span>
          </div>
        )}
      </section>

      {/* Abas acessíveis de leitura */}
      <div className="space-y-4">
        <VeritasTabs
          tabs={tabs}
          activeId={effectiveTab}
          onChange={setActiveTab}
          ariaLabel="Leituras da Santa Missa"
        />

        {/* Painel da leitura selecionada */}
        <article
          role="tabpanel"
          aria-label={currentReading.label}
          className="veritas-card space-y-5 p-6 sm:p-8"
        >
          <div className="space-y-1.5">
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              {currentReading.label}
            </p>
            <h3 className="font-editorial text-3xl font-normal">
              {currentReading.reference ?? "Referência no Lecionário Oficial"}
            </h3>
            <p
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              {currentReading.referenceNote}
            </p>
          </div>

          {/* Estado transparente de texto protegido / indisponível localmente */}
          <div
            className="rounded-xl border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-hairline)",
            }}
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: "var(--color-liturgical)" }}
              />
              <div className="space-y-1.5 text-xs leading-relaxed sm:text-[13px]">
                <p className="font-semibold text-[var(--color-text)]">
                  Texto integral autorizado disponível nos canais oficiais
                </p>
                <p style={{ color: "var(--color-text-muted)" }}>
                  {currentReading.fullTextUnavailableReason}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {bundle.officialSources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="veritas-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 text-xs"
                >
                  <span>{src.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Reflexão complementar do tempo litúrgico */}
          <div
            className="space-y-2 border-t pt-5"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <p className="veritas-eyebrow">Reflexão Litúrgica do Tempo</p>
            <p className="font-reading text-[15px] leading-relaxed">
              {bundle.complementaryReflection}
            </p>
          </div>

          {/* Estado transparente sobre Homilia */}
          <div
            className="space-y-1 border-t pt-4 text-xs"
            style={{
              borderColor: "var(--color-hairline)",
              color: "var(--color-text-muted)",
            }}
          >
            <p className="font-semibold text-[var(--color-text)]">
              Homilia do dia
            </p>
            <p className="leading-relaxed">{bundle.homilyStatus.note}</p>
          </div>
        </article>
      </div>

      {/* Links úteis de continuidade */}
      <footer className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/biblioteca/DOC-0099"
          className="veritas-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
        >
          <BookOpen className="h-4 w-4" />
          <span>Bíblia Sagrada no Acervo Veritas</span>
        </Link>

        <Link
          href={`/liturgia?data=${tomorrowIso}`}
          className="veritas-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs"
        >
          <span>Ver as leituras de amanhã</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </footer>
    </div>
  );
}
