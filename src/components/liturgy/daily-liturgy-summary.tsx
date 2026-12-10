"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import type { DailyLiturgyBundle } from "@/services/daily-liturgy";

interface DailyLiturgySummaryProps {
  dailyLiturgy: DailyLiturgyBundle;
}

/**
 * Seção compacta de Liturgia do Dia na página inicial (posicionada abaixo dos 3 Pilares).
 * Organizada conforme a referência audiovisual, preservando a identidade visual do Veritas.
 */
export function DailyLiturgySummary({
  dailyLiturgy,
}: DailyLiturgySummaryProps) {
  const { liturgy, liturgicalWeekLabel, readings } =
    dailyLiturgy;

  const readingRows = [
    { label: "1ª leitura", ref: readings.primeira.reference },
    { label: "Salmo", ref: readings.salmo.reference },
    ...(readings.segunda
      ? [{ label: "2ª leitura", ref: readings.segunda.reference }]
      : []),
    { label: "Evangelho", ref: readings.evangelho.reference },
  ];

  return (
    <section aria-label="Liturgia do dia" className="veritas-card overflow-hidden">
      {/* Cabeçalho compacto com cor litúrgica discreta */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5 sm:px-6"
        style={{
          borderColor: "var(--color-hairline)",
          backgroundColor: "var(--color-surface-elevated)",
        }}
      >
        <span className="text-xs font-semibold tracking-wide">
          Liturgia do dia
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--color-liturgical)" }}
            aria-hidden="true"
          />
          <span style={{ color: "var(--color-liturgical)" }}>
            {liturgy.colorName.toLowerCase()}
          </span>
        </span>
      </div>

      {/* Data, semana litúrgica e leituras */}
      <div className="space-y-5 p-5 sm:p-6">
        <div className="space-y-1">
          <p
            className="text-xs capitalize"
            style={{ color: "var(--color-text-muted)" }}
          >
            {liturgy.formattedDate} · {dailyLiturgy.lectionaryCycleLabel}
          </p>
          <h2 className="font-editorial text-2xl font-normal leading-snug sm:text-3xl">
            {liturgicalWeekLabel}
          </h2>
          {liturgy.celebrationName &&
            liturgy.celebrationName !== liturgicalWeekLabel && (
              <p
                className="text-xs font-medium"
                style={{ color: "var(--color-liturgical)" }}
              >
                {liturgy.celebrationName}
              </p>
            )}
        </div>

        {/* Tabela limpa de referências das leituras */}
        <dl
          className="divide-y border-y text-sm"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          {readingRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-12 items-baseline gap-2 py-2.5"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <dt
                className="col-span-4 text-xs font-medium sm:col-span-3"
                style={{ color: "var(--color-text-muted)" }}
              >
                {row.label}:
              </dt>
              <dd className="col-span-8 font-medium sm:col-span-9">
                {row.ref ?? (
                  <span
                    className="text-xs font-normal italic"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Consulte a liturgia oficial do dia
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>

        {/* Botão claro para abrir a página completa da liturgia */}
        <Link
          href={`/liturgia?data=${dailyLiturgy.dateIso}`}
          className="veritas-option-btn group flex items-center justify-between gap-4 px-4 py-3.5"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--color-liturgical-soft)",
                color: "var(--color-liturgical)",
              }}
              aria-hidden="true"
            >
              <BookOpenCheck className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <span className="block text-sm font-semibold group-hover:text-[var(--color-liturgical)]">
                Ver a liturgia completa
              </span>
              <span
                className="block text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {dailyLiturgy.hasSecondReading
                  ? "Primeira leitura, salmo, segunda leitura e Evangelho"
                  : "Primeira leitura, salmo e Evangelho"}
              </span>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
            style={{ color: "var(--color-liturgical)" }}
            strokeWidth={1.75}
          />
        </Link>
      </div>
    </section>
  );
}
