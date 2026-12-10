"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Eraser,
  Eye,
  EyeOff,
  Lock,
  Maximize2,
  Minimize2,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import type { ExaminationFoundation } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";
import {
  CLOSING_ACT_OF_CONTRITION,
  CONFESSION_GUIDE_STEPS,
  INTENTION_OPTIONS,
  LIFE_STAGE_OPTIONS,
  MODALITY_OPTIONS,
  NEUTRAL_RESPONSE_OPTIONS,
  PREPARATORY_PRAYER,
  PRIMARY_RESPONSE_OPTIONS,
  VERITAS_DEEPENING_LINKS,
  getNextSectionIndex,
  getQuestionsForSession,
  type ExaminationIntentionId,
  type ExaminationModalityId,
  type LifeStageId,
  type ResolvedExaminationQuestion,
} from "@/features/examination/examination-data";
import { cn } from "@/lib/utils";

type ExamStage =
  | "intencao"
  | "modalidade"
  | "perfil"
  | "oracao"
  | "exame"
  | "revisao"
  | "encerramento"
  | "orientacoes";

interface ExaminationClientProps {
  foundations: ExaminationFoundation[];
  references: ReferenceItemProps[];
}

export function ExaminationClient({
  foundations,
  references,
}: ExaminationClientProps) {
  const { focusMode, setFocusMode } = useVeritas();

  // Estado estritamente efêmero em memória React (NUNCA salvo em banco, storage, URL ou logs)
  const [stage, setStage] = useState<ExamStage>("intencao");
  const [intentionId, setIntentionId] = useState<ExaminationIntentionId | null>(
    null
  );
  const [modalityId, setModalityId] = useState<ExaminationModalityId>("rapido");
  const [lifeStage, setLifeStage] = useState<LifeStageId>("nao-informar");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showFoundation, setShowFoundation] = useState(false);
  const [showReviewEntries, setShowReviewEntries] = useState(false);
  const [clearedNotice, setClearedNotice] = useState<string | null>(null);
  const [manualFocusOverride, setManualFocusOverride] = useState<boolean | null>(
    null
  );

  // Ativa o Modo de Concentração automaticamente ao iniciar o exame guiado
  // e garante limpeza ao sair da etapa ou desmontar a página
  useEffect(() => {
    if (stage === "exame") {
      setFocusMode(manualFocusOverride ?? true);
    } else {
      setFocusMode(false);
      setManualFocusOverride(null);
    }
  }, [stage, manualFocusOverride, setFocusMode]);

  useEffect(() => {
    return () => {
      setFocusMode(false);
    };
  }, [setFocusMode]);

  // Recolhe o bloco de fundamentação ao trocar de pergunta para preservar o silêncio visual
  useEffect(() => {
    setShowFoundation(false);
  }, [currentIndex, modalityId]);

  const selectedIntention = useMemo(
    () => INTENTION_OPTIONS.find((item) => item.id === intentionId) ?? null,
    [intentionId]
  );

  const selectedModality = useMemo(
    () =>
      MODALITY_OPTIONS.find((item) => item.id === modalityId) ??
      MODALITY_OPTIONS[0],
    [modalityId]
  );

  const selectedLifeStage = useMemo(
    () =>
      LIFE_STAGE_OPTIONS.find((item) => item.id === lifeStage) ??
      LIFE_STAGE_OPTIONS[LIFE_STAGE_OPTIONS.length - 1],
    [lifeStage]
  );

  const questions: ResolvedExaminationQuestion[] = useMemo(
    () => getQuestionsForSession(modalityId, lifeStage),
    [modalityId, lifeStage]
  );

  const safeIndex = Math.min(currentIndex, Math.max(questions.length - 1, 0));
  const currentQuestion = questions[safeIndex] ?? questions[0];

  const answeredEntries = useMemo(() => {
    return questions
      .map((q, index) => ({
        question: q,
        index,
        response: answers[q.id],
      }))
      .filter((entry): entry is {
        question: ResolvedExaminationQuestion;
        index: number;
        response: string;
      } => Boolean(entry.response));
  }, [questions, answers]);

  const groupedReviewSections = useMemo(() => {
    const groups: Array<{
      sectionId: string;
      sectionTitle: string;
      entries: Array<{
        question: ResolvedExaminationQuestion;
        index: number;
        response: string;
      }>;
    }> = [];
    for (const entry of answeredEntries) {
      const last = groups[groups.length - 1];
      if (last && last.sectionId === entry.question.sectionId) {
        last.entries.push(entry);
      } else {
        groups.push({
          sectionId: entry.question.sectionId,
          sectionTitle: entry.question.sectionTitle,
          entries: [entry],
        });
      }
    }
    return groups;
  }, [answeredEntries]);

  const nextSectionIndex = useMemo(
    () => getNextSectionIndex(questions, safeIndex),
    [questions, safeIndex]
  );

  const nextSectionTitle =
    nextSectionIndex !== null
      ? questions[nextSectionIndex]?.sectionTitle ?? null
      : null;

  const scrollToTopQuietly = useCallback(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const clearAllResponses = useCallback(() => {
    setAnswers({});
    setShowReviewEntries(false);
    setClearedNotice(
      "Todas as respostas desta sessão foram apagadas da memória do navegador."
    );
  }, []);

  const resetFullExamination = useCallback(() => {
    setAnswers({});
    setIntentionId(null);
    setLifeStage("nao-informar");
    setCurrentIndex(0);
    setShowFoundation(false);
    setShowReviewEntries(false);
    setManualFocusOverride(null);
    setStage("intencao");
    setClearedNotice(
      "Sessão reiniciada. Nenhuma resposta anterior permanece na memória."
    );
    scrollToTopQuietly();
  }, [scrollToTopQuietly]);

  const handleSelectIntention = (id: ExaminationIntentionId) => {
    setClearedNotice(null);
    setIntentionId(id);
    setStage("modalidade");
    scrollToTopQuietly();
  };

  const handleSelectModality = (id: ExaminationModalityId) => {
    setClearedNotice(null);
    if (id !== modalityId) {
      setAnswers({});
      setCurrentIndex(0);
    }
    setModalityId(id);
    setStage("perfil");
    scrollToTopQuietly();
  };

  const handleSelectLifeStage = (id: LifeStageId) => {
    setClearedNotice(null);
    setLifeStage(id);
    setStage("oracao");
    scrollToTopQuietly();
  };

  const handleStartExam = () => {
    setClearedNotice(null);
    setManualFocusOverride(null);
    setCurrentIndex(0);
    setStage("exame");
    scrollToTopQuietly();
  };

  const handleAnswerSelect = (option: string) => {
    if (!currentQuestion) return;
    setClearedNotice(null);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: option,
    }));
  };

  const handleClearCurrentAnswer = () => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      if (!(currentQuestion.id in prev)) return prev;
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handlePrevQuestion = () => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      scrollToTopQuietly();
    } else {
      setStage("oracao");
      scrollToTopQuietly();
    }
  };

  const handleNextQuestion = () => {
    if (safeIndex < questions.length - 1) {
      setCurrentIndex(safeIndex + 1);
      scrollToTopQuietly();
    } else {
      setShowReviewEntries(false);
      setStage("revisao");
      scrollToTopQuietly();
    }
  };

  const handleSkipSection = () => {
    if (nextSectionIndex !== null) {
      setCurrentIndex(nextSectionIndex);
      scrollToTopQuietly();
    } else {
      setShowReviewEntries(false);
      setStage("revisao");
      scrollToTopQuietly();
    }
  };

  const handleChangeModalityDuringExam = () => {
    setAnswers({});
    setCurrentIndex(0);
    setShowReviewEntries(false);
    setStage("modalidade");
    scrollToTopQuietly();
  };

  const handleProceedToClosing = () => {
    // Ao encerrar, apaga automaticamente as respostas da memória volátil
    setAnswers({});
    setShowReviewEntries(false);
    setClearedNotice(null);
    setStage("encerramento");
    scrollToTopQuietly();
  };

  const progressPercent =
    questions.length > 0
      ? Math.round(((safeIndex + 1) / questions.length) * 100)
      : 0;

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-10 pb-8">
      {/* ====================================================================
          ETAPA 1 — ESCOLHA DA INTENÇÃO
         ==================================================================== */}
      {stage === "intencao" && (
        <section aria-label="Escolha da intenção" className="space-y-10">
          <header
            className="space-y-4 border-b pb-8"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              Exame de Consciência · Recolhimento Privado
            </p>
            <h1 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
              Exame de Consciência
            </h1>
            <p
              className="font-reading text-[15px] leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Um espaço silencioso de reflexão pessoal à luz da Sagrada
              Escritura, do Catecismo da Igreja Católica e da tradição pastoral.
              Nenhuma resposta é salva em banco de dados, enviada pela rede ou
              associada ao seu perfil.
            </p>
          </header>

          {clearedNotice && (
            <div
              role="status"
              className="border-l-2 py-2 pl-4 text-xs"
              style={{
                borderColor: "var(--color-liturgical)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          <div className="space-y-6">
            <div className="space-y-2">
              <p className="veritas-eyebrow">Etapa 1 de 8 · Intenção</p>
              <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
                O que você gostaria de refletir hoje?
              </h2>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                Sua escolha serve apenas para sugerir um caminho inicial — nunca
                como diagnóstico espiritual. Você poderá selecionar qualquer
                modalidade na etapa seguinte.
              </p>
            </div>

            <div
              className="divide-y border-y"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              {INTENTION_OPTIONS.map((option) => {
                const isSelected = intentionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectIntention(option.id)}
                    className={cn(
                      "group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors sm:py-5"
                    )}
                    style={{
                      borderColor: "var(--color-hairline)",
                      backgroundColor: isSelected
                        ? "var(--color-liturgical-soft)"
                        : "transparent",
                    }}
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-editorial text-xl font-normal leading-snug transition-colors group-hover:text-[var(--color-liturgical)] sm:text-2xl">
                        {option.label}
                      </p>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {option.caption}
                      </p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 opacity-45 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                      style={{ color: "var(--color-liturgical)" }}
                      strokeWidth={1.5}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rodapé discreto de privacidade e acesso rápido às orientações */}
          <footer
            className="flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div
              className="flex items-start gap-2.5 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Lock
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                style={{ color: "var(--color-liturgical)" }}
                strokeWidth={1.5}
              />
              <span>
                100% em memória temporária no navegador · zero envio à rede.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStage("orientacoes");
                  scrollToTopQuietly();
                }}
                className="veritas-editorial-link"
              >
                Orientações para a Confissão
              </button>
              <button
                type="button"
                onClick={clearAllResponses}
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
                style={{ color: "var(--color-text-muted)" }}
              >
                <Eraser className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Limpar todas as respostas</span>
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* ====================================================================
          ETAPA 2 — ESCOLHA DA MODALIDADE (5 MODALIDADES DO CONFESSIO)
         ==================================================================== */}
      {stage === "modalidade" && (
        <section aria-label="Escolha da modalidade" className="space-y-8">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setStage("intencao");
                scrollToTopQuietly();
              }}
              className="inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Voltar à intenção</span>
            </button>

            <p
              className="veritas-eyebrow pt-2"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 2 de 8 · Modalidade do Exame
            </p>
            <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
              Escolha o tipo de exame
            </h1>

            {selectedIntention && (
              <p
                className="border-l-2 py-1 pl-4 text-xs leading-relaxed"
                style={{
                  borderColor: "var(--color-liturgical-border)",
                  color: "var(--color-text-muted)",
                }}
              >
                {selectedIntention.guidanceNote}
              </p>
            )}
          </div>

          {/* Modalidades sempre em coluna única serena (responsiva no celular e desktop) */}
          <div
            className="divide-y border-y"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            {MODALITY_OPTIONS.map((mod) => {
              const isRecommended =
                selectedIntention?.recommendedModality === mod.id;
              const isCurrent = modalityId === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModality(mod.id)}
                  className="group flex w-full items-start justify-between gap-4 py-5 text-left transition-colors"
                  style={{
                    borderColor: "var(--color-hairline)",
                    backgroundColor: isRecommended
                      ? "var(--color-liturgical-soft)"
                      : "transparent",
                  }}
                >
                  <div className="min-w-0 space-y-1.5 px-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span
                        className="font-editorial text-sm italic"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        {mod.numeral}.
                      </span>
                      <h2 className="font-editorial text-2xl font-normal leading-snug transition-colors group-hover:text-[var(--color-liturgical)]">
                        {mod.title}
                      </h2>
                      {isRecommended && (
                        <span
                          className="text-[11px] font-medium tracking-[0.08em] uppercase"
                          style={{ color: "var(--color-liturgical)" }}
                        >
                          · Sugerida
                        </span>
                      )}
                      {isCurrent && !isRecommended && (
                        <span
                          className="text-[11px]"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          · Atual
                        </span>
                      )}
                    </div>

                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--color-text)" }}
                    >
                      {mod.description}
                    </p>

                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {mod.estimatedMinutes} · {mod.foundationNote}
                    </p>
                  </div>

                  <ArrowRight
                    className="mt-2 h-4 w-4 shrink-0 opacity-45 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                    style={{ color: "var(--color-liturgical)" }}
                    strokeWidth={1.5}
                  />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================================================
          ETAPA 3 — MOMENTO DE VIDA (OPCIONAL)
         ==================================================================== */}
      {stage === "perfil" && (
        <section aria-label="Momento de vida" className="space-y-8">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setStage("modalidade");
                scrollToTopQuietly();
              }}
              className="inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Voltar às modalidades</span>
            </button>

            <p
              className="veritas-eyebrow pt-2"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 3 de 8 · Contexto Opcional · {selectedModality.title}
            </p>
            <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
              Qual é o seu momento de vida?
            </h1>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Esta informação é opcional e utilizada apenas para adaptar o
              contexto cotidiano das perguntas e exemplos. Nada é salvo nem
              utilizado para presumir comportamentos ou condições espirituais.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LIFE_STAGE_OPTIONS.map((option) => {
              const isSelected = lifeStage === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectLifeStage(option.id)}
                  className="group flex min-h-[76px] flex-col justify-between border px-5 py-4 text-left transition-colors"
                  style={{
                    borderColor: isSelected
                      ? "var(--color-liturgical)"
                      : "var(--color-hairline)",
                    backgroundColor: isSelected
                      ? "var(--color-liturgical-soft)"
                      : "var(--color-surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-editorial text-xl font-normal group-hover:text-[var(--color-liturgical)]">
                      {option.label}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                      style={{ color: "var(--color-liturgical)" }}
                      strokeWidth={1.5}
                    />
                  </div>
                  <p
                    className="mt-1.5 text-xs leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div
            className="flex items-center justify-between border-t pt-5 text-xs"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <span style={{ color: "var(--color-text-muted)" }}>
              Você pode avançar sem informar nenhum contexto.
            </span>
            <button
              type="button"
              onClick={() => handleSelectLifeStage("nao-informar")}
              className="veritas-editorial-link"
            >
              Pular esta etapa
            </button>
          </div>
        </section>
      )}

      {/* ====================================================================
          ETAPA 4 — ORAÇÃO PREPARATÓRIA OPCIONAL
         ==================================================================== */}
      {stage === "oracao" && (
        <section aria-label="Oração preparatória" className="space-y-9">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setStage("perfil");
                scrollToTopQuietly();
              }}
              className="inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Voltar ao momento de vida</span>
            </button>

            <p
              className="veritas-eyebrow pt-2"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 4 de 8 · Oração Preparatória (Opcional)
            </p>
            <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
              {PREPARATORY_PRAYER.title}
            </h1>
            <p
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              {PREPARATORY_PRAYER.subtitle} · {selectedModality.title} (
              {questions.length} perguntas
              {lifeStage !== "nao-informar"
                ? ` · Contexto: ${selectedLifeStage.label}`
                : ""}
              )
            </p>
          </div>

          <blockquote
            className="space-y-5 border-l-2 py-2 pl-6 sm:pl-8"
            style={{ borderColor: "var(--color-liturgical-border)" }}
          >
            {PREPARATORY_PRAYER.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="font-reading text-base sm:text-[17px]">
                {paragraph}
              </p>
            ))}
          </blockquote>

          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            Coloque-se diante de Deus com serenidade e confiança em sua
            misericórdia, sem pressa nem ansiedade. Ao iniciar, o Veritas entrará
            no Modo de Concentração para reduzir distrações.
          </p>

          <div
            className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <button
              type="button"
              onClick={handleStartExam}
              className="veritas-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium"
            >
              <span>Iniciar exame</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={handleStartExam}
              className="veritas-editorial-link self-start text-xs sm:self-auto"
            >
              Pular oração e iniciar exame
            </button>
          </div>
        </section>
      )}

      {/* ====================================================================
          ETAPA 5 — EXAME GUIADO (UMA PERGUNTA POR VEZ + MODO DE CONCENTRAÇÃO)
         ==================================================================== */}
      {stage === "exame" && currentQuestion && (
        <section aria-label="Exame guiado" className="space-y-8">
          {/* Barra superior discreta de contexto e controles essenciais */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 text-xs"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-medium"
                style={{ color: "var(--color-liturgical)" }}
              >
                {selectedModality.title}
              </span>
              {lifeStage !== "nao-informar" && (
                <span style={{ color: "var(--color-text-muted)" }}>
                  · {selectedLifeStage.label}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => setManualFocusOverride(!focusMode)}
                className="inline-flex items-center gap-1 transition-opacity hover:opacity-80"
                style={{ color: "var(--color-text-muted)" }}
                title={
                  focusMode
                    ? "Mostrar barra lateral e navegação"
                    : "Ativar modo de concentração"
                }
              >
                {focusMode ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Mostrar menu</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Modo foco</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleChangeModalityDuringExam}
                className="transition-opacity hover:opacity-80"
                style={{ color: "var(--color-text-muted)" }}
              >
                Alterar modalidade
              </button>

              <button
                type="button"
                onClick={resetFullExamination}
                className="inline-flex items-center gap-1 transition-opacity hover:opacity-80"
                style={{ color: "var(--color-text-muted)" }}
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                <span>Reiniciar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowReviewEntries(false);
                  setStage("revisao");
                  scrollToTopQuietly();
                }}
                className="veritas-editorial-link"
              >
                Encerrar exame
              </button>
            </div>
          </div>

          {/* Barra de progresso fina e minimalista (mede apenas avanço da navegação) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span
                className="veritas-eyebrow"
                style={{ color: "var(--color-liturgical)" }}
              >
                {currentQuestion.sectionTitle}
              </span>
              <span style={{ color: "var(--color-text-muted)" }}>
                Pergunta {safeIndex + 1} de {questions.length} ·{" "}
                {progressPercent}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Progresso de navegação do exame"
              aria-valuemin={1}
              aria-valuemax={questions.length}
              aria-valuenow={safeIndex + 1}
              className="h-[2px] w-full overflow-hidden"
              style={{ backgroundColor: "var(--color-hairline)" }}
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: "var(--color-liturgical)",
                }}
              />
            </div>
          </div>

          {/* Corpo da Pergunta — Coluna central contemplativa */}
          <article className="space-y-6 pt-2">
            {/* Referência bíblica e doutrinária discreta */}
            <p
              className="text-xs tracking-wide"
              style={{ color: "var(--color-text-muted)" }}
            >
              {currentQuestion.scriptureRef} · {currentQuestion.catechismRef}
            </p>

            {/* Pergunta principal em Cormorant Garamond */}
            <h1 className="font-editorial text-[26px] font-normal leading-[1.3] sm:text-[32px]">
              {currentQuestion.prompt}
            </h1>

            {/* Área discreta de exemplos cotidianos (explicitamente editorial) */}
            {currentQuestion.examples.length > 0 && (
              <div
                className="space-y-2 border-l px-5 py-4"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-liturgical-border)",
                }}
              >
                <p
                  className="text-[11px] font-medium tracking-[0.12em] uppercase"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Exemplos cotidianos · contextualização editorial
                </p>
                <ul
                  className="space-y-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {currentQuestion.examples.map((ex, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--color-liturgical)" }}
                        aria-hidden="true"
                      />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Sistema de respostas (estilo Confessio, sem obrigação nem pontuação) */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-2">
                <p
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Selecione livremente se desejar (auxílio pessoal à reflexão):
                </p>
                {answers[currentQuestion.id] && (
                  <button
                    type="button"
                    onClick={handleClearCurrentAnswer}
                    className="inline-flex items-center gap-1 text-xs transition-opacity hover:opacity-80"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    <Eraser className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Limpar resposta</span>
                  </button>
                )}
              </div>

              {/* Alternativas principais */}
              <div
                role="radiogroup"
                aria-label="Alternativas de reflexão"
                className="space-y-2"
              >
                {PRIMARY_RESPONSE_OPTIONS[currentQuestion.scaleKind].map(
                  (option) => {
                    const selected = answers[currentQuestion.id] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleAnswerSelect(option)}
                        className="flex min-h-[48px] w-full items-center justify-between border px-4 py-3 text-left text-sm transition-colors"
                        style={{
                          borderColor: selected
                            ? "var(--color-liturgical)"
                            : "var(--color-hairline)",
                          backgroundColor: selected
                            ? "var(--color-liturgical-soft)"
                            : "var(--color-surface)",
                          color: selected
                            ? "var(--color-liturgical)"
                            : "var(--color-text)",
                        }}
                      >
                        <span className={cn(selected && "font-medium")}>
                          {option}
                        </span>
                        <span
                          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                          style={{
                            borderColor: selected
                              ? "var(--color-liturgical)"
                              : "var(--color-border)",
                            backgroundColor: selected
                              ? "var(--color-liturgical)"
                              : "transparent",
                            color: "var(--color-liturgical-on)",
                          }}
                          aria-hidden="true"
                        >
                          {selected && (
                            <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                          )}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>

              {/* Alternativas neutras / opt-out */}
              <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                {NEUTRAL_RESPONSE_OPTIONS.map((option) => {
                  const selected = answers[currentQuestion.id] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleAnswerSelect(option)}
                      className="min-h-[44px] border px-3 py-2.5 text-center text-xs transition-colors"
                      style={{
                        borderColor: selected
                          ? "var(--color-liturgical)"
                          : "var(--color-hairline)",
                        backgroundColor: selected
                          ? "var(--color-liturgical-soft)"
                          : "transparent",
                        color: selected
                          ? "var(--color-liturgical)"
                          : "var(--color-text-muted)",
                      }}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fundamentação doutrinária expansível (recolhida por padrão) */}
            <div
              className="border-t pt-4"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <button
                type="button"
                aria-expanded={showFoundation}
                onClick={() => setShowFoundation((prev) => !prev)}
                className="flex w-full items-center justify-between py-1 text-left text-xs transition-opacity hover:opacity-80"
                style={{ color: "var(--color-text-muted)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--color-liturgical)" }}
                    strokeWidth={1.5}
                  />
                  <span>Fundamentação doutrinária e aprofundamento</span>
                </span>
                {showFoundation ? (
                  <ChevronUp className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>

              {showFoundation && (
                <div
                  className="mt-4 space-y-4 border-l-2 py-1 pl-5"
                  style={{ borderColor: "var(--color-hairline)" }}
                >
                  <div className="space-y-1.5">
                    <p
                      className="text-[11px] font-medium tracking-[0.12em] uppercase"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Ensinamento oficial da Igreja
                    </p>
                    <p className="font-reading text-[15px] leading-relaxed">
                      {currentQuestion.doctrinalTeaching}
                    </p>
                  </div>

                  <div
                    className="space-y-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <p>
                      <strong>Referência bíblica:</strong>{" "}
                      {currentQuestion.scriptureRef}
                    </p>
                    <p>
                      <strong>Catecismo:</strong> {currentQuestion.catechismRef}
                    </p>
                    <p>
                      <strong>Fonte no acervo Veritas:</strong>{" "}
                      <Link
                        href={`/biblioteca/${currentQuestion.sourceDocId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="veritas-editorial-link inline-flex items-center gap-1"
                      >
                        <span>{currentQuestion.sourceLabel}</span>
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                      </Link>
                    </p>
                  </div>

                  <p
                    className="text-xs italic leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    O discernimento cristão considera liberdade, intenção,
                    circunstâncias e limitações pessoais. Evite revisões
                    ansiosas ou escrúpulos; em caso de dúvida, converse com um
                    sacerdote.
                  </p>

                  {currentQuestion.veritasLinks.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <p className="veritas-eyebrow">
                        Aprofundar no Veritas (tema público)
                      </p>
                      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
                        {currentQuestion.veritasLinks.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="veritas-editorial-link inline-flex items-center gap-1"
                          >
                            <span>
                              {link.area}: {link.label}
                            </span>
                            <ArrowUpRight
                              className="h-3 w-3"
                              strokeWidth={1.5}
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>

          {/* Navegação da pergunta — acessível e confortável ao toque */}
          <nav
            aria-label="Navegação entre perguntas do exame"
            className="space-y-4 border-t pt-6"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handlePrevQuestion}
                className="veritas-btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 px-5 py-2.5 text-sm"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                <span>Voltar</span>
              </button>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="veritas-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium"
              >
                <span>
                  {safeIndex < questions.length - 1
                    ? "Próxima pergunta"
                    : "Concluir perguntas"}
                </span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Pular pergunta</span>
              </button>

              <button
                type="button"
                onClick={handleSkipSection}
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
                title={
                  nextSectionTitle
                    ? `Ir para: ${nextSectionTitle}`
                    : "Concluir perguntas"
                }
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>
                  {nextSectionTitle
                    ? `Pular seção`
                    : "Pular última seção"}
                </span>
              </button>
            </div>
          </nav>
        </section>
      )}

      {/* ====================================================================
          ETAPA 6 — REVISÃO OPCIONAL DAS REFLEXÕES
         ==================================================================== */}
      {stage === "revisao" && (
        <section aria-label="Revisão opcional das reflexões" className="space-y-8">
          <header
            className="space-y-3 border-b pb-7"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 6 de 8 · Revisão Opcional e Privada
            </p>
            <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
              Revisão das suas reflexões
            </h1>
            <p
              className="font-reading text-[15px] leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Esta revisão é totalmente opcional e existe apenas na memória
              temporária desta sessão. O Veritas não gera listas automáticas de
              pecados, pontuações morais, classificações de gravidade nem
              diagnósticos espirituais — o discernimento pertence à sua
              consciência diante de Deus e ao diálogo com o sacerdote.
            </p>
          </header>

          {clearedNotice && (
            <div
              role="status"
              className="border-l-2 py-2 pl-4 text-xs"
              style={{
                borderColor: "var(--color-liturgical)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          {/* Controles de revisão opcional */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setShowReviewEntries((prev) => !prev)}
              className="veritas-btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 px-5 py-2.5 text-sm"
            >
              {showReviewEntries ? (
                <>
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                  <span>Ocultar reflexões desta sessão</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" strokeWidth={1.5} />
                  <span>
                    Ver minhas reflexões desta sessão ({answeredEntries.length})
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleProceedToClosing}
              className="veritas-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium"
            >
              <span>Seguir para o encerramento</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {showReviewEntries && (
            <div className="space-y-8 pt-2">
              {groupedReviewSections.length === 0 ? (
                <p
                  className="border-l-2 py-3 pl-5 text-sm leading-relaxed"
                  style={{
                    borderColor: "var(--color-hairline)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Nenhuma resposta foi marcada nesta sessão. Você pode encerrar
                  em paz ou retornar às perguntas se desejar refletir mais um
                  pouco.
                </p>
              ) : (
                groupedReviewSections.map((group) => (
                  <div key={group.sectionId} className="space-y-4">
                    <h2
                      className="veritas-eyebrow border-b pb-2"
                      style={{
                        borderColor: "var(--color-hairline)",
                        color: "var(--color-liturgical)",
                      }}
                    >
                      {group.sectionTitle}
                    </h2>

                    <ul
                      className="divide-y"
                      style={{ borderColor: "var(--color-hairline)" }}
                    >
                      {group.entries.map(({ question, index, response }) => (
                        <li
                          key={question.id}
                          className="space-y-2 py-4 first:pt-0"
                          style={{ borderColor: "var(--color-hairline)" }}
                        >
                          <p className="font-editorial text-xl font-normal leading-snug">
                            {question.prompt}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              Reflexão marcada:{" "}
                              <strong
                                className="font-medium"
                                style={{ color: "var(--color-text)" }}
                              >
                                {response}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(index);
                                setStage("exame");
                                scrollToTopQuietly();
                              }}
                              className="veritas-editorial-link"
                            >
                              Rever pergunta
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          )}

          <footer
            className="flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <button
              type="button"
              onClick={() => {
                setStage("exame");
                scrollToTopQuietly();
              }}
              className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Voltar às perguntas</span>
            </button>

            <button
              type="button"
              onClick={clearAllResponses}
              className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ color: "var(--color-liturgical)" }}
            >
              <Eraser className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Apagar todas as respostas</span>
            </button>
          </footer>
        </section>
      )}

      {/* ====================================================================
          ETAPA 7 — ENCERRAMENTO
         ==================================================================== */}
      {stage === "encerramento" && (
        <section aria-label="Encerramento do exame" className="space-y-10">
          <header
            className="space-y-4 border-b pb-8"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 7 de 8 · Encerramento
            </p>
            <h1 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
              Concluído em paz
            </h1>
            <p
              className="font-reading text-[15px] leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Agradeça a Deus pela luz recebida neste momento de silêncio. Não é
              necessário repetir o exame nem ceder a inquietações: confie o seu
              coração à misericórdia do Pai e, quando oportuno, aproxime-se do
              Sacramento da Reconciliação.
            </p>
          </header>

          {clearedNotice && (
            <div
              role="status"
              className="border-l-2 py-2 pl-4 text-xs"
              style={{
                borderColor: "var(--color-liturgical)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          {/* Oração de Encerramento — Ato de Contrição */}
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="veritas-eyebrow">Oração de Encerramento</p>
              <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
                {CLOSING_ACT_OF_CONTRITION.title}
              </h2>
              <p
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {CLOSING_ACT_OF_CONTRITION.subtitle}
              </p>
            </div>

            <blockquote
              className="space-y-4 border-l-2 py-2 pl-6 sm:pl-8"
              style={{ borderColor: "var(--color-liturgical-border)" }}
            >
              {CLOSING_ACT_OF_CONTRITION.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="font-reading text-base sm:text-[17px]">
                  {paragraph}
                </p>
              ))}
            </blockquote>
          </div>

          {/* Ações de encerramento */}
          <div
            className="flex flex-col gap-3 border-y py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <button
              type="button"
              onClick={() => {
                setStage("orientacoes");
                scrollToTopQuietly();
              }}
              className="veritas-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium"
            >
              <span>Orientações para a Confissão</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={clearAllResponses}
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
                style={{ color: "var(--color-liturgical)" }}
              >
                <Eraser className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Apagar todas as respostas</span>
              </button>

              <button
                type="button"
                onClick={resetFullExamination}
                className="veritas-editorial-link"
              >
                Retornar ao início do exame
              </button>

              <Link
                href="/inicio"
                onClick={clearAllResponses}
                className="veritas-editorial-link"
              >
                Voltar ao Início
              </Link>
            </div>
          </div>

          {/* Integração com o Veritas (baseada apenas nos conteúdos públicos) */}
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="veritas-eyebrow">Aprofundamento no Veritas</p>
              <h2 className="font-editorial text-2xl font-normal">
                Leituras, orações e doutrina relacionadas
              </h2>
            </div>

            <div
              className="grid grid-cols-1 divide-y border-y sm:grid-cols-2 sm:divide-y-0"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              {VERITAS_DEEPENING_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={clearAllResponses}
                  className="group flex items-center justify-between gap-3 border-b py-3.5 pr-4 text-sm transition-colors"
                  style={{ borderColor: "var(--color-hairline)" }}
                >
                  <div className="min-w-0">
                    <span
                      className="block text-[10px] tracking-[0.14em] uppercase"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {item.area}
                    </span>
                    <span className="group-hover:text-[var(--color-liturgical)]">
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover:opacity-100"
                    style={{ color: "var(--color-liturgical)" }}
                    strokeWidth={1.5}
                  />
                </Link>
              ))}
            </div>
          </div>

          <BibliographicReferences
            heading="Fontes Verificadas deste Exame"
            references={references}
            editorialNote="Todas as referências bíblicas, magisteriais e obras pastorais acima provêm do acervo documental verificado do Projeto Veritas."
          />
        </section>
      )}

      {/* ====================================================================
          ETAPA 8 — ORIENTAÇÕES PARA A CONFISSÃO
         ==================================================================== */}
      {stage === "orientacoes" && (
        <section
          aria-label="Orientações para a Confissão"
          className="space-y-10"
        >
          <header
            className="space-y-4 border-b pb-8"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <button
              type="button"
              onClick={() => {
                setStage("encerramento");
                scrollToTopQuietly();
              }}
              className="inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Voltar ao encerramento</span>
            </button>

            <p
              className="veritas-eyebrow pt-2"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 8 de 8 · Sacramento da Reconciliação
            </p>
            <h1 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
              Orientações para a Confissão
            </h1>
            <p
              className="font-reading text-[15px] leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              A Confissão sacramental é o encontro pessoal com a misericórdia de
              Cristo por meio do ministério da Igreja (Jo 20,22-23; CIC
              §§1455–1460). Tudo o que é confiado ao sacerdote permanece sob
              sigilo sacramental inviolável (CDC, cân. 983).
            </p>
          </header>

          {clearedNotice && (
            <div
              role="status"
              className="border-l-2 py-2 pl-4 text-xs"
              style={{
                borderColor: "var(--color-liturgical)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          {/* Passos práticos da Confissão */}
          <div
            className="divide-y border-y"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            {CONFESSION_GUIDE_STEPS.map((step) => (
              <div
                key={step.numeral}
                className="grid gap-3 py-6 sm:grid-cols-12"
                style={{ borderColor: "var(--color-hairline)" }}
              >
                <div className="sm:col-span-2">
                  <span
                    className="font-editorial text-2xl italic"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {step.numeral}.
                  </span>
                </div>
                <div className="space-y-2 sm:col-span-10">
                  <h2 className="font-editorial text-2xl font-normal">
                    {step.title}
                  </h2>
                  <p className="font-reading text-[15px] leading-relaxed">
                    {step.description}
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {step.reference}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Fundamentos Doutrinários do acervo veritas-research/examination/foundations.jsonl */}
          {foundations.length > 0 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="veritas-eyebrow">Base Documental Veritas</p>
                <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
                  Fundamentos doutrinários e pastorais
                </h2>
              </div>

              <div
                className="divide-y border-y"
                style={{ borderColor: "var(--color-hairline)" }}
              >
                {foundations.map((f) => (
                  <article
                    key={f.foundation_id}
                    className="space-y-2 py-5"
                    style={{ borderColor: "var(--color-hairline)" }}
                  >
                    <p
                      className="text-[11px] font-medium tracking-[0.12em] uppercase"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {f.doctrinal_pillar}
                    </p>
                    <h3 className="font-editorial text-xl font-normal">
                      {f.topic}
                    </h3>
                    <p
                      className="font-reading text-sm leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {f.summary}
                    </p>
                    {f.biblical_references.length > 0 && (
                      <p
                        className="text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Sagrada Escritura: {f.biblical_references.join(" · ")}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Referências Bibliográficas */}
          <BibliographicReferences
            heading="Referências Bibliográficas e Rastreabilidade"
            references={references}
          />

          {/* Ações finais */}
          <footer
            className="flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={resetFullExamination}
                className="veritas-editorial-link"
              >
                Retornar ao início do exame
              </button>
              <Link
                href="/inicio"
                onClick={clearAllResponses}
                className="veritas-editorial-link"
              >
                Voltar ao Início do Veritas
              </Link>
            </div>

            <button
              type="button"
              onClick={clearAllResponses}
              className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ color: "var(--color-liturgical)" }}
            >
              <Eraser className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Apagar todas as respostas</span>
            </button>
          </footer>
        </section>
      )}
    </div>
  );
}
