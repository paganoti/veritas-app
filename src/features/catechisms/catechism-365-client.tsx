"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Heart,
  Pause,
  Play,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import type { AuthorityTier, CatechismReadingPlan } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { FavoriteButton } from "@/components/ui/favorite-button";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";

export interface PlanCatechismMeta {
  catechism_id: string;
  doc_id: string;
  title: string;
  author: string;
  authority_tier: AuthorityTier;
  page_count: number;
}

const OFFICIAL_PLAN_LINKS: Record<string, string> = {
  "CAT-001":
    "https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html",
};

const BLOCK_SIZE = 30;

function computeDaysSinceStart(
  startDateIso: string,
  todayIso: string
): number {
  const sp = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startDateIso);
  const tp = /^(\d{4})-(\d{2})-(\d{2})$/.exec(todayIso);
  if (!sp || !tp) return 1;
  const startUtc = Date.UTC(Number(sp[1]), Number(sp[2]) - 1, Number(sp[3]));
  const todayUtc = Date.UTC(Number(tp[1]), Number(tp[2]) - 1, Number(tp[3]));
  const diff = Math.floor((todayUtc - startUtc) / 86_400_000) + 1;
  return Math.max(1, diff);
}

export function Catechism365Client({
  plans,
  catechismMeta,
  todayIso,
  initialPlanId,
  initialDay,
}: {
  plans: CatechismReadingPlan[];
  catechismMeta: Record<string, PlanCatechismMeta>;
  todayIso: string;
  initialPlanId?: string;
  initialDay?: number;
}) {
  const { catechismPlans, toggleCatechismDay, configureCatechismPlan } =
    useVeritas();

  const resolvedInitialPlan =
    plans.find((p) => p.plan_id === initialPlanId)?.plan_id ??
    plans[0]?.plan_id ??
    "";

  const [selectedPlanId, setSelectedPlanId] = useState(resolvedInitialPlan);

  const activePlan =
    plans.find((p) => p.plan_id === selectedPlanId) ?? plans[0];

  const [selectedDayNum, setSelectedDayNum] = useState<number>(() => {
    if (
      initialDay &&
      activePlan &&
      initialDay >= 1 &&
      initialDay <= activePlan.total_days
    ) {
      return initialDay;
    }
    return 1;
  });

  const planProgress = activePlan ? catechismPlans[activePlan.plan_id] : undefined;
  const completedDays = planProgress?.completedDays ?? [];
  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);
  const isPaused = planProgress?.isPaused ?? false;
  const startDate = planProgress?.startDate ?? todayIso;

  // Próximo dia ainda não concluído ("Continuar de onde parei")
  const nextUncompletedDay = useMemo(() => {
    if (!activePlan) return 1;
    for (let d = 1; d <= activePlan.total_days; d++) {
      if (!completedSet.has(d)) return d;
    }
    return activePlan.total_days;
  }, [activePlan, completedSet]);

  const safeDayNum = activePlan
    ? Math.min(Math.max(1, selectedDayNum), activePlan.total_days)
    : 1;

  const activeDay =
    activePlan?.days.find((d) => d.day === safeDayNum) ?? activePlan?.days[0];

  const [blockIndex, setBlockIndex] = useState(
    Math.floor((safeDayNum - 1) / BLOCK_SIZE)
  );

  const handleSelectPlan = (planId: string) => {
    setSelectedPlanId(planId);
    const targetPlan = plans.find((p) => p.plan_id === planId);
    const saved = catechismPlans[planId]?.completedDays ?? [];
    const savedSet = new Set(saved);
    let nextDay = 1;
    if (targetPlan) {
      for (let d = 1; d <= targetPlan.total_days; d++) {
        if (!savedSet.has(d)) {
          nextDay = d;
          break;
        }
      }
    }
    setSelectedDayNum(nextDay);
    setBlockIndex(Math.floor((nextDay - 1) / BLOCK_SIZE));
  };

  const goToDay = (dayNumber: number) => {
    if (!activePlan) return;
    const clamped = Math.min(Math.max(1, dayNumber), activePlan.total_days);
    setSelectedDayNum(clamped);
    setBlockIndex(Math.floor((clamped - 1) / BLOCK_SIZE));
  };

  if (!activePlan || !activeDay) {
    return null;
  }

  const meta = catechismMeta[activePlan.catechism_id];
  const progressPct = Math.round(
    (completedDays.length / Math.max(1, activePlan.total_days)) * 100
  );
  const isDayDone = completedSet.has(activeDay.day);
  const calendarDayHint = Math.min(
    activePlan.total_days,
    computeDaysSinceStart(startDate, todayIso)
  );

  const totalBlocks = Math.ceil(activePlan.total_days / BLOCK_SIZE);
  const safeBlock = Math.min(blockIndex, Math.max(0, totalBlocks - 1));
  const blockStart = safeBlock * BLOCK_SIZE + 1;
  const blockEnd = Math.min(
    activePlan.total_days,
    (safeBlock + 1) * BLOCK_SIZE
  );

  const officialUrl = OFFICIAL_PLAN_LINKS[activePlan.catechism_id] ?? null;

  const bibReferences: ReferenceItemProps[] = [
    {
      docId: activeDay.doc_id,
      title: meta?.title ?? activePlan.title,
      author: meta?.author,
      pages:
        activeDay.digital_page_start === activeDay.digital_page_end
          ? [activeDay.digital_page_start]
          : [activeDay.digital_page_start, activeDay.digital_page_end],
      section: activeDay.section,
      authorityTier: meta?.authority_tier ?? "A",
      classification: "Documento oficial",
      url: officialUrl,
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

        <Link
          href="/catecismos/comparar"
          className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
        >
          Comparar catecismos lado a lado
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Cabeçalho e Seletor dos 4 Planos Reais */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
              <CalendarDays className="h-3.5 w-3.5" />
              Formação Contínua · {plans.length} Planos Estruturados
            </span>
            <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Catecismo em 365 Dias
            </h1>
            <p
              className="font-reading mt-2 text-sm sm:text-base"
              style={{ color: "var(--color-text-muted)" }}
            >
              Percorra a doutrina católica passo a passo, alguns minutos por
              dia, com síntese fiel, páginas digitais verificadas e reflexão
              pessoal.
            </p>
          </div>
        </div>

        {/* Nota pastoral acolhedora (sem tratar atrasos como falhas espirituais) */}
        <div
          className="mt-4 flex items-start gap-3 rounded-xl border p-3.5 text-xs sm:text-sm"
          style={{
            borderColor: "var(--color-liturgical-border)",
            backgroundColor: "var(--color-liturgical-soft)",
          }}
        >
          <Heart
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: "var(--color-liturgical)" }}
          />
          <p className="leading-relaxed">
            <strong>Caminhe em paz, no seu ritmo:</strong> um plano de leitura é
            um instrumento a serviço da sua amizade com Deus, jamais um peso ou
            motivo de culpa. Se algum dia ficar para trás, retome serenamente de
            onde parou ou pause o plano quando precisar.
          </p>
        </div>

        {/* Cards de Seleção dos 4 Planos */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => {
            const active = p.plan_id === activePlan.plan_id;
            const pProg = catechismPlans[p.plan_id];
            const doneCount = pProg?.completedDays.length ?? 0;
            const pct = Math.round((doneCount / Math.max(1, p.total_days)) * 100);

            return (
              <button
                key={p.plan_id}
                type="button"
                onClick={() => handleSelectPlan(p.plan_id)}
                aria-pressed={active}
                className="flex flex-col justify-between rounded-xl border p-4 text-left transition-colors"
                style={
                  active
                    ? {
                        borderColor: "var(--color-liturgical)",
                        backgroundColor: "var(--color-liturgical-soft)",
                      }
                    : {
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-background)",
                      }
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className="font-semibold"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {p.total_days} dias
                    </span>
                    {pProg?.isPaused && (
                      <span
                        className="rounded border px-1.5 py-0.5 text-[10px]"
                        style={{
                          borderColor: "var(--color-border)",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        Pausado
                      </span>
                    )}
                  </div>
                  <p className="font-editorial mt-1.5 text-base font-semibold leading-snug">
                    {p.title}
                  </p>
                </div>

                <div className="mt-3">
                  <div
                    className="flex items-center justify-between text-[11px]"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <span>
                      {doneCount}/{p.total_days} dias
                    </span>
                    <span className="tabular-nums font-medium">{pct}%</span>
                  </div>
                  <div
                    className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--color-surface-elevated)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: "var(--color-liturgical)",
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Painel de Configuração e Progresso do Plano Ativo */}
      <section className="veritas-surface rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-2xl font-semibold">
                {activePlan.title}
              </h2>
              {isPaused && (
                <span
                  className="rounded-full border px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Plano pausado
                </span>
              )}
            </div>
            <p
              className="mt-1 text-xs sm:text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              {completedDays.length} de {activePlan.total_days} leituras
              concluídas ({progressPct}%)
              {!isPaused
                ? ` · Referência do calendário desde o início: Dia ${calendarDayHint}`
                : " · Retome quando desejar."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Definir data de início */}
            <label className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-background)" }}>
              <Calendar
                className="h-3.5 w-3.5"
                style={{ color: "var(--color-liturgical)" }}
              />
              <span style={{ color: "var(--color-text-muted)" }}>Início:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  if (e.target.value) {
                    configureCatechismPlan(activePlan.plan_id, {
                      startDate: e.target.value,
                    });
                  }
                }}
                aria-label="Data de início do plano"
                className="bg-transparent text-xs font-medium"
                style={{ color: "var(--color-text)" }}
              />
            </label>

            {/* Pausar / Retomar plano */}
            <button
              type="button"
              onClick={() =>
                configureCatechismPlan(activePlan.plan_id, {
                  isPaused: !isPaused,
                })
              }
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Retomar plano
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pausar plano
                </>
              )}
            </button>

            {/* Continuar de onde parei */}
            <button
              type="button"
              onClick={() => goToDay(nextUncompletedDay)}
              className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium"
            >
              <PlayCircle className="h-4 w-4" />
              Continuar de onde parei (Dia {nextUncompletedDay})
            </button>
          </div>
        </div>
      </section>

      {/* Leitura do Dia Selecionado + Navegador por Dias */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Card Principal da Leitura do Dia */}
        <article className="veritas-surface flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-8">
          <div>
            {/* Barra de navegação dia anterior / posterior */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeDayNum <= 1}
                  onClick={() => goToDay(safeDayNum - 1)}
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Dia anterior
                </button>
                <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-semibold tabular-nums">
                  Dia {activeDay.day} de {activePlan.total_days}
                </span>
                <button
                  type="button"
                  disabled={safeDayNum >= activePlan.total_days}
                  onClick={() => goToDay(safeDayNum + 1)}
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Próximo dia
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className="flex items-center gap-3 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />~{activeDay.estimated_minutes}{" "}
                  min
                </span>
                <span className="tabular-nums">
                  pp. {activeDay.digital_page_start}
                  {activeDay.digital_page_end !== activeDay.digital_page_start
                    ? `–${activeDay.digital_page_end}`
                    : ""}
                </span>
              </div>
            </div>

            {/* Título e Seção */}
            <h3 className="font-editorial mt-5 text-2xl font-semibold leading-snug sm:text-3xl">
              {activeDay.theme}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              {activeDay.paragraphs_detected && (
                <span
                  className="rounded-md border px-2 py-0.5 font-medium"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  {activeDay.paragraphs_detected}
                </span>
              )}
              <span style={{ color: "var(--color-text-muted)" }}>
                Ref.: {activeDay.full_reading_reference}
              </span>
            </div>

            {/* Síntese do Ensinamento */}
            <div className="mt-6 space-y-5">
              <div>
                <h4
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Síntese da Leitura
                </h4>
                <p className="font-reading mt-1.5">
                  {activeDay.teaching_synthesis}
                </p>
              </div>

              {/* Explicação Complementar */}
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <h4 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
                  Orientação de Estudo
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed">
                  {activeDay.complementary_explanation}
                </p>
              </div>

              {/* Pergunta de Reflexão */}
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-liturgical-border)",
                  backgroundColor: "var(--color-liturgical-soft)",
                }}
              >
                <h4
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Para Meditar Hoje
                </h4>
                <p className="font-reading mt-1.5 italic">
                  {activeDay.reflection_question}
                </p>
              </div>
            </div>
          </div>

          {/* Ações do Dia */}
          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
            style={{ borderColor: "var(--color-border)" }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleCatechismDay(activePlan.plan_id, activeDay.day)
                }
                aria-pressed={isDayDone}
                className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm"
                style={
                  isDayDone
                    ? {
                        backgroundColor: "var(--color-liturgical)",
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical-on)",
                      }
                    : {
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical)",
                        backgroundColor: "var(--color-surface)",
                      }
                }
              >
                <CheckCircle2 className="h-4 w-4" />
                {isDayDone
                  ? `Dia ${activeDay.day} concluído`
                  : `Marcar Dia ${activeDay.day} como concluído`}
              </button>

              <FavoriteButton
                entityType="catechism"
                entityCode={`${activePlan.plan_id}:D${activeDay.day}`}
                title={`${activePlan.title} — Dia ${activeDay.day}: ${activeDay.theme}`}
                href={`/catecismos/365-dias?plano=${activePlan.plan_id}&dia=${activeDay.day}`}
                subtitle={activeDay.full_reading_reference}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/biblioteca/${activeDay.doc_id}?pagina=${activeDay.digital_page_start}`}
                className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
              >
                <FileText className="h-3.5 w-3.5" />
                Abrir referência (p. {activeDay.digital_page_start})
              </Link>
              <Link
                href={`/catecismos/${activePlan.catechism_id}`}
                className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Obra
              </Link>
              {officialUrl && (
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium"
                >
                  vatican.va
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </article>

        {/* Navegador Rápido por Blocos de Dias */}
        <aside className="veritas-surface flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-editorial text-xl font-semibold">
                Mapa de Dias
              </h3>
              <span
                className="text-xs tabular-nums"
                style={{ color: "var(--color-text-muted)" }}
              >
                Dias {blockStart}–{blockEnd}
              </span>
            </div>

            {/* Ir direto para um dia */}
            <div className="mt-3 flex items-center gap-2">
              <label
                htmlFor="jump-day-input"
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Ir ao dia:
              </label>
              <input
                id="jump-day-input"
                type="number"
                min={1}
                max={activePlan.total_days}
                value={safeDayNum}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val) && val >= 1) {
                    goToDay(val);
                  }
                }}
                className="w-20 rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                  color: "var(--color-text)",
                }}
              />
            </div>

            {/* Grade compacta de 30 dias do bloco atual */}
            <div className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-6">
              {Array.from(
                { length: blockEnd - blockStart + 1 },
                (_, idx) => blockStart + idx
              ).map((dayNum) => {
                const isSelected = dayNum === safeDayNum;
                const done = completedSet.has(dayNum);
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => goToDay(dayNum)}
                    aria-label={`Dia ${dayNum}${done ? " (concluído)" : ""}`}
                    aria-current={isSelected ? "page" : undefined}
                    className="relative flex h-9 items-center justify-center rounded-lg border text-xs font-medium tabular-nums transition-colors"
                    style={
                      isSelected
                        ? {
                            backgroundColor: "var(--color-liturgical)",
                            borderColor: "var(--color-liturgical)",
                            color: "var(--color-liturgical-on)",
                          }
                        : done
                          ? {
                              backgroundColor: "var(--color-liturgical-soft)",
                              borderColor: "var(--color-liturgical-border)",
                              color: "var(--color-liturgical)",
                            }
                          : {
                              borderColor: "var(--color-border)",
                              backgroundColor: "var(--color-background)",
                              color: "var(--color-text)",
                            }
                    }
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>

            {/* Navegação de blocos */}
            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={safeBlock <= 0}
                onClick={() => setBlockIndex((b) => Math.max(0, b - 1))}
                className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Bloco ant.
              </button>
              <span
                className="text-[11px] tabular-nums"
                style={{ color: "var(--color-text-muted)" }}
              >
                Bloco {safeBlock + 1}/{totalBlocks}
              </span>
              <button
                type="button"
                disabled={safeBlock >= totalBlocks - 1}
                onClick={() =>
                  setBlockIndex((b) => Math.min(totalBlocks - 1, b + 1))
                }
                className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Próx. bloco
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div
            className="mt-5 border-t pt-4 text-xs"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }}
          >
            <p className="leading-relaxed">{activePlan.note}</p>
          </div>
        </aside>
      </div>

      {/* Referências Bibliográficas do Dia */}
      <BibliographicReferences
        heading="Referência Documental desta Leitura"
        references={bibReferences}
      />
    </div>
  );
}
