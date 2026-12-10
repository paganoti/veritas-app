"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import type { MonthlySacredArtInfo } from "@/services/monthly-sacred-art";

interface MonthlyDevotionCardProps {
  monthly: MonthlySacredArtInfo;
  seasonName: string;
  compact?: boolean;
}

/**
 * Seção artística, educativa e contemplativa de Arte Sacra Mensal e Litúrgica.
 * Inspirada na composição de medalha mensal da referência audiovisual, adaptada
 * ao Veritas sem qualquer gamificação, pontuação ou competição religiosa.
 */
export function MonthlyDevotionCard({
  monthly,
  seasonName,
  compact = false,
}: MonthlyDevotionCardProps) {
  const [expanded, setExpanded] = useState(!compact);

  return (
    <section
      aria-label={`Arte sacra e devoção de ${monthly.monthName}`}
      className="veritas-card overflow-hidden"
    >
      {/* Faixa artística superior com medalha sacra e obra do mês */}
      <div
        className="relative grid gap-6 border-b p-6 sm:grid-cols-12 sm:items-center sm:p-7"
        style={{
          borderColor: "var(--color-hairline)",
          backgroundColor: "var(--color-liturgical-soft)",
        }}
      >
        {/* Medalha iconográfica original em SVG */}
        <div className="flex items-center justify-center sm:col-span-4">
          <div className="relative flex flex-col items-center">
            <svg
              viewBox="0 0 140 164"
              className="h-32 w-28 drop-shadow-sm sm:h-36 sm:w-32"
              role="img"
              aria-label={`${monthly.medalTitle} — ${monthly.devotionTitle}`}
            >
              {/* Argola superior da medalha */}
              <circle
                cx="70"
                cy="14"
                r="8"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="3.5"
              />
              <rect
                x="65"
                y="20"
                width="10"
                height="9"
                rx="3"
                fill="var(--color-accent)"
              />
              {/* Corpo oval da medalha sacra */}
              <ellipse
                cx="70"
                cy="92"
                rx="54"
                ry="64"
                fill="var(--color-surface)"
                stroke="var(--color-accent)"
                strokeWidth="4"
              />
              <ellipse
                cx="70"
                cy="92"
                rx="46"
                ry="56"
                fill="none"
                stroke="var(--color-liturgical-border)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              {/* Doze estrelas sutis ao redor */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 - 90) * (Math.PI / 180);
                const x = 70 + Math.cos(angle) * 39;
                const y = 92 + Math.sin(angle) * 48;
                return (
                  <circle
                    key={i}
                    cx={x.toFixed(1)}
                    cy={y.toFixed(1)}
                    r="1.7"
                    fill="var(--color-accent)"
                  />
                );
              })}
              {/* Cruz discreta sobre o monograma */}
              <line
                x1="70"
                y1="56"
                x2="70"
                y2="74"
                stroke="var(--color-liturgical)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <line
                x1="62"
                y1="63"
                x2="78"
                y2="63"
                stroke="var(--color-liturgical)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Monograma devocional central */}
              <text
                x="70"
                y="108"
                textAnchor="middle"
                fill="var(--color-liturgical)"
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: monthly.medalMonogram.length > 3 ? "22px" : "30px",
                  fontWeight: 600,
                }}
              >
                {monthly.medalMonogram}
              </text>
              {/* Lema latino sutil */}
              <text
                x="70"
                y="128"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "6.5px",
                  letterSpacing: "0.14em",
                }}
              >
                {monthly.medalLatinMotto.slice(0, 22)}
              </text>
            </svg>
            <span
              className="mt-1 text-[11px] font-medium"
              style={{ color: "var(--color-text-muted)" }}
            >
              {monthly.medalTitle}
            </span>
          </div>
        </div>

        {/* Informações principais do mês litúrgico */}
        <div className="space-y-2.5 sm:col-span-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 font-medium">
              {monthly.monthName} · {seasonName}
            </span>
            <span style={{ color: "var(--color-text-muted)" }}>
              Devoção Tradicional da Igreja
            </span>
          </div>

          <h2 className="font-editorial text-2xl font-normal leading-tight sm:text-3xl">
            {monthly.devotionTitle}
          </h2>

          <p
            className="text-xs leading-relaxed sm:text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            <strong className="font-medium text-[var(--color-text)]">
              Testemunho do mês:
            </strong>{" "}
            {monthly.patronSaintName}
          </p>

          <p className="font-reading text-sm leading-relaxed">
            {monthly.spiritualMeaning}
          </p>

          {compact && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
              className="veritas-btn-secondary mt-2 inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-1.5 text-xs"
            >
              <span>
                {expanded
                  ? "Recolher contexto histórico"
                  : "Contexto histórico e pintura do mês"}
              </span>
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Detalhamento educativo, pintura sacra e aprofundamento */}
      {expanded && (
        <div className="grid gap-6 p-6 sm:grid-cols-12 sm:items-center sm:p-7">
          <figure className="space-y-2 sm:col-span-5">
            <div
              className="overflow-hidden rounded-xl border"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={monthly.artworkSrc}
                alt={monthly.artworkTitle}
                className="sacred-artwork-img aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
            </div>
            <figcaption
              className="text-[11px] leading-snug"
              style={{ color: "var(--color-text-muted)" }}
            >
              {monthly.artworkTitle} · {monthly.artworkCredit}
            </figcaption>
          </figure>

          <div className="space-y-4 sm:col-span-7">
            <div className="space-y-1.5">
              <p className="veritas-eyebrow">Contextualização Histórica</p>
              <p
                className="font-reading text-sm leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                {monthly.historicalContext}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {monthly.deepeningLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="veritas-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 text-xs"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
