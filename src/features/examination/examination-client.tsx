"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Eraser,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Heart,
  HeartHandshake,
  Info,
  Layers,
  ListChecks,
  Lock,
  Maximize2,
  Minimize2,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  SkipForward,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import type { ExaminationFoundation } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import {
  VeritasButton,
  VeritasOptionButton,
} from "@/components/ui/veritas-controls";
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
  MORTAL_VENIAL_DOCTRINE,
  NEUTRAL_RESPONSE_OPTIONS,
  PREPARATORY_PRAYER,
  PRIMARY_RESPONSE_OPTIONS,
  VERITAS_DEEPENING_LINKS,
  getModalityQuestionCount,
  getNextSectionIndex,
  getQuestionsForSession,
  type ExaminationIntentionId,
  type ExaminationModalityId,
  type LifeStageId,
  type ResolvedExaminationQuestion,
} from "@/features/examination/examination-data";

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

function getIntentionIcon(id: ExaminationIntentionId) {
  switch (id) {
    case "aproximar-deus":
      return <Flame className="h-4 w-4" strokeWidth={1.75} />;
    case "perdoar":
      return <Heart className="h-4 w-4" strokeWidth={1.75} />;
    case "relacionamentos":
      return <Users className="h-4 w-4" strokeWidth={1.75} />;
    case "exame-completo":
      return <Layers className="h-4 w-4" strokeWidth={1.75} />;
    case "preparar-confissao":
      return <HeartHandshake className="h-4 w-4" strokeWidth={1.75} />;
    case "apenas-modalidade":
    default:
      return <Compass className="h-4 w-4" strokeWidth={1.75} />;
  }
}

function getModalityIcon(id: ExaminationModalityId) {
  switch (id) {
    case "rapido":
      return <Sparkles className="h-4 w-4" strokeWidth={1.75} />;
    case "jovens":
      return <GraduationCap className="h-4 w-4" strokeWidth={1.75} />;
    case "completo":
      return <ListChecks className="h-4 w-4" strokeWidth={1.75} />;
    case "mandamentos":
      return <ScrollText className="h-4 w-4" strokeWidth={1.75} />;
    case "adultos-aprofundado":
      return <Layers className="h-4 w-4" strokeWidth={1.75} />;
    case "bem-aventurancas":
    default:
      return <Heart className="h-4 w-4" strokeWidth={1.75} />;
  }
}

function getLifeStageIcon(id: LifeStageId) {
  switch (id) {
    case "estudante":
      return <GraduationCap className="h-4 w-4" strokeWidth={1.75} />;
    case "casado":
      return <Users className="h-4 w-4" strokeWidth={1.75} />;
    case "nao-informar":
      return <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />;
    default:
      return <User className="h-4 w-4" strokeWidth={1.75} />;
  }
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
  const [showMortalVenialInfo, setShowMortalVenialInfo] = useState(false);
  const [showReviewEntries, setShowReviewEntries] = useState(false);
  const [clearedNotice, setClearedNotice] = useState<string | null>(null);
  const [manualFocusOverride, setManualFocusOverride] = useState<boolean | null>(
    null
  );

  // Ativa o Modo de Concentração automaticamente ao iniciar o exame guiado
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

  // Recolhe o bloco de fundamentação ao trocar de pergunta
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
      .filter(
        (
          entry
        ): entry is {
          question: ResolvedExaminationQuestion;
          index: number;
          response: string;
        } => Boolean(entry.response)
      );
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
      ? (questions[nextSectionIndex]?.sectionTitle ?? null)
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
    <div className="mx-auto w-full max-w-[720px] space-y-8 pb-10">
      {/* ====================================================================
          ETAPA 1 — ESCOLHA DA INTENÇÃO
         ==================================================================== */}
      {stage === "intencao" && (
        <section aria-label="Escolha da intenção" className="space-y-8">
          <header
            className="space-y-3 border-b pb-6"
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
              Reflexão pessoal silenciosa à luz da Sagrada Escritura, do
              Catecismo da Igreja Católica e da tradição pastoral. Nenhuma
              resposta é salva em banco de dados, enviada pela rede ou associada
              ao seu perfil.
            </p>
          </header>

          {clearedNotice && (
            <div
              role="status"
              className="veritas-card px-4 py-3 text-xs"
              style={{
                borderColor: "var(--color-liturgical-border)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="veritas-eyebrow">Etapa 1 de 8 · Intenção</p>
              <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
                O que você gostaria de refletir hoje?
              </h2>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                Sua escolha serve apenas para sugerir uma modalidade inicial —
                nunca como diagnóstico espiritual.
              </p>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Intenções para o exame">
              {INTENTION_OPTIONS.map((option) => (
                <VeritasOptionButton
                  key={option.id}
                  title={option.label}
                  description={option.caption}
                  icon={getIntentionIcon(option.id)}
                  selected={intentionId === option.id}
                  indicator="chevron"
                  onClick={() => handleSelectIntention(option.id)}
                />
              ))}
            </div>
          </div>

          {/* Nota doutrinária expansível sobre Pecado Mortal e Venial (CIC §§1854–1864) */}
          <div className="veritas-card p-4 sm:p-5">
            <button
              type="button"
              aria-expanded={showMortalVenialInfo}
              onClick={() => setShowMortalVenialInfo((v) => !v)}
              className="flex min-h-[40px] w-full items-center justify-between gap-3 text-left text-sm font-medium"
            >
              <span className="inline-flex items-center gap-2.5">
                <Info
                  className="h-4 w-4 shrink-0"
                  style={{ color: "var(--color-liturgical)" }}
                  strokeWidth={1.75}
                />
                <span>
                  {MORTAL_VENIAL_DOCTRINE.title} ({MORTAL_VENIAL_DOCTRINE.reference})
                </span>
              </span>
              {showMortalVenialInfo ? (
                <ChevronUp className="h-4 w-4 shrink-0 opacity-60" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
              )}
            </button>

            {showMortalVenialInfo && (
              <div
                className="mt-4 space-y-3 border-t pt-4 text-xs leading-relaxed sm:text-[13px]"
                style={{
                  borderColor: "var(--color-hairline)",
                  color: "var(--color-text-muted)",
                }}
              >
                <p>{MORTAL_VENIAL_DOCTRINE.intro}</p>
                <p className="font-medium text-[var(--color-text)]">
                  {MORTAL_VENIAL_DOCTRINE.conditionsHeading}
                </p>
                <ul className="space-y-2 pl-1">
                  {MORTAL_VENIAL_DOCTRINE.conditions.map((cond) => (
                    <li key={cond.label} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--color-liturgical)" }}
                      />
                      <span>
                        <strong className="text-[var(--color-text)]">
                          {cond.label}:
                        </strong>{" "}
                        {cond.detail}
                      </span>
                    </li>
                  ))}
                </ul>
                <p>{MORTAL_VENIAL_DOCTRINE.venialNote}</p>
                <p className="italic">{MORTAL_VENIAL_DOCTRINE.pastoralDisclaimer}</p>
              </div>
            )}
          </div>

          {/* Rodapé de privacidade e controles rápidos */}
          <footer
            className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div
              className="flex items-center gap-2 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Lock
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: "var(--color-liturgical)" }}
                strokeWidth={1.75}
              />
              <span>
                100% em memória temporária no navegador · zero envio à rede.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <VeritasButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStage("orientacoes");
                  scrollToTopQuietly();
                }}
              >
                Orientações para a Confissão
              </VeritasButton>
              <VeritasButton
                variant="ghost"
                size="sm"
                leftIcon={<Eraser className="h-3.5 w-3.5" strokeWidth={1.75} />}
                onClick={clearAllResponses}
              >
                Limpar todas as respostas
              </VeritasButton>
            </div>
          </footer>
        </section>
      )}

      {/* ====================================================================
          ETAPA 2 — ESCOLHA DA MODALIDADE (6 MODALIDADES)
         ==================================================================== */}
      {stage === "modalidade" && (
        <section aria-label="Escolha da modalidade" className="space-y-6">
          <div className="space-y-3">
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              onClick={() => {
                setStage("intencao");
                scrollToTopQuietly();
              }}
            >
              Voltar à intenção
            </VeritasButton>

            <p
              className="veritas-eyebrow pt-1"
              style={{ color: "var(--color-liturgical)" }}
            >
              Etapa 2 de 8 · Modalidade do Exame
            </p>
            <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
              Escolha o tipo de exame
            </h1>

            {selectedIntention && (
              <p
                className="veritas-card px-4 py-3 text-xs leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                {selectedIntention.guidanceNote}
              </p>
            )}
          </div>

          {/* 6 Modalidades como botões claramente clicáveis em coluna única */}
          <div
            className="space-y-3"
            role="group"
            aria-label="Modalidades do Exame de Consciência"
          >
            {MODALITY_OPTIONS.map((mod) => {
              const count = getModalityQuestionCount(mod.id);
              const isRecommended =
                selectedIntention?.recommendedModality === mod.id;
              const isCurrent = modalityId === mod.id;
              const badge = isRecommended
                ? "Sugerida"
                : mod.isExtended
                  ? "Opcional aprofundado"
                  : undefined;

              return (
                <VeritasOptionButton
                  key={mod.id}
                  title={mod.title}
                  description={mod.description}
                  meta={`${count} perguntas · ${mod.estimatedMinutes} · ${mod.foundationNote}`}
                  badge={badge}
                  icon={getModalityIcon(mod.id)}
                  selected={isCurrent && intentionId !== null ? false : isRecommended}
                  indicator="chevron"
                  onClick={() => handleSelectModality(mod.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================================================
          ETAPA 3 — MOMENTO DE VIDA (OPCIONAL)
         ==================================================================== */}
      {stage === "perfil" && (
        <section aria-label="Momento de vida" className="space-y-6">
          <div className="space-y-3">
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              onClick={() => {
                setStage("modalidade");
                scrollToTopQuietly();
              }}
            >
              Voltar às modalidades
            </VeritasButton>

            <p
              className="veritas-eyebrow pt-1"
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
              Esta escolha é opcional e serve apenas para adaptar o contexto
              cotidiano de exemplos e perguntas. Nada é salvo nem usado para
              presumir comportamentos ou condições espirituais.
            </p>
          </div>

          <div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            role="group"
            aria-label="Momento de vida"
          >
            {LIFE_STAGE_OPTIONS.map((option) => (
              <VeritasOptionButton
                key={option.id}
                title={option.label}
                description={option.description}
                icon={getLifeStageIcon(option.id)}
                selected={lifeStage === option.id}
                indicator="chevron"
                onClick={() => handleSelectLifeStage(option.id)}
              />
            ))}
          </div>

          <div
            className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <span
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Você pode seguir sem informar nenhum contexto.
            </span>
            <VeritasButton
              variant="secondary"
              size="sm"
              onClick={() => handleSelectLifeStage("nao-informar")}
            >
              Pular esta etapa
            </VeritasButton>
          </div>
        </section>
      )}

      {/* ====================================================================
          ETAPA 4 — ORAÇÃO PREPARATÓRIA OPCIONAL
         ==================================================================== */}
      {stage === "oracao" && (
        <section aria-label="Oração preparatória" className="space-y-7">
          <div className="space-y-3">
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              onClick={() => {
                setStage("perfil");
                scrollToTopQuietly();
              }}
            >
              Voltar ao momento de vida
            </VeritasButton>

            <p
              className="veritas-eyebrow pt-1"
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
            className="veritas-card space-y-4 border-l-2 p-6 sm:p-7"
            style={{ borderLeftColor: "var(--color-liturgical)" }}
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
            misericórdia, sem pressa nem ansiedade. Ao iniciar, o Veritas entra
            no Modo de Concentração para reduzir distrações.
          </p>

          <div
            className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <VeritasButton
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              onClick={handleStartExam}
            >
              Iniciar exame
            </VeritasButton>

            <VeritasButton
              variant="secondary"
              size="md"
              onClick={handleStartExam}
            >
              Pular oração e iniciar exame
            </VeritasButton>
          </div>
        </section>
      )}

      {/* ====================================================================
          ETAPA 5 — EXAME GUIADO (UMA PERGUNTA POR VEZ + MODO DE CONCENTRAÇÃO)
         ==================================================================== */}
      {stage === "exame" && currentQuestion && (
        <section aria-label="Exame guiado" className="space-y-6">
          {/* Barra superior de contexto e controles essenciais */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="font-semibold"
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

            <div className="flex flex-wrap items-center gap-1.5">
              <VeritasButton
                variant="ghost"
                size="sm"
                leftIcon={
                  focusMode ? (
                    <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )
                }
                onClick={() => setManualFocusOverride(!focusMode)}
              >
                {focusMode ? "Mostrar menu" : "Modo foco"}
              </VeritasButton>

              <VeritasButton
                variant="ghost"
                size="sm"
                onClick={handleChangeModalityDuringExam}
              >
                Alterar modalidade
              </VeritasButton>

              <VeritasButton
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />}
                onClick={resetFullExamination}
              >
                Reiniciar
              </VeritasButton>

              <VeritasButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowReviewEntries(false);
                  setStage("revisao");
                  scrollToTopQuietly();
                }}
              >
                Encerrar exame
              </VeritasButton>
            </div>
          </div>

          {/* Barra de progresso limpa e minimalista */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span
                className="veritas-eyebrow"
                style={{ color: "var(--color-liturgical)" }}
              >
                {currentQuestion.sectionTitle}
              </span>
              <span
                className="font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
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
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--color-surface-elevated)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: "var(--color-liturgical)",
                }}
              />
            </div>
          </div>

          {/* Corpo da Pergunta */}
          <article className="veritas-card space-y-6 p-5 sm:p-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span style={{ color: "var(--color-text-muted)" }}>
                  {currentQuestion.scriptureRef} ·{" "}
                  {currentQuestion.catechismRef}
                </span>
                <span
                  className="text-[11px] font-medium"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {currentQuestion.relatedCommandment}
                </span>
              </div>

              <h1 className="font-editorial text-[26px] font-normal leading-[1.28] sm:text-[32px]">
                {currentQuestion.prompt}
              </h1>

              {currentQuestion.contextNote && (
                <p
                  className="text-xs leading-relaxed sm:text-[13px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {currentQuestion.contextNote}
                </p>
              )}
            </div>

            {/* Área discreta de exemplos editoriais */}
            {currentQuestion.examples.length > 0 && (
              <div
                className="space-y-2 rounded-xl border px-4 py-3.5"
                style={{
                  backgroundColor: "var(--color-surface-elevated)",
                  borderColor: "var(--color-hairline)",
                }}
              >
                <p
                  className="text-[11px] font-semibold tracking-[0.1em] uppercase"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Exemplos cotidianos · contextualização editorial
                </p>
                <ul
                  className="space-y-1.5 text-xs leading-relaxed sm:text-[13px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {currentQuestion.examples.map((ex, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--color-liturgical)" }}
                        aria-hidden="true"
                      />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Alternativas de resposta como botões reais e acessíveis */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className="text-xs font-medium"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Selecione livremente se desejar (auxílio pessoal à reflexão):
                </p>
                {answers[currentQuestion.id] && (
                  <VeritasButton
                    variant="ghost"
                    size="sm"
                    leftIcon={<Eraser className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    onClick={handleClearCurrentAnswer}
                  >
                    Limpar resposta
                  </VeritasButton>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Alternativas de reflexão"
                className={
                  currentQuestion.scaleKind === "yes_no"
                    ? "grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    : "space-y-2"
                }
              >
                {PRIMARY_RESPONSE_OPTIONS[currentQuestion.scaleKind].map(
                  (option) => (
                    <VeritasOptionButton
                      key={option}
                      title={option}
                      role="radio"
                      selected={answers[currentQuestion.id] === option}
                      indicator="check"
                      onClick={() => handleAnswerSelect(option)}
                    />
                  )
                )}
              </div>

              {/* Alternativas neutras */}
              <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                {NEUTRAL_RESPONSE_OPTIONS.map((option) => {
                  const selected = answers[currentQuestion.id] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      data-selected={selected ? "true" : "false"}
                      onClick={() => handleAnswerSelect(option)}
                      className="veritas-option-btn min-h-[44px] px-3 py-2 text-center text-xs font-medium"
                      style={{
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

            {/* Fundamentação doutrinária expansível */}
            <div
              className="border-t pt-4"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <button
                type="button"
                aria-expanded={showFoundation}
                onClick={() => setShowFoundation((prev) => !prev)}
                className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs font-medium transition-colors hover:bg-[var(--color-surface-elevated)]"
                style={{ color: "var(--color-text-muted)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen
                    className="h-4 w-4"
                    style={{ color: "var(--color-liturgical)" }}
                    strokeWidth={1.75}
                  />
                  <span>Fundamentação doutrinária e aprofundamento</span>
                </span>
                {showFoundation ? (
                  <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>

              {showFoundation && (
                <div
                  className="mt-4 space-y-4 border-l-2 py-1 pl-4 sm:pl-5"
                  style={{ borderColor: "var(--color-liturgical-border)" }}
                >
                  <div className="space-y-1.5">
                    <p
                      className="text-[11px] font-semibold tracking-[0.12em] uppercase"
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
                      <strong>Fonte consultada:</strong>{" "}
                      <Link
                        href={`/biblioteca/${currentQuestion.sourceDocId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="veritas-editorial-link inline-flex items-center gap-1"
                      >
                        <span>{currentQuestion.sourceLabel}</span>
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
                      </Link>
                      {currentQuestion.sourcePages
                        ? ` (${currentQuestion.sourcePages})`
                        : ""}
                    </p>
                  </div>

                  <p
                    className="text-xs italic leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {MORTAL_VENIAL_DOCTRINE.pastoralDisclaimer}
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
                              strokeWidth={1.75}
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

          {/* Controles de navegação */}
          <nav
            aria-label="Navegação entre perguntas do exame"
            className="space-y-3"
          >
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <VeritasButton
                variant="secondary"
                size="lg"
                leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                onClick={handlePrevQuestion}
              >
                Voltar
              </VeritasButton>

              <VeritasButton
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                onClick={handleNextQuestion}
              >
                {safeIndex < questions.length - 1
                  ? "Próxima pergunta"
                  : "Concluir perguntas"}
              </VeritasButton>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <VeritasButton
                variant="ghost"
                size="sm"
                leftIcon={<SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />}
                onClick={handleNextQuestion}
              >
                Pular pergunta
              </VeritasButton>

              <VeritasButton
                variant="ghost"
                size="sm"
                leftIcon={<SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />}
                onClick={handleSkipSection}
                title={
                  nextSectionTitle
                    ? `Ir para: ${nextSectionTitle}`
                    : "Concluir perguntas"
                }
              >
                {nextSectionTitle ? "Pular seção" : "Pular última seção"}
              </VeritasButton>
            </div>
          </nav>
        </section>
      )}

      {/* ====================================================================
          ETAPA 6 — REVISÃO OPCIONAL DAS REFLEXÕES
         ==================================================================== */}
      {stage === "revisao" && (
        <section
          aria-label="Revisão opcional das reflexões"
          className="space-y-7"
        >
          <header
            className="space-y-3 border-b pb-6"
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
              pecados, pontuações morais, contadores de gravidade nem
              diagnósticos espirituais — o discernimento pertence à sua
              consciência diante de Deus e ao diálogo com o sacerdote.
            </p>
          </header>

          {clearedNotice && (
            <div
              role="status"
              className="veritas-card px-4 py-3 text-xs"
              style={{
                borderColor: "var(--color-liturgical-border)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <VeritasButton
              variant="secondary"
              size="lg"
              leftIcon={
                showReviewEntries ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )
              }
              onClick={() => setShowReviewEntries((prev) => !prev)}
            >
              {showReviewEntries
                ? "Ocultar reflexões desta sessão"
                : `Ver minhas reflexões desta sessão (${answeredEntries.length})`}
            </VeritasButton>

            <VeritasButton
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              onClick={handleProceedToClosing}
            >
              Seguir para o encerramento
            </VeritasButton>
          </div>

          {showReviewEntries && (
            <div className="space-y-6 pt-1">
              {groupedReviewSections.length === 0 ? (
                <p
                  className="veritas-card p-5 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Nenhuma resposta foi marcada nesta sessão. Você pode encerrar
                  em paz ou retornar às perguntas se desejar refletir mais um
                  pouco.
                </p>
              ) : (
                groupedReviewSections.map((group) => (
                  <div key={group.sectionId} className="veritas-card p-5 space-y-4">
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
                          className="space-y-2.5 py-4 first:pt-0 last:pb-0"
                          style={{ borderColor: "var(--color-hairline)" }}
                        >
                          <p className="font-editorial text-xl font-normal leading-snug">
                            {question.prompt}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span style={{ color: "var(--color-text-muted)" }}>
                              Reflexão marcada:{" "}
                              <strong
                                className="font-semibold"
                                style={{ color: "var(--color-text)" }}
                              >
                                {response}
                              </strong>
                            </span>
                            <VeritasButton
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setCurrentIndex(index);
                                setStage("exame");
                                scrollToTopQuietly();
                              }}
                            >
                              Rever pergunta
                            </VeritasButton>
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
            className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              onClick={() => {
                setStage("exame");
                scrollToTopQuietly();
              }}
            >
              Voltar às perguntas
            </VeritasButton>

            <VeritasButton
              variant="secondary"
              size="sm"
              leftIcon={<Eraser className="h-3.5 w-3.5" strokeWidth={1.75} />}
              onClick={clearAllResponses}
            >
              Apagar todas as respostas
            </VeritasButton>
          </footer>
        </section>
      )}

      {/* ====================================================================
          ETAPA 7 — ENCERRAMENTO
         ==================================================================== */}
      {stage === "encerramento" && (
        <section aria-label="Encerramento do exame" className="space-y-8">
          <header
            className="space-y-3 border-b pb-6"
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
              className="veritas-card px-4 py-3 text-xs"
              style={{
                borderColor: "var(--color-liturgical-border)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          {/* Oração de Encerramento — Ato de Contrição */}
          <div className="veritas-card space-y-4 p-6 sm:p-7">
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
              className="space-y-3.5 border-l-2 py-1 pl-5"
              style={{ borderColor: "var(--color-liturgical)" }}
            >
              {CLOSING_ACT_OF_CONTRITION.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="font-reading text-base sm:text-[17px]">
                  {paragraph}
                </p>
              ))}
            </blockquote>
          </div>

          {/* Ações de encerramento */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <VeritasButton
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              onClick={() => {
                setStage("orientacoes");
                scrollToTopQuietly();
              }}
            >
              Orientações para a Confissão
            </VeritasButton>

            <div className="flex flex-wrap items-center gap-2.5">
              <VeritasButton
                variant="secondary"
                size="md"
                leftIcon={<Eraser className="h-4 w-4" strokeWidth={1.75} />}
                onClick={clearAllResponses}
              >
                Apagar todas as respostas
              </VeritasButton>

              <VeritasButton
                variant="ghost"
                size="md"
                onClick={resetFullExamination}
              >
                Retornar ao início do exame
              </VeritasButton>

              <Link
                href="/inicio"
                onClick={clearAllResponses}
                className="veritas-btn-secondary inline-flex items-center justify-center px-4 py-2 text-sm"
              >
                Voltar ao Início
              </Link>
            </div>
          </div>

          {/* Integração com o Veritas */}
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="veritas-eyebrow">Aprofundamento no Veritas</p>
              <h2 className="font-editorial text-2xl font-normal">
                Leituras, orações e doutrina relacionadas
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {VERITAS_DEEPENING_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={clearAllResponses}
                  className="veritas-option-btn group flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <span
                      className="block text-[10px] font-semibold tracking-[0.12em] uppercase"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {item.area}
                    </span>
                    <span className="font-medium group-hover:text-[var(--color-liturgical)]">
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-50 group-hover:opacity-100"
                    style={{ color: "var(--color-liturgical)" }}
                    strokeWidth={1.75}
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
          className="space-y-8"
        >
          <header
            className="space-y-3 border-b pb-6"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              onClick={() => {
                setStage("encerramento");
                scrollToTopQuietly();
              }}
            >
              Voltar ao encerramento
            </VeritasButton>

            <p
              className="veritas-eyebrow pt-1"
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
              className="veritas-card px-4 py-3 text-xs"
              style={{
                borderColor: "var(--color-liturgical-border)",
                color: "var(--color-text-muted)",
              }}
            >
              {clearedNotice}
            </div>
          )}

          {/* Passos práticos da Confissão */}
          <div className="space-y-3">
            {CONFESSION_GUIDE_STEPS.map((step) => (
              <div
                key={step.numeral}
                className="veritas-card grid gap-2 p-5 sm:grid-cols-12 sm:gap-4"
              >
                <div className="sm:col-span-2">
                  <span
                    className="font-editorial text-2xl italic"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {step.numeral}.
                  </span>
                </div>
                <div className="space-y-1.5 sm:col-span-10">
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

          {/* Distinção entre pecado mortal e venial (CIC §§1854–1864) */}
          <div className="veritas-card space-y-3 p-6">
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              {MORTAL_VENIAL_DOCTRINE.reference}
            </p>
            <h2 className="font-editorial text-2xl font-normal">
              {MORTAL_VENIAL_DOCTRINE.title}
            </h2>
            <p
              className="font-reading text-[15px] leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              {MORTAL_VENIAL_DOCTRINE.intro}
            </p>
            <ul className="space-y-2 text-sm">
              {MORTAL_VENIAL_DOCTRINE.conditions.map((c) => (
                <li key={c.label} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--color-liturgical)" }}
                  />
                  <span>
                    <strong>{c.label}:</strong> {c.detail}
                  </span>
                </li>
              ))}
            </ul>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              {MORTAL_VENIAL_DOCTRINE.venialNote}
            </p>
          </div>

          {/* Fundamentos Doutrinários do acervo foundations.jsonl */}
          {foundations.length > 0 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="veritas-eyebrow">Base Documental Veritas</p>
                <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
                  Fundamentos doutrinários e pastorais
                </h2>
              </div>

              <div className="space-y-3">
                {foundations.map((f) => (
                  <article key={f.foundation_id} className="veritas-card space-y-2 p-5">
                    <p
                      className="text-[11px] font-semibold tracking-[0.12em] uppercase"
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

          <BibliographicReferences
            heading="Referências Bibliográficas e Rastreabilidade"
            references={references}
          />

          <footer
            className="flex flex-wrap items-center justify-between gap-3 border-t pt-6"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <VeritasButton
                variant="secondary"
                size="md"
                onClick={resetFullExamination}
              >
                Retornar ao início do exame
              </VeritasButton>
              <Link
                href="/inicio"
                onClick={clearAllResponses}
                className="veritas-btn-ghost inline-flex items-center px-4 py-2 text-sm"
              >
                Voltar ao Início do Veritas
              </Link>
            </div>

            <VeritasButton
              variant="secondary"
              size="md"
              leftIcon={<Eraser className="h-4 w-4" strokeWidth={1.75} />}
              onClick={clearAllResponses}
            >
              Apagar todas as respostas
            </VeritasButton>
          </footer>
        </section>
      )}
    </div>
  );
}
