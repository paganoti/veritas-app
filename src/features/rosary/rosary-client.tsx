"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Maximize2,
  Minimize2,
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
import type { MonthlySacredArtInfo } from "@/services/monthly-sacred-art";
import {
  ROSARY_SET_COVER_ARTWORK,
  getMysteryArtwork,
} from "@/config/rosary-artwork";
import { VeritasButton } from "@/components/ui/veritas-controls";
import { MonthlyDevotionCard } from "@/components/sacred-art/monthly-devotion-card";
import { cn } from "@/lib/utils";

interface RosaryClientProps {
  sets: RosarySet[];
  recommendedSetId: RosarySetCode;
  weekdayName: string;
  formattedDate: string;
  seasonName: string;
  monthlyArt: MonthlySacredArtInfo;
  docMeta: Record<string, { title: string; author: string }>;
}

const SESSION_STORAGE_KEY = "veritas_rosary_session_v2";

const TRADITIONAL_PRAYER_TEXTS: Record<string, string[]> = {
  "Sinal da Cruz e Creio (Símbolo dos Apóstolos)": [
    "Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
    "Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.",
    "Creio no Espírito Santo, na santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.",
  ],
  "Pai Nosso": [
    "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu.",
    "O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  ],
  "Anúncio do Mistério e Pai Nosso": [
    "Contemple serenamente o mistério diante de Cristo e Maria, e reze:",
    "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  ],
  "Ave-Maria": [
    "Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus.",
    "Santa Maria, Mãe de Deus, rogai por nós pecadores, agora e na hora da nossa morte. Amém.",
  ],
  "Glória ao Pai": [
    "Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
  ],
  "Glória ao Pai e Jaculatória de Fátima": [
    "Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
    "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.",
  ],
  "Infinitas graças vos damos & Salve Rainha": [
    "Infinitas graças vos damos, soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos agora e para sempre tomar-nos debaixo do vosso poderoso amparo.",
    "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei, e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.",
  ],
};

interface SavedSession {
  setId: string;
  stepIndex: number;
  updatedAt: string;
}

export function RosaryClient({
  sets,
  recommendedSetId,
  weekdayName,
  formattedDate,
  seasonName,
  monthlyArt,
  docMeta,
}: RosaryClientProps) {
  const [selectedSetId, setSelectedSetId] = useState<string>(recommendedSetId);
  const [inSession, setInSession] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [distractionFree, setDistractionFree] = useState(false);
  const [modalMysteryPos, setModalMysteryPos] = useState<number | null>(null);
  const [modalBeadCount, setModalBeadCount] = useState<number>(0);
  const [contemplatedKeys, setContemplatedKeys] = useState<string[]>([]);
  const [resumableSession, setResumableSession] = useState<SavedSession | null>(
    null
  );

  // Restaura sessão pausada opcional (sessionStorage) sem qualquer cobrança
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedSession;
        if (parsed?.setId && typeof parsed.stepIndex === "number") {
          setResumableSession(parsed);
        }
      }
    } catch {
      // Ignora indisponibilidade de sessionStorage
    }
  }, []);

  const selectedSet = useMemo(
    () => sets.find((s) => s.set_id === selectedSetId) ?? sets[0],
    [sets, selectedSetId]
  );

  const steps: RosaryStep[] = useMemo(
    () => buildRosarySteps(selectedSet),
    [selectedSet]
  );

  const currentStep = steps[stepIndex] ?? steps[0];

  const currentMystery: RosaryMystery | undefined = useMemo(() => {
    if (!currentStep?.mysteryPosition) return selectedSet.mysteries[0];
    return selectedSet.mysteries.find(
      (m) => m.position === currentStep.mysteryPosition
    );
  }, [currentStep, selectedSet]);

  const modalMystery: RosaryMystery | undefined = useMemo(() => {
    if (modalMysteryPos === null) return undefined;
    return selectedSet.mysteries.find((m) => m.position === modalMysteryPos);
  }, [modalMysteryPos, selectedSet]);

  // Salva posição atual durante sessão ativa para permitir pausa/retomada suave
  useEffect(() => {
    if (!inSession) return;
    try {
      const payload: SavedSession = {
        setId: selectedSet.set_id,
        stepIndex,
        updatedAt: new Date().toISOString(),
      };
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(payload)
      );
    } catch {
      // Ignora
    }
  }, [inSession, selectedSet.set_id, stepIndex]);

  const goNextStep = useCallback(() => {
    setIsPaused(false);
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  }, [steps.length]);

  const goPrevStep = useCallback(() => {
    setIsPaused(false);
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  // Atalhos de teclado (← / → na oração, Esc fecha modal ou modo foco)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "Escape") {
        if (modalMysteryPos !== null) {
          setModalMysteryPos(null);
          return;
        }
        if (distractionFree) {
          setDistractionFree(false);
          return;
        }
      }
      if (!inSession) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevStep();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inSession, distractionFree, modalMysteryPos, goNextStep, goPrevStep]);

  const startGuidedRosary = (fromMysteryPos?: number) => {
    setIsPaused(false);
    setModalMysteryPos(null);
    if (fromMysteryPos) {
      const targetIdx = steps.findIndex(
        (s) => s.mysteryPosition === fromMysteryPos
      );
      setStepIndex(targetIdx >= 0 ? targetIdx : 0);
    } else {
      setStepIndex(0);
    }
    setInSession(true);
    setResumableSession(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const resumeSavedRosary = () => {
    if (!resumableSession) return;
    const targetSet = sets.find((s) => s.set_id === resumableSession.setId);
    if (!targetSet) return;
    const targetSteps = buildRosarySteps(targetSet);
    const safeIdx = Math.min(
      Math.max(resumableSession.stepIndex, 0),
      targetSteps.length - 1
    );
    setSelectedSetId(targetSet.set_id);
    setStepIndex(safeIdx);
    setIsPaused(false);
    setInSession(true);
    setResumableSession(null);
  };

  const finishRosarySession = () => {
    setInSession(false);
    setDistractionFree(false);
    setIsPaused(false);
    setStepIndex(0);
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignora
    }
    setResumableSession(null);
  };

  const toggleContemplatedMystery = (setId: string, position: number) => {
    const key = `${setId}-${position}`;
    setContemplatedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const openMysteryModal = (position: number) => {
    setModalMysteryPos(position);
    setModalBeadCount(0);
  };

  const activeSetContemplatedCount = selectedSet.mysteries.filter((m) =>
    contemplatedKeys.includes(`${selectedSet.set_id}-${m.position}`)
  ).length;

  const currentPrayerParagraphs =
    TRADITIONAL_PRAYER_TEXTS[currentStep.prayerName] ?? [];
  const isCompletedAll = stepIndex === steps.length - 1;
  const activeArtwork = getMysteryArtwork(
    selectedSet.set_id,
    currentMystery?.position ?? 1
  );

  // =========================================================================
  // MODO DE ORAÇÃO GUIADA PROGRESSIVA (normal ou sem distrações)
  // =========================================================================
  if (inSession) {
    const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);
    const sessionContent = (
      <div className="mx-auto w-full max-w-[720px] space-y-6">
        {/* Topo da sessão */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="veritas-liturgical-badge rounded-full px-3 py-1 font-medium">
              {selectedSet.name}
              {currentStep.mysteryPosition
                ? ` · ${currentStep.mysteryPosition}º Mistério`
                : " · Abertura"}
            </span>
            <span style={{ color: "var(--color-text-muted)" }}>
              Passo {stepIndex + 1} de {steps.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={
                isPaused ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )
              }
              onClick={() => setIsPaused((p) => !p)}
            >
              {isPaused ? "Retomar" : "Pausar"}
            </VeritasButton>

            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={
                distractionFree ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )
              }
              onClick={() => setDistractionFree((d) => !d)}
            >
              {distractionFree ? "Sair da tela cheia" : "Modo foco"}
            </VeritasButton>

            <VeritasButton
              variant="secondary"
              size="sm"
              onClick={finishRosarySession}
            >
              Encerrar
            </VeritasButton>
          </div>
        </div>

        {/* Barra de progresso entre as contas */}
        <div
          role="progressbar"
          aria-label="Progresso do Santo Rosário"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={stepIndex + 1}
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

        {isPaused ? (
          <div className="veritas-card space-y-5 p-8 text-center">
            <p className="veritas-eyebrow">Oração em Pausa</p>
            <h2 className="font-editorial text-3xl font-normal">
              Respire em silêncio e retome quando desejar
            </h2>
            <p
              className="mx-auto max-w-md text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Sua posição atual ({currentStep.title}) permanece guardada nesta
              sessão para continuar em paz.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <VeritasButton
                variant="primary"
                size="lg"
                leftIcon={<Play className="h-4 w-4" />}
                onClick={() => setIsPaused(false)}
              >
                Retomar oração
              </VeritasButton>
              <VeritasButton
                variant="secondary"
                size="lg"
                onClick={finishRosarySession}
              >
                Encerrar sessão
              </VeritasButton>
            </div>
          </div>
        ) : (
          <article className="veritas-card overflow-hidden">
            {/* Pintura correspondente ao mistério atual + meditação */}
            <div className="grid gap-0 sm:grid-cols-12">
              <figure className="relative bg-black/5 sm:col-span-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeArtwork.src}
                  alt={activeArtwork.alt}
                  className="sacred-artwork-img h-60 w-full object-cover sm:h-full"
                />
                <figcaption className="bg-black/65 px-3 py-1.5 text-[11px] text-[#F7F3EC]">
                  {activeArtwork.title} · {activeArtwork.artist}
                </figcaption>
              </figure>

              <div className="flex flex-col justify-between space-y-5 p-5 sm:col-span-7 sm:p-7">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className="font-semibold uppercase tracking-[0.12em]"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {currentStep.phase === "abertura"
                        ? "Abertura do Rosário"
                        : currentStep.phase === "encerramento"
                          ? "Encerramento"
                          : `${currentStep.mysteryPosition}º Mistério`}
                    </span>
                    {currentMystery && currentStep.phase === "misterio" && (
                      <span style={{ color: "var(--color-text-muted)" }}>
                        {currentMystery.biblical_reference}
                      </span>
                    )}
                  </div>

                  <h1 className="font-editorial text-2xl font-normal leading-snug sm:text-3xl">
                    {currentStep.title}
                  </h1>

                  {/* Contas visuais da dezena (1 a 10 Ave-Marias) */}
                  {currentStep.phase === "misterio" && (
                    <div
                      className="flex items-center gap-1.5 pt-1"
                      aria-label={
                        currentStep.hailMaryIndex
                          ? `${currentStep.hailMaryIndex}ª de 10 Ave-Marias`
                          : "Dezena do mistério"
                      }
                    >
                      {Array.from({ length: 10 }).map((_, idx) => {
                        const beadNum = idx + 1;
                        const active = currentStep.hailMaryIndex === beadNum;
                        const done =
                          currentStep.hailMaryIndex !== undefined &&
                          beadNum < currentStep.hailMaryIndex;
                        return (
                          <span
                            key={beadNum}
                            className="flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold transition-all"
                            style={{
                              borderColor:
                                active || done
                                  ? "var(--color-liturgical)"
                                  : "var(--color-border)",
                              backgroundColor: active
                                ? "var(--color-liturgical)"
                                : done
                                  ? "var(--color-liturgical-soft)"
                                  : "transparent",
                              color: active
                                ? "var(--color-liturgical-on)"
                                : done
                                  ? "var(--color-liturgical)"
                                  : "var(--color-text-muted)",
                            }}
                          >
                            {beadNum}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Meditação do mistério */}
                  {currentMystery && currentStep.phase === "misterio" && (
                    <p
                      className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                      style={{
                        backgroundColor: "var(--color-surface-elevated)",
                        borderColor: "var(--color-hairline)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      <strong className="text-[var(--color-text)]">
                        Meditação:
                      </strong>{" "}
                      {currentMystery.original_meditation}
                    </p>
                  )}
                </div>

                {/* Texto da oração atual (uma por vez, contemplativo) */}
                <div
                  className="space-y-3 border-t pt-4"
                  style={{ borderColor: "var(--color-hairline)" }}
                >
                  <p className="veritas-eyebrow">{currentStep.prayerName}</p>
                  <div className="space-y-2.5">
                    {currentPrayerParagraphs.map((paragraph, i) => (
                      <p
                        key={i}
                        className="font-reading text-[15px] leading-relaxed"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Controles confortáveis de navegação */}
        {!isPaused && (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <VeritasButton
              variant="secondary"
              size="lg"
              disabled={stepIndex === 0}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={goPrevStep}
            >
              Retornar oração
            </VeritasButton>

            {isCompletedAll ? (
              <VeritasButton
                variant="primary"
                size="lg"
                leftIcon={<Check className="h-4 w-4" />}
                onClick={finishRosarySession}
              >
                Concluir o Santo Rosário
              </VeritasButton>
            ) : (
              <VeritasButton
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={goNextStep}
              >
                Avançar oração
              </VeritasButton>
            )}
          </div>
        )}
      </div>
    );

    if (distractionFree) {
      return (
        <div
          role="region"
          aria-label="Modo de Oração sem Distrações — Santo Rosário"
          className="fixed inset-0 z-50 overflow-y-auto px-4 py-8 sm:px-8"
          style={{
            backgroundColor: "var(--color-background)",
            color: "var(--color-text)",
          }}
        >
          {sessionContent}
        </div>
      );
    }

    return sessionContent;
  }

  // =========================================================================
  // VISÃO PRINCIPAL DO SANTO ROSÁRIO — GALERIA DOS 4 CONJUNTOS + 5 MISTÉRIOS
  // =========================================================================
  return (
    <div className="mx-auto w-full max-w-[780px] space-y-8 pb-10">
      {/* Cabeçalho limpo e contemplativo */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="veritas-eyebrow"
            style={{ color: "var(--color-liturgical)" }}
          >
            {formattedDate} · {seasonName}
          </span>
        </div>
        <h1 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
          Santo Rosário
        </h1>
        <p
          className="text-sm leading-relaxed"
          style={{ color: "var(--color-text-muted)" }}
        >
          Escolha um conjunto de mistérios para contemplar as pinturas sacras,
          meditar a Escritura e rezar no seu ritmo.
        </p>
      </header>

      {/* Aviso discreto de sessão pausada (opcional, sem cobrança) */}
      {resumableSession && (
        <div className="veritas-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs leading-relaxed">
            <p className="font-semibold">Há uma oração em andamento</p>
            <p style={{ color: "var(--color-text-muted)" }}>
              Você pode retomar de onde parou ou iniciar um novo conjunto em
              paz.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <VeritasButton
              variant="primary"
              size="sm"
              leftIcon={<Play className="h-3.5 w-3.5" />}
              onClick={resumeSavedRosary}
            >
              Retomar
            </VeritasButton>
            <VeritasButton
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={finishRosarySession}
            >
              Descartar
            </VeritasButton>
          </div>
        </div>
      )}

      {/* 1. SELETOR DOS 4 CONJUNTOS DE MISTÉRIOS COM PINTURAS SACRAS */}
      <section aria-label="Conjuntos de Mistérios do Rosário" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="veritas-eyebrow">Os Quatro Conjuntos</p>
          <span
            className="text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            Tradição de hoje ({weekdayName}):{" "}
            <strong className="font-medium text-[var(--color-text)]">
              {ROSARY_SET_COVER_ARTWORK[recommendedSetId].shortLabel}
            </strong>
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Selecionar conjunto de mistérios"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {sets.map((set) => {
            const setCode = set.set_id as RosarySetCode;
            const cover = ROSARY_SET_COVER_ARTWORK[setCode];
            const isSelected = selectedSet.set_id === set.set_id;
            const isToday = recommendedSetId === set.set_id;

            return (
              <button
                key={set.set_id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                data-selected={isSelected ? "true" : "false"}
                onClick={() => setSelectedSetId(set.set_id)}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-2xl border p-1.5 text-left transition-all",
                  isSelected
                    ? "ring-2 ring-[var(--color-liturgical)] ring-offset-2 ring-offset-[var(--color-background)]"
                    : "hover:border-[var(--color-liturgical-border)]"
                )}
                style={{
                  borderColor: isSelected
                    ? "var(--color-liturgical)"
                    : "var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                }}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cover.artwork.src}
                    alt={cover.artwork.alt}
                    className={cn(
                      "sacred-artwork-img h-full w-full object-cover transition-all duration-300",
                      isSelected
                        ? "scale-[1.02] opacity-100"
                        : "opacity-75 grayscale-[55%] group-hover:opacity-95 group-hover:grayscale-0"
                    )}
                  />
                  {/* Indicador acessível de seleção (ícone + texto, não só cor) */}
                  {isSelected && (
                    <span
                      className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full shadow-sm"
                      style={{
                        backgroundColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical-on)",
                      }}
                      aria-hidden="true"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                    </span>
                  )}
                  {isToday && (
                    <span
                      className="absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm"
                      style={{
                        backgroundColor: "rgba(20, 16, 14, 0.72)",
                        color: "#F7F3EC",
                      }}
                    >
                      Hoje
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between px-1.5 pt-2 pb-1">
                  <span
                    className={cn(
                      "text-xs sm:text-sm",
                      isSelected ? "font-semibold" : "font-medium"
                    )}
                    style={{
                      color: isSelected
                        ? "var(--color-liturgical)"
                        : "var(--color-text)",
                    }}
                  >
                    {cover.shortLabel}
                  </span>
                  {isSelected && (
                    <span
                      className="text-[10px] font-medium"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Ativo
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. GALERIA DOS 5 MISTÉRIOS DO CONJUNTO SELECIONADO */}
      <section
        aria-label={`Galeria — ${selectedSet.name}`}
        className="veritas-card space-y-5 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
              {selectedSet.name}
            </h2>
            <p
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              {selectedSet.days.join(" e ")} · Toque numa pintura para contemplar
              ou rezar cada mistério
            </p>
          </div>
          <span
            className="text-xs font-medium"
            style={{ color: "var(--color-text-muted)" }}
          >
            {activeSetContemplatedCount} de 5 contemplados
          </span>
        </div>

        {/* Sequência visual das 5 pinturas distintas */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {selectedSet.mysteries.map((mystery) => {
            const art = getMysteryArtwork(selectedSet.set_id, mystery.position);
            const isContemplated = contemplatedKeys.includes(
              `${selectedSet.set_id}-${mystery.position}`
            );
            return (
              <button
                key={mystery.position}
                type="button"
                onClick={() => openMysteryModal(mystery.position)}
                aria-label={`${mystery.position}º Mistério: ${mystery.name}`}
                className="group flex flex-col overflow-hidden rounded-xl border p-1 text-left transition-all hover:border-[var(--color-liturgical)] hover:shadow-sm"
                style={{
                  borderColor: isContemplated
                    ? "var(--color-liturgical)"
                    : "var(--color-hairline)",
                  backgroundColor: "var(--color-surface)",
                }}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-black/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={art.src}
                    alt={art.alt}
                    className="sacred-artwork-img h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  {isContemplated && (
                    <span
                      className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical-on)",
                      }}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" strokeWidth={2.75} />
                    </span>
                  )}
                </div>
                <div className="space-y-0.5 px-1 pt-2 pb-1">
                  <span
                    className="block text-[11px] font-semibold"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {mystery.position}º Mistério
                  </span>
                  <span className="line-clamp-2 text-[11px] leading-snug text-[var(--color-text)]">
                    {mystery.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Botão principal de ação para iniciar a oração guiada */}
        <div className="pt-1">
          <VeritasButton
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => startGuidedRosary()}
          >
            Iniciar Santo Rosário Guiado ({selectedSet.name})
          </VeritasButton>
        </div>
      </section>

      {/* 3. ARTE SACRA MENSAL E LITÚRGICA (EDUCATIVA E CONTEMPLATIVA) */}
      <MonthlyDevotionCard monthly={monthlyArt} seasonName={seasonName} />

      {/* ====================================================================
          MODAL ACESSÍVEL DE CONTEMPLAÇÃO E ORAÇÃO DO MISTÉRIO SELECIONADO
         ==================================================================== */}
      {modalMystery && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rosary-mystery-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalMysteryPos(null);
          }}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border shadow-xl"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor: "var(--color-border)",
            }}
          >
            {/* Cabeçalho fixo do modal */}
            <div
              className="flex items-start justify-between gap-3 border-b px-5 py-4"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <div className="space-y-0.5">
                <p
                  className="veritas-eyebrow"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {modalMystery.position}º Mistério · {selectedSet.name}
                </p>
                <h2
                  id="rosary-mystery-modal-title"
                  className="font-editorial text-2xl font-normal leading-tight"
                >
                  {modalMystery.name}
                </h2>
                <p
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {modalMystery.biblical_reference}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMysteryPos(null)}
                aria-label="Fechar meditação do mistério"
                className="veritas-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Corpo rolável com pintura ampliada, meditação e orações da dezena */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {(() => {
                const art = getMysteryArtwork(
                  selectedSet.set_id,
                  modalMystery.position
                );
                return (
                  <figure className="space-y-2">
                    <div
                      className="overflow-hidden rounded-xl border bg-black/5"
                      style={{ borderColor: "var(--color-hairline)" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.src}
                        alt={art.alt}
                        className="sacred-artwork-img max-h-[300px] w-full object-contain"
                      />
                    </div>
                    <figcaption
                      className="text-[11px] leading-snug"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      <strong className="font-medium text-[var(--color-text)]">
                        {art.title}
                      </strong>{" "}
                      — {art.artist} · {art.license}
                    </figcaption>
                  </figure>
                );
              })()}

              {/* Contexto e meditação */}
              <div className="veritas-card space-y-2.5 p-4 text-sm">
                <p style={{ color: "var(--color-text-muted)" }}>
                  <strong className="text-[var(--color-text)]">
                    Acontecimento:
                  </strong>{" "}
                  {modalMystery.event}
                </p>
                <p style={{ color: "var(--color-text-muted)" }}>
                  <strong className="text-[var(--color-text)]">
                    Fruto espiritual:
                  </strong>{" "}
                  {modalMystery.spiritual_explanation}
                </p>
                <p className="font-reading pt-1 text-[15px] leading-relaxed">
                  {modalMystery.original_meditation}
                </p>
              </div>

              {/* Bloco 1 — Pai Nosso */}
              <div className="veritas-card space-y-2 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[11px]"
                    style={{
                      backgroundColor: "var(--color-liturgical-soft)",
                      color: "var(--color-liturgical)",
                    }}
                  >
                    1
                  </span>
                  <span>Pai Nosso</span>
                </div>
                {TRADITIONAL_PRAYER_TEXTS["Pai Nosso"].map((p, i) => (
                  <p
                    key={i}
                    className="font-reading text-sm leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {p}
                  </p>
                ))}
              </div>

              {/* Bloco 2 — Ave-Maria (10 contas clicáveis) */}
              <div className="veritas-card space-y-3 p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[11px]"
                      style={{
                        backgroundColor: "var(--color-liturgical-soft)",
                        color: "var(--color-liturgical)",
                      }}
                    >
                      2
                    </span>
                    <span>Ave-Maria · 10 contas</span>
                  </div>
                  <span style={{ color: "var(--color-text-muted)" }}>
                    {modalBeadCount} de 10
                  </span>
                </div>

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Contador de 10 Ave-Marias"
                >
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const num = idx + 1;
                    const filled = num <= modalBeadCount;
                    return (
                      <button
                        key={num}
                        type="button"
                        aria-label={`Marcar ${num}ª Ave-Maria`}
                        aria-pressed={filled}
                        onClick={() =>
                          setModalBeadCount(modalBeadCount === num ? num - 1 : num)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition-colors"
                        style={{
                          borderColor: filled
                            ? "var(--color-liturgical)"
                            : "var(--color-border)",
                          backgroundColor: filled
                            ? "var(--color-liturgical)"
                            : "var(--color-surface-elevated)",
                          color: filled
                            ? "var(--color-liturgical-on)"
                            : "var(--color-text-muted)",
                        }}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>

                {TRADITIONAL_PRAYER_TEXTS["Ave-Maria"].map((p, i) => (
                  <p
                    key={i}
                    className="font-reading text-sm leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {p}
                  </p>
                ))}
              </div>

              {/* Bloco 3 — Glória ao Pai */}
              <div className="veritas-card space-y-2 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[11px]"
                    style={{
                      backgroundColor: "var(--color-liturgical-soft)",
                      color: "var(--color-liturgical)",
                    }}
                  >
                    3
                  </span>
                  <span>Glória ao Pai e Jaculatória de Fátima</span>
                </div>
                {TRADITIONAL_PRAYER_TEXTS[
                  "Glória ao Pai e Jaculatória de Fátima"
                ].map((p, i) => (
                  <p
                    key={i}
                    className="font-reading text-sm leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {p}
                  </p>
                ))}
              </div>

              {/* Referências documentais do acervo */}
              {modalMystery.related_docs.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <p className="veritas-eyebrow">Referências no Veritas</p>
                  <div className="flex flex-wrap gap-2">
                    {modalMystery.related_docs.slice(0, 3).map((docId) => (
                      <Link
                        key={docId}
                        href={`/biblioteca/${docId}`}
                        className="veritas-btn-secondary inline-flex min-h-[36px] items-center gap-1 px-3 py-1 text-xs"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>{docMeta[docId]?.title ?? docId}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé fixo do modal */}
            <div
              className="flex flex-col gap-2 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <VeritasButton
                variant="secondary"
                size="md"
                leftIcon={<Play className="h-4 w-4" />}
                onClick={() => startGuidedRosary(modalMystery.position)}
              >
                Rezar guiado daqui
              </VeritasButton>

              <VeritasButton
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => {
                  const key = `${selectedSet.set_id}-${modalMystery.position}`;
                  if (!contemplatedKeys.includes(key)) {
                    toggleContemplatedMystery(
                      selectedSet.set_id,
                      modalMystery.position
                    );
                  }
                  if (modalMystery.position < 5) {
                    setModalMysteryPos(modalMystery.position + 1);
                    setModalBeadCount(0);
                  } else {
                    setModalMysteryPos(null);
                  }
                }}
              >
                {modalMystery.position < 5
                  ? `Continuar para o ${modalMystery.position + 1}º mistério`
                  : "Concluir contemplação"}
              </VeritasButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
