"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Focus,
  Info,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import type { RosaryMystery, RosarySet } from "@/types/veritas";
import {
  buildRosarySteps,
  type RosarySetCode,
  type RosaryStep,
} from "@/services/rosary";
import { cn } from "@/lib/utils";

const SESSION_STORAGE_KEY = "veritas_rosary_session_v1";

interface SavedRosarySession {
  setId: string;
  stepIndex: number;
  isPaused: boolean;
  updatedAt: string;
}

const TRADITIONAL_PRAYER_TEXTS: Record<string, string[]> = {
  "Sinal da Cruz e Creio (Símbolo dos Apóstolos)": [
    "Pelo sinal da Santa Cruz, livrai-nos Deus, Nosso Senhor, dos nossos inimigos. Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
    "Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado. Desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na Santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.",
  ],
  "Pai Nosso": [
    "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  ],
  "Anúncio do Mistério e Pai Nosso": [
    "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  ],
  "Ave-Maria": [
    "Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós pecadores, agora e na hora da nossa morte. Amém.",
  ],
  "Glória ao Pai": [
    "Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
  ],
  "Glória ao Pai e Jaculatória de Fátima": [
    "Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
    "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.",
  ],
  "Infinitas graças vos damos & Salve Rainha": [
    "Infinitas graças vos damos, Soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos agora e para sempre tomar-nos debaixo do vosso poderoso amparo; e para mais vos obrigar, vos saudamos com uma Salve Rainha:",
    "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria.",
    "V. Rogai por nós, Santa Mãe de Deus. R. Para que sejamos dignos das promessas de Cristo. Amém.",
  ],
};

function isTraditionBasedMystery(setId: string, mystery: RosaryMystery): boolean {
  return (
    setId === "ROS-GLO" && (mystery.position === 4 || mystery.position === 5)
  );
}

function getTraditionTransparencyNote(mystery: RosaryMystery): string {
  if (mystery.position === 4) {
    return "Nota de Tradição e Magistério: A Assunção de Nossa Senhora não possui narrativa direta explícita nas Escrituras; trata-se de dogma definido pelo Papa Pio XII (Constituição Apostólica Munificentissimus Deus, 1950), em harmonia com a Tradição Apostólica e a leitura tipológica de Lc 1,48-49 e Ap 12,1.";
  }
  return "Nota de Tradição e Magistério: A Coroação de Maria como Rainha do Céu e da Terra fundamenta-se na Tradição viva da Igreja e no Magistério (cf. encíclica Ad Caeli Reginam, Pio XII, 1954), recebendo tradicionalmente o simbolismo litúrgico de Ap 12,1 sem atribuir ao texto bíblico uma narrativa histórica literal.";
}

/** Representação visual elegante das contas do Santo Rosário */
function RosaryBeadsVisualizer({
  steps,
  currentStep,
  onSelectStep,
}: {
  steps: RosaryStep[];
  currentStep: RosaryStep;
  onSelectStep: (idx: number) => void;
}) {
  // Passos da abertura (índices 0..5)
  const openingSteps = steps.filter((s) => s.phase === "abertura");
  // Passos da dezena atual (se estivermos em um mistério) ou 1º mistério para referência
  const activeMysteryPos = currentStep.mysteryPosition ?? 1;
  const decadeSteps = steps.filter(
    (s) => s.phase === "misterio" && s.mysteryPosition === activeMysteryPos
  );
  const closingStep = steps.find((s) => s.phase === "encerramento");

  return (
    <div
      className="rounded-2xl border p-4 sm:p-5"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "var(--color-background)",
      }}
      aria-label="Representação visual das contas do Terço"
    >
      {/* Progresso dos 5 Mistérios */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="text-xs font-medium"
          style={{ color: "var(--color-text-muted)" }}
        >
          Progresso dos Mistérios
        </span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((pos) => {
            const mysteryStart = steps.find(
              (s) => s.phase === "misterio" && s.mysteryPosition === pos
            );
            const mysteryEndIdx =
              steps
                .filter(
                  (s) => s.phase === "misterio" && s.mysteryPosition === pos
                )
                .at(-1)?.index ?? 0;
            const isCurrent =
              currentStep.phase === "misterio" &&
              currentStep.mysteryPosition === pos;
            const isDone =
              currentStep.phase === "encerramento" ||
              currentStep.index > mysteryEndIdx;

            return (
              <button
                key={pos}
                type="button"
                onClick={() => mysteryStart && onSelectStep(mysteryStart.index)}
                title={`Ir ao ${pos}º Mistério`}
                className="flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors"
                style={
                  isCurrent
                    ? {
                        backgroundColor: "var(--color-liturgical)",
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical-on)",
                      }
                    : isDone
                      ? {
                          backgroundColor: "var(--color-liturgical-soft)",
                          borderColor: "var(--color-liturgical-border)",
                          color: "var(--color-liturgical)",
                        }
                      : {
                          backgroundColor: "var(--color-surface)",
                          borderColor: "var(--color-border)",
                          color: "var(--color-text-muted)",
                        }
                }
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : pos}
              </button>
            );
          })}
        </div>
      </div>

      {/* Trilha visual das contas da fase atual */}
      <div className="mt-4 flex flex-col items-center gap-3">
        {currentStep.phase === "abertura" && (
          <>
            <p
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: "var(--color-liturgical)" }}
            >
              Contas Iniciais · Crucifixo e Abertura
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {openingSteps.map((st) => {
                const isActive = st.index === currentStep.index;
                const isDone = st.index < currentStep.index;
                return (
                  <button
                    key={st.index}
                    type="button"
                    onClick={() => onSelectStep(st.index)}
                    title={st.title}
                    aria-label={st.title}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "flex items-center justify-center rounded-full border transition-all",
                      st.beadType === "cross"
                        ? "h-10 w-10 text-sm font-bold"
                        : st.beadType === "large"
                          ? "h-7 w-7"
                          : "h-5 w-5",
                      isActive && "scale-110 ring-2 ring-offset-2"
                    )}
                    style={{
                      backgroundColor: isActive
                        ? "var(--color-liturgical)"
                        : isDone
                          ? "var(--color-liturgical-soft)"
                          : "var(--color-surface)",
                      borderColor:
                        isActive || isDone
                          ? "var(--color-liturgical)"
                          : "var(--color-border)",
                      color: isActive
                        ? "var(--color-liturgical-on)"
                        : "var(--color-liturgical)",
                    }}
                  >
                    {st.beadType === "cross" ? "✝" : null}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {currentStep.phase === "misterio" && (
          <>
            <p
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: "var(--color-liturgical)" }}
            >
              {activeMysteryPos}ª Dezena · Pai Nosso, 10 Ave-Marias e Glória
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {decadeSteps.map((st) => {
                const isActive = st.index === currentStep.index;
                const isDone = st.index < currentStep.index;
                const isLarge = st.beadType === "large";
                return (
                  <button
                    key={st.index}
                    type="button"
                    onClick={() => onSelectStep(st.index)}
                    title={st.title}
                    aria-label={st.title}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "flex items-center justify-center rounded-full border text-[11px] font-semibold transition-all",
                      isLarge ? "h-8 w-8" : "h-6 w-6",
                      isActive && "scale-115 shadow-sm"
                    )}
                    style={{
                      backgroundColor: isActive
                        ? "var(--color-liturgical)"
                        : isDone
                          ? "var(--color-liturgical-soft)"
                          : "var(--color-surface)",
                      borderColor:
                        isActive || isDone
                          ? "var(--color-liturgical)"
                          : "var(--color-border)",
                      color: isActive
                        ? "var(--color-liturgical-on)"
                        : isDone
                          ? "var(--color-liturgical)"
                          : "var(--color-text-muted)",
                    }}
                  >
                    {st.hailMaryIndex
                      ? st.hailMaryIndex
                      : st.prayerName.includes("Pai Nosso")
                        ? "P"
                        : "G"}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {currentStep.phase === "encerramento" && closingStep && (
          <>
            <p
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: "var(--color-liturgical)" }}
            >
              Medalha Central · Salve Rainha e Encerramento
            </p>
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 text-base font-semibold"
              style={{
                backgroundColor: "var(--color-liturgical)",
                borderColor: "var(--color-liturgical)",
                color: "var(--color-liturgical-on)",
              }}
            >
              M
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function RosaryClient({
  sets,
  recommendedSetId,
  weekdayName,
  formattedDate,
  seasonName,
  docMeta,
}: {
  sets: RosarySet[];
  recommendedSetId: RosarySetCode;
  weekdayName: string;
  formattedDate: string;
  seasonName: string;
  docMeta: Record<string, { title: string; author: string }>;
}) {
  const [selectedSetId, setSelectedSetId] = useState<string>(recommendedSetId);
  const [inSession, setInSession] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [readingMode, setReadingMode] = useState(true);
  const [distractionFree, setDistractionFree] = useState(false);
  const [resumableSession, setResumableSession] =
    useState<SavedRosarySession | null>(null);

  const selectedSet = useMemo(
    () => sets.find((s) => s.set_id === selectedSetId) ?? sets[0],
    [sets, selectedSetId]
  );

  const steps = useMemo(() => buildRosarySteps(selectedSet), [selectedSet]);
  const currentStep = steps[stepIndex] ?? steps[0];

  const currentMystery: RosaryMystery | null = useMemo(() => {
    if (currentStep.phase === "misterio" && currentStep.mysteryPosition) {
      return (
        selectedSet.mysteries.find(
          (m) => m.position === currentStep.mysteryPosition
        ) ?? null
      );
    }
    return null;
  }, [currentStep, selectedSet]);

  // Verifica sessão interrompida em sessionStorage (nunca no servidor nem localStorage)
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedRosarySession;
      if (
        parsed &&
        typeof parsed.setId === "string" &&
        typeof parsed.stepIndex === "number" &&
        sets.some((s) => s.set_id === parsed.setId)
      ) {
        setResumableSession(parsed);
      }
    } catch {
      // Ignora sessionStorage indisponível ou inválido
    }
  }, [sets]);

  // Salva progresso atual apenas em sessionStorage durante uma sessão ativa
  useEffect(() => {
    if (!inSession) return;
    try {
      const payload: SavedRosarySession = {
        setId: selectedSet.set_id,
        stepIndex,
        isPaused,
        updatedAt: new Date().toISOString(),
      };
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(payload)
      );
    } catch {
      // Ignora modo privado sem sessionStorage
    }
  }, [inSession, selectedSet.set_id, stepIndex, isPaused]);

  const startFreshRosary = (setId: string = selectedSetId) => {
    setSelectedSetId(setId);
    setStepIndex(0);
    setIsPaused(false);
    setInSession(true);
    setResumableSession(null);
  };

  const resumeSavedSession = () => {
    if (!resumableSession) return;
    const targetSet = sets.find((s) => s.set_id === resumableSession.setId);
    if (!targetSet) return;
    const targetSteps = buildRosarySteps(targetSet);
    const safeIdx = Math.min(
      Math.max(resumableSession.stepIndex, 0),
      targetSteps.length - 1
    );
    setSelectedSetId(resumableSession.setId);
    setStepIndex(safeIdx);
    setIsPaused(false);
    setInSession(true);
    setResumableSession(null);
  };

  const clearSavedSession = () => {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignora
    }
    setResumableSession(null);
  };

  const restartCurrentRosary = () => {
    setStepIndex(0);
    setIsPaused(false);
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignora
    }
  };

  const goNextStep = useCallback(() => {
    setIsPaused(false);
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  }, [steps.length]);

  const goPrevStep = useCallback(() => {
    setIsPaused(false);
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  // Atalhos de teclado suaves durante a oração (← / →)
  useEffect(() => {
    if (!inSession) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevStep();
      } else if (e.key === "Escape" && distractionFree) {
        setDistractionFree(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inSession, distractionFree, goNextStep, goPrevStep]);

  const currentPrayerParagraphs =
    TRADITIONAL_PRAYER_TEXTS[currentStep.prayerName] ?? [];

  const isCompletedAll = stepIndex === steps.length - 1;

  // ========================================================================
  // MODO DE ORAÇÃO SEM DISTRAÇÕES (overlay contemplativo limpo)
  // ========================================================================
  if (inSession && distractionFree) {
    return (
      <div
        role="region"
        aria-label="Modo de Oração sem Distrações — Santo Rosário"
        className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto px-4 py-6 sm:px-8 sm:py-10"
        style={{
          backgroundColor: "var(--color-background)",
          color: "var(--color-text)",
        }}
      >
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2">
          <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-medium">
            {selectedSet.name}
            {currentMystery ? ` · ${currentMystery.position}º Mistério` : ""}
          </span>
          <button
            type="button"
            onClick={() => setDistractionFree(false)}
            className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            <X className="h-3.5 w-3.5" />
            Sair do modo sem distrações
          </button>
        </div>

        <div className="mx-auto my-6 w-full max-w-3xl space-y-6">
          <RosaryBeadsVisualizer
            steps={steps}
            currentStep={currentStep}
            onSelectStep={(idx) => {
              setIsPaused(false);
              setStepIndex(idx);
            }}
          />

          <div className="veritas-surface rounded-2xl p-6 text-center sm:p-10">
            {currentStep.hailMaryIndex && (
              <p
                className="font-ceremonial text-xs uppercase tracking-widest"
                style={{ color: "var(--color-liturgical)" }}
              >
                Ave-Maria {currentStep.hailMaryIndex} de 10
              </p>
            )}

            <h1 className="font-editorial mt-2 text-3xl font-semibold sm:text-4xl">
              {currentMystery
                ? `${currentMystery.position}º Mistério — ${currentMystery.name}`
                : currentStep.title}
            </h1>

            <p
              className="mt-2 text-sm font-medium"
              style={{ color: "var(--color-liturgical)" }}
            >
              {currentStep.prayerName}
            </p>

            {currentMystery && (
              <p
                className="font-reading mx-auto mt-4 max-w-2xl italic"
                style={{ color: "var(--color-text-muted)" }}
              >
                &ldquo;{currentMystery.original_meditation}&rdquo;
              </p>
            )}

            {currentPrayerParagraphs.length > 0 && (
              <div
                className="font-reading mx-auto mt-5 max-w-2xl space-y-3 border-t pt-5 text-left"
                style={{ borderColor: "var(--color-border)" }}
              >
                {currentPrayerParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}

            {isPaused && (
              <p
                className="mt-5 text-xs font-medium"
                style={{ color: "var(--color-liturgical)" }}
              >
                Oração em pausa silenciosa — retome quando desejar.
              </p>
            )}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrevStep}
            disabled={stepIndex === 0}
            className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Retornar
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
          >
            {isPaused ? (
              <>
                <Play className="h-4 w-4" />
                Retomar
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" />
                Pausar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={goNextStep}
            disabled={isCompletedAll}
            className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium disabled:opacity-40"
          >
            {isCompletedAll ? "Terço concluído" : "Avançar oração"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Cabeçalho do Santo Rosário */}
      <section className="veritas-surface overflow-hidden rounded-2xl">
        <div className="grid gap-0 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
                  <Sparkles className="h-3.5 w-3.5" />
                  Santo Rosário Meditado · {weekdayName}
                </span>
                <span
                  className="capitalize"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {formattedDate} · {seasonName}
                </span>
              </div>

              <h1 className="font-editorial mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Santo Rosário Interativo
              </h1>
              <p
                className="font-reading mt-2 max-w-2xl text-base"
                style={{ color: "var(--color-text-muted)" }}
              >
                Contemple os mistérios da vida de Cristo pelas mãos de Maria, no
                ritmo sereno das contas. Distribuição semanal conforme a Carta
                Apostólica <em>Rosarium Virginis Mariae</em> (São João Paulo II,
                2002).
              </p>
            </div>

            {!inSession && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startFreshRosary(selectedSetId)}
                  className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium"
                >
                  <Play className="h-4 w-4" />
                  Iniciar {selectedSet.name}
                </button>
                <Link
                  href="/oracoes"
                  className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
                >
                  Voltar a Orações e Devoções
                </Link>
              </div>
            )}
          </div>

          <div className="relative min-h-[200px] lg:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rosary-banner.jpg"
              alt="Santo Rosário sobre mesa de madeira em ambiente contemplativo"
              className="sacred-artwork-img h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-4 py-2.5">
              <p className="text-[11px] text-white/90">
                Arte Sacra Devocional — Acervo Visual Veritas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Banner de retomada de sessão interrompida (somente sessionStorage) */}
      {!inSession && resumableSession && (
        <section
          aria-label="Retomar oração interrompida"
          className="veritas-surface flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--color-liturgical-border)" }}
        >
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--color-liturgical)" }}
            >
              Sessão em andamento nesta aba
            </p>
            <p className="mt-1 text-sm">
              Você interrompeu{" "}
              <strong>
                {sets.find((s) => s.set_id === resumableSession.setId)?.name ??
                  "o Santo Rosário"}
              </strong>{" "}
              no passo {resumableSession.stepIndex + 1}. Deseja continuar de
              onde parou?
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resumeSavedSession}
              className="veritas-btn-primary rounded-xl px-4 py-2 text-xs font-medium"
            >
              Retomar oração
            </button>
            <button
              type="button"
              onClick={clearSavedSession}
              className="veritas-btn-secondary rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              Descartar
            </button>
          </div>
        </section>
      )}

      {/* ====================================================================
          TELA INICIAL: ESCOLHA DOS 4 CONJUNTOS DE MISTÉRIOS + VISÃO DOS 5 MISTÉRIOS
         ==================================================================== */}
      {!inSession && (
        <div className="space-y-6">
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-semibold">
              Escolha os Mistérios para hoje
            </h2>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Destacamos automaticamente os mistérios recomendados para{" "}
              <strong className="lowercase">{weekdayName}</strong>, mas você
              pode escolher livremente qualquer conjunto.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {sets.map((s) => {
                const isRecommended = s.set_id === recommendedSetId;
                const isSelected = s.set_id === selectedSetId;
                return (
                  <button
                    key={s.set_id}
                    type="button"
                    onClick={() => setSelectedSetId(s.set_id)}
                    aria-pressed={isSelected}
                    className="flex flex-col justify-between rounded-xl border p-4 text-left transition-colors"
                    style={
                      isSelected
                        ? {
                            backgroundColor: "var(--color-liturgical-soft)",
                            borderColor: "var(--color-liturgical)",
                          }
                        : {
                            backgroundColor: "var(--color-background)",
                            borderColor: "var(--color-border)",
                          }
                    }
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[11px] font-medium"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {s.days.join(" e ")}
                        </span>
                        {isRecommended && (
                          <span className="veritas-liturgical-badge rounded-full px-2 py-0.5 text-[10px] font-semibold">
                            Hoje
                          </span>
                        )}
                      </div>
                      <h3 className="font-editorial mt-2 text-xl font-semibold">
                        {s.name}
                      </h3>
                    </div>
                    <p
                      className="mt-3 text-xs font-medium"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {isSelected ? "Selecionado" : "Selecionar conjunto"}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Prévia completa dos 5 mistérios do conjunto selecionado */}
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold">
                  {selectedSet.name} — Os Cinco Mistérios
                </h2>
                <p
                  className="mt-1 text-sm"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Dias habituais: {selectedSet.days.join(" e ")}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startFreshRosary(selectedSet.set_id)}
                className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium"
              >
                <Play className="h-4 w-4" />
                Iniciar este Terço
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {selectedSet.mysteries.map((m) => {
                const traditionBased = isTraditionBasedMystery(
                  selectedSet.set_id,
                  m
                );
                return (
                  <article
                    key={m.position}
                    className="rounded-xl border p-5"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-xs font-medium">
                        {m.position}º Mistério
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {traditionBased
                          ? "Tradição e Magistério"
                          : `Sagrada Escritura: ${m.biblical_reference}`}
                      </span>
                    </div>

                    <h3 className="font-editorial mt-2 text-2xl font-semibold">
                      {m.name}
                    </h3>
                    <p
                      className="mt-1 text-sm"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {m.event}
                    </p>

                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <div
                        className="rounded-lg border p-3.5 text-xs leading-relaxed"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-surface)",
                        }}
                      >
                        <p
                          className="font-semibold"
                          style={{ color: "var(--color-liturgical)" }}
                        >
                          Fruto espiritual e explicação
                        </p>
                        <p className="mt-1">{m.spiritual_explanation}</p>
                      </div>

                      <div
                        className="rounded-lg border p-3.5 text-xs leading-relaxed"
                        style={{
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-surface)",
                        }}
                      >
                        <p
                          className="font-semibold"
                          style={{ color: "var(--color-liturgical)" }}
                        >
                          Meditação original
                        </p>
                        <p className="mt-1 italic">
                          &ldquo;{m.original_meditation}&rdquo;
                        </p>
                      </div>
                    </div>

                    {traditionBased && (
                      <p
                        className="mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed"
                        style={{
                          borderColor: "var(--color-liturgical-border)",
                          backgroundColor: "var(--color-liturgical-soft)",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        <Info
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--color-liturgical)" }}
                        />
                        <span>{getTraditionTransparencyNote(m)}</span>
                      </p>
                    )}

                    <div
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Palette className="h-3.5 w-3.5" />
                        Arte sacra sugerida: <strong>{m.sacred_art.title}</strong>{" "}
                        — {m.sacred_art.artist}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {m.related_docs.map((docId) => (
                          <Link
                            key={docId}
                            href={`/biblioteca/${docId}`}
                            title={docMeta[docId]?.title ?? docId}
                            className="rounded border px-2 py-0.5 underline hover:opacity-80"
                            style={{ borderColor: "var(--color-border)" }}
                          >
                            {docId}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          SESSÃO INTERATIVA DO SANTO ROSÁRIO (PASSO A PASSO)
         ==================================================================== */}
      {inSession && (
        <div className="space-y-6">
          {/* Barra superior de controle da sessão */}
          <div className="veritas-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-medium">
                {selectedSet.name}
              </span>
              <span
                className="text-xs font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                Passo {stepIndex + 1} de {steps.length}
                {currentMystery
                  ? ` · ${currentMystery.position}º de 5 Mistérios`
                  : ""}
                {currentStep.hailMaryIndex
                  ? ` · Ave-Maria ${currentStep.hailMaryIndex}/10`
                  : ""}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setReadingMode((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                  readingMode ? "veritas-btn-primary" : "veritas-btn-secondary"
                )}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {readingMode ? "Modo Leitura: Ativo" : "Modo Leitura"}
              </button>

              <button
                type="button"
                onClick={() => setDistractionFree(true)}
                className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                <Focus className="h-3.5 w-3.5" />
                Modo sem Distrações
              </button>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Retomar
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pausar
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={restartCurrentRosary}
                className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar
              </button>

              <button
                type="button"
                onClick={() => setInSession(false)}
                className="veritas-btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Trocar mistérios
              </button>
            </div>
          </div>

          {/* Contas Visuais do Terço */}
          <RosaryBeadsVisualizer
            steps={steps}
            currentStep={currentStep}
            onSelectStep={(idx) => {
              setIsPaused(false);
              setStepIndex(idx);
            }}
          />

          {/* Cartão principal da oração e do mistério atual */}
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-medium">
                {currentStep.phase === "abertura"
                  ? "Abertura do Terço"
                  : currentStep.phase === "encerramento"
                    ? "Encerramento do Terço"
                    : `${currentStep.mysteryPosition}º Mistério · Dezena ${currentStep.mysteryPosition} de 5`}
              </span>

              {currentStep.hailMaryIndex && (
                <span
                  className="font-ceremonial rounded-full border px-3 py-1 text-xs font-semibold"
                  style={{
                    borderColor: "var(--color-liturgical-border)",
                    color: "var(--color-liturgical)",
                  }}
                >
                  Ave-Maria {currentStep.hailMaryIndex} de 10
                </span>
              )}
            </div>

            <h2 className="font-editorial mt-4 text-3xl font-semibold">
              {currentStep.title}
            </h2>
            <p
              className="mt-1 text-sm font-medium"
              style={{ color: "var(--color-liturgical)" }}
            >
              {currentStep.prayerName}
            </p>

            {isPaused && (
              <div
                className="mt-4 rounded-xl border p-4 text-sm"
                style={{
                  borderColor: "var(--color-liturgical-border)",
                  backgroundColor: "var(--color-liturgical-soft)",
                }}
              >
                Oração pausada. O seu ponto atual está preservado nesta aba para
                você retomar com tranquilidade.
              </div>
            )}

            <p
              className="mt-4 text-sm leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              {currentStep.instruction}
            </p>

            {/* Texto da oração (visível no Modo de Leitura) */}
            {readingMode && currentPrayerParagraphs.length > 0 && (
              <div
                className="mt-5 rounded-xl border p-5 sm:p-6"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p
                  className="font-ceremonial text-[11px] uppercase tracking-wider"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Texto da Oração
                </p>
                <div className="font-reading mt-3 space-y-3">
                  {currentPrayerParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Ficha completa do Mistério atual */}
            {currentMystery && (
              <div
                className="mt-6 rounded-xl border p-5"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-surface-elevated)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-xl font-semibold">
                    Contemplação: {currentMystery.name}
                  </h3>
                  <span
                    className="text-xs font-medium"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {currentMystery.biblical_reference}
                  </span>
                </div>

                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {currentMystery.event}
                </p>

                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div
                    className="rounded-lg border p-3.5 text-sm"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface)",
                    }}
                  >
                    <p
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Explicação Espiritual
                    </p>
                    <p className="mt-1">{currentMystery.spiritual_explanation}</p>
                  </div>
                  <div
                    className="rounded-lg border p-3.5 text-sm"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-surface)",
                    }}
                  >
                    <p
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Meditação
                    </p>
                    <p className="mt-1 italic">
                      &ldquo;{currentMystery.original_meditation}&rdquo;
                    </p>
                  </div>
                </div>

                {isTraditionBasedMystery(selectedSet.set_id, currentMystery) && (
                  <p
                    className="mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed"
                    style={{
                      borderColor: "var(--color-liturgical-border)",
                      backgroundColor: "var(--color-liturgical-soft)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: "var(--color-liturgical)" }}
                    />
                    <span>{getTraditionTransparencyNote(currentMystery)}</span>
                  </p>
                )}

                {/* Arte sacra sugerida + Documentos relacionados */}
                <div
                  className="mt-4 flex flex-col gap-2 border-t pt-3.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Obra de arte sacra sugerida:{" "}
                      <strong>{currentMystery.sacred_art.title}</strong> —{" "}
                      {currentMystery.sacred_art.artist} (obra histórica em
                      domínio público)
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>Fontes:</span>
                    {currentMystery.related_docs.map((docId) => (
                      <Link
                        key={docId}
                        href={`/biblioteca/${docId}`}
                        title={docMeta[docId]?.title ?? docId}
                        className="rounded border px-2 py-0.5 font-medium underline hover:opacity-80"
                        style={{
                          borderColor: "var(--color-border)",
                          color: "var(--color-liturgical)",
                        }}
                      >
                        {docId}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Controles principais: Retornar / Avançar */}
            <div
              className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: "var(--color-border)" }}
            >
              <button
                type="button"
                onClick={goPrevStep}
                disabled={stepIndex === 0}
                className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Retornar oração
              </button>

              {isCompletedAll ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={restartCurrentRosary}
                    className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Rezar novamente
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearSavedSession();
                      setInSession(false);
                    }}
                    className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium"
                  >
                    <Check className="h-4 w-4" />
                    Concluir em paz
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={goNextStep}
                  className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium"
                >
                  Avançar oração
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
