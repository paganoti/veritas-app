"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Eraser,
  HeartHandshake,
  Lock,
  ScrollText,
  ShieldCheck,
  SkipForward,
  Sparkles,
} from "lucide-react";
import type { ExaminationFoundation } from "@/types/veritas";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";
import { cn } from "@/lib/utils";

type ExamPhase = "intro" | "preparacao" | "exame" | "encerramento";

interface ExaminationQuestion {
  id: string;
  categoryId: string;
  label: string;
  prompt: string;
  scriptureHint?: string;
}

interface ExaminationCategory {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  foundationId: string;
  questions: ExaminationQuestion[];
}

const EXAMINATION_CATEGORIES: ExaminationCategory[] = [
  {
    id: "dez-mandamentos",
    title: "Dez Mandamentos",
    shortTitle: "Mandamentos",
    subtitle:
      "Revisão de vida à luz da Lei de Deus e dos preceitos da Igreja (Ex 20,1-17; Mt 22,37-40; CIC Parte III).",
    foundationId: "EXM-003",
    questions: [
      {
        id: "dm-1",
        categoryId: "dez-mandamentos",
        label: "1º Mandamento — Amar a Deus sobre todas as coisas",
        prompt:
          "Coloquei Deus em primeiro lugar nas minhas escolhas, ou deixei que bens materiais, opiniões alheias, superstições ou o apego a mim mesmo ocupassem esse lugar?",
        scriptureHint: "Dt 6,5",
      },
      {
        id: "dm-2",
        categoryId: "dez-mandamentos",
        label: "2º Mandamento — Não tomar o santo nome de Deus em vão",
        prompt:
          "Tratei com reverência o nome de Deus, da Virgem Maria e dos santos, evitando blasfêmias, juramentos levianos ou promessas feitas sem seriedade?",
        scriptureHint: "Ex 20,7",
      },
      {
        id: "dm-3",
        categoryId: "dez-mandamentos",
        label: "3º Mandamento — Guardar domingos e festas de guarda",
        prompt:
          "Participei com atenção e devoção da Santa Missa aos domingos e dias santos de guarda, reservando o Dia do Senhor para o culto a Deus, a família e o descanso digno?",
        scriptureHint: "CIC §§2180–2185",
      },
      {
        id: "dm-4",
        categoryId: "dez-mandamentos",
        label: "4º Mandamento — Honrar pai e mãe",
        prompt:
          "Tratei meus pais, familiares e legítimas autoridades com gratidão, respeito, paciência e solicitude, especialmente nas suas necessidades?",
        scriptureHint: "Ef 6,1-3",
      },
      {
        id: "dm-5",
        categoryId: "dez-mandamentos",
        label: "5º Mandamento — Não matar",
        prompt:
          "Respeitei a vida humana, a dignidade corporal e espiritual minha e dos outros, evitando agressões, ódio persistente, desprezo, escândalo ou descuido imprudente com a saúde?",
        scriptureHint: "Mt 5,21-24",
      },
      {
        id: "dm-6",
        categoryId: "dez-mandamentos",
        label: "6º e 9º Mandamentos — Pureza de corpo e coração",
        prompt:
          "Guardei a castidade segundo o meu estado de vida, cuidando dos olhos, dos pensamentos, das leituras e dos meios digitais para amar as pessoas sem instrumentalizá-las?",
        scriptureHint: "Mt 5,8",
      },
      {
        id: "dm-7",
        categoryId: "dez-mandamentos",
        label: "7º e 10º Mandamentos — Justiça e desprendimento",
        prompt:
          "Fui honesto nos bens, no trabalho, nos compromissos assumidos e na restituição do que não me pertence, evitando cobiça ou inveja do que é do outro?",
        scriptureHint: "CIC §§2401–2414",
      },
      {
        id: "dm-8",
        categoryId: "dez-mandamentos",
        label: "8º Mandamento — Verdade e boa fama",
        prompt:
          "Falei a verdade com caridade, evitando mentiras, juízos precipitados, maledicências, fofocas ou palavras que ferissem a reputação de alguém?",
        scriptureHint: "Ef 4,25",
      },
    ],
  },
  {
    id: "virtudes",
    title: "Virtudes Teologais e Cardeais",
    shortTitle: "Virtudes",
    subtitle:
      "Crescimento na Fé, Esperança, Caridade, Prudência, Justiça, Fortaleza e Temperança (CIC §§1803–1832).",
    foundationId: "EXM-004",
    questions: [
      {
        id: "vir-1",
        categoryId: "virtudes",
        label: "Fé, Esperança e Caridade",
        prompt:
          "Busquei alimentar minha fé pelo estudo e pela oração, confiei na providência divina nas dificuldades e procurei amar a Deus e ao próximo com gestos concretos?",
        scriptureHint: "1Cor 13,13",
      },
      {
        id: "vir-2",
        categoryId: "virtudes",
        label: "Prudência e discernimento",
        prompt:
          "Refleti diante de Deus antes de tomar decisões importantes, buscando conselho reto em vez de agir por impulso ou precipitação?",
        scriptureHint: "Pr 14,15",
      },
      {
        id: "vir-3",
        categoryId: "virtudes",
        label: "Justiça e equidade",
        prompt:
          "Procurei dar a cada pessoa o que lhe é devido em respeito, reconhecimento, salário, tempo e verdade, sem favoritismos injustos?",
        scriptureHint: "Mq 6,8",
      },
      {
        id: "vir-4",
        categoryId: "virtudes",
        label: "Fortaleza e constância",
        prompt:
          "Mantive firmeza serena na prática do bem diante do cansaço, do respeito humano ou das contrariedades cotidianas?",
        scriptureHint: "Js 1,9",
      },
      {
        id: "vir-5",
        categoryId: "virtudes",
        label: "Temperança e domínio de si",
        prompt:
          "Exerci equilíbrio no descanso, na alimentação, no uso de telas e nos prazeres legítimos, preservando a liberdade interior?",
        scriptureHint: "Gl 5,22-23",
      },
    ],
  },
  {
    id: "pecados-capitais",
    title: "Pecados Capitais",
    shortTitle: "Pecados Capitais",
    subtitle:
      "Reconhecimento sereno das inclinações do coração para cultivar as virtudes opostas (Gl 5,19-23).",
    foundationId: "EXM-004",
    questions: [
      {
        id: "pc-1",
        categoryId: "pecados-capitais",
        label: "Soberba (oposta à humildade)",
        prompt:
          "Busquei excessivamente elogios, tive dificuldade em reconhecer meus erros, ou olhei os outros com superioridade?",
        scriptureHint: "Tg 4,6",
      },
      {
        id: "pc-2",
        categoryId: "pecados-capitais",
        label: "Avareza (oposta à generosidade)",
        prompt:
          "Apeguei-me de modo desordenado ao dinheiro ou aos bens materiais, fechando o coração à partilha com quem necessita?",
        scriptureHint: "Lc 12,15",
      },
      {
        id: "pc-3",
        categoryId: "pecados-capitais",
        label: "Luxúria (oposta à castidade)",
        prompt:
          "Consenti em desejos, imagens ou hábitos desordenados que enfraquecem a pureza do olhar e o respeito pela dignidade humana?",
        scriptureHint: "1Ts 4,3-4",
      },
      {
        id: "pc-4",
        categoryId: "pecados-capitais",
        label: "Ira (oposta à mansidão)",
        prompt:
          "Deixei-me dominar por impaciência, explosões de raiva, respostas ásperas ou ressentimentos guardados no coração?",
        scriptureHint: "Ef 4,26",
      },
      {
        id: "pc-5",
        categoryId: "pecados-capitais",
        label: "Gula (oposta à temperança)",
        prompt:
          "Cedí com frequência ao excesso na comida, na bebida ou na busca desregrada de conforto, esquecendo a sobriedade cristã?",
        scriptureHint: "1Cor 9,25",
      },
      {
        id: "pc-6",
        categoryId: "pecados-capitais",
        label: "Inveja (oposta à caridade fraterna)",
        prompt:
          "Entristeci-me com o bem, o talento ou a alegria dos outros, em vez de dar graças a Deus pelas bênçãos que Ele concede a cada pessoa?",
        scriptureHint: "Rm 12,15",
      },
      {
        id: "pc-7",
        categoryId: "pecados-capitais",
        label: "Preguiça / Acídia (oposta à diligência)",
        prompt:
          "Adiei por comodismo meus deveres espirituais ou cotidianos, permitindo que o desânimo ou a distração esfriassem meu amor a Deus?",
        scriptureHint: "Rm 12,11",
      },
    ],
  },
  {
    id: "relacionamento-com-deus",
    title: "Relacionamento com Deus",
    shortTitle: "Com Deus",
    subtitle:
      "Intimidade filial na oração, escuta da Palavra e vida sacramental.",
    foundationId: "EXM-001",
    questions: [
      {
        id: "rd-1",
        categoryId: "relacionamento-com-deus",
        label: "Vida de oração cotidiana",
        prompt:
          "Reservei momentos sinceros de oração diária — ao acordar, durante o dia e à noite — ou deixei a pressa sufocar o diálogo com Deus?",
        scriptureHint: "Lc 18,1",
      },
      {
        id: "rd-2",
        categoryId: "relacionamento-com-deus",
        label: "Vida sacramental e Eucaristia",
        prompt:
          "Aproximei-me da Eucaristia e da Confissão com preparação, gratidão e desejo sincero de conversão?",
        scriptureHint: "1Cor 11,28",
      },
      {
        id: "rd-3",
        categoryId: "relacionamento-com-deus",
        label: "Confiança na Misericórdia",
        prompt:
          "Nas quedas e fragilidades, recorri humildemente à misericórdia de Deus ou me deixei paralisar pelo desânimo e pela desconfiança?",
        scriptureHint: "Sl 51(50),19",
      },
    ],
  },
  {
    id: "relacionamento-com-proximo",
    title: "Relacionamento com o Próximo",
    shortTitle: "Com o Próximo",
    subtitle:
      "Caridade concreta na família, nas amizades, na comunidade e no perdão.",
    foundationId: "EXM-005",
    questions: [
      {
        id: "rp-1",
        categoryId: "relacionamento-com-proximo",
        label: "Convivência familiar e fraterna",
        prompt:
          "Cultivei a escuta atenta, a gentileza e o serviço discreto em casa e nos ambientes onde convivo diariamente?",
        scriptureHint: "Cl 3,12-14",
      },
      {
        id: "rp-2",
        categoryId: "relacionamento-com-proximo",
        label: "Perdão e reconciliação",
        prompt:
          "Alimentei mágoas, recusei o perdão ou deixei de pedir desculpas quando reconheci ter magoado alguém?",
        scriptureHint: "Mt 6,14-15",
      },
      {
        id: "rp-3",
        categoryId: "relacionamento-com-proximo",
        label: "Caridade nas palavras",
        prompt:
          "Minhas conversas presenciais e nas redes sociais edificaram a paz e a verdade, ou espalharam ironia ferina, divisão ou julgamento apressado?",
        scriptureHint: "Ef 4,29",
      },
    ],
  },
  {
    id: "responsabilidades-pessoais",
    title: "Responsabilidades Pessoais",
    shortTitle: "Deveres",
    subtitle:
      "Fidelidade aos deveres de estado, trabalho, estudos e administração do tempo (EXM-006).",
    foundationId: "EXM-006",
    questions: [
      {
        id: "res-1",
        categoryId: "responsabilidades-pessoais",
        label: "Deveres de estado, trabalho e estudo",
        prompt:
          "Cumpri com zelo, honestidade e espírito de serviço as responsabilidades próprias do meu estado de vida, profissão ou estudos?",
        scriptureHint: "Cl 3,23",
      },
      {
        id: "res-2",
        categoryId: "responsabilidades-pessoais",
        label: "Uso do tempo e atenção",
        prompt:
          "Desperdicei tempo em distrações excessivas deixando em segundo plano pessoas que dependem de mim ou compromissos assumidos?",
        scriptureHint: "Ef 5,15-16",
      },
      {
        id: "res-3",
        categoryId: "responsabilidades-pessoais",
        label: "Sobriedade e cuidado com o que me foi confiado",
        prompt:
          "Administrei com responsabilidade os bens, a saúde e os talentos recebidos de Deus, sem negligência nem egoísmo?",
        scriptureHint: "Lc 16,10",
      },
    ],
  },
  {
    id: "obras-de-misericordia",
    title: "Obras de Misericórdia",
    shortTitle: "Misericórdia",
    subtitle:
      "Exame das omissões de caridade segundo as obras corporais e espirituais (Mt 25,31-46; Tg 2,14-17).",
    foundationId: "EXM-005",
    questions: [
      {
        id: "om-1",
        categoryId: "obras-de-misericordia",
        label: "Obras de Misericórdia Corporais",
        prompt:
          "Estive atento às necessidades concretas dos pobres, enfermos, idosos ou aflitos ao meu alcance — oferecendo alimento, amparo, visita ou esmola segundo minhas possibilidades?",
        scriptureHint: "Mt 25,35-40",
      },
      {
        id: "om-2",
        categoryId: "obras-de-misericordia",
        label: "Obras de Misericórdia Espirituais",
        prompt:
          "Procurei consolar quem sofria, suportar com paciência as fragilidades alheias, aconselhar com prudência quando solicitado e rezar pelos vivos e pelos falecidos?",
        scriptureHint: "Gl 6,2",
      },
      {
        id: "om-3",
        categoryId: "obras-de-misericordia",
        label: "Pecados por omissão",
        prompt:
          "Deixei de fazer um bem claro que estava ao meu alcance por indiferença, medo de me incomodar ou falta de compaixão?",
        scriptureHint: "Tg 4,17",
      },
    ],
  },
];

const ALL_QUESTIONS: ExaminationQuestion[] = EXAMINATION_CATEGORIES.flatMap(
  (c) => c.questions
);

export function ExaminationClient({
  foundations,
  references,
}: {
  foundations: ExaminationFoundation[];
  references: ReferenceItemProps[];
}) {
  // PRIVACIDADE ABSOLUTA: todo estado reflexivo permanece EXCLUSIVAMENTE em memória volátil (useState).
  // Jamais persistir em localStorage, sessionStorage, cookies, banco, analytics ou console.
  const [phase, setPhase] = useState<ExamPhase>("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [markedIds, setMarkedIds] = useState<Record<string, boolean>>({});
  const [skippedIds, setSkippedIds] = useState<Record<string, boolean>>({});
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [clearedNotice, setClearedNotice] = useState(false);
  const [contritionVariant, setContritionVariant] = useState<
    "tradicional" | "breve"
  >("tradicional");

  const currentQuestion = ALL_QUESTIONS[currentIndex] ?? ALL_QUESTIONS[0];
  const currentCategory = useMemo(
    () =>
      EXAMINATION_CATEGORIES.find(
        (c) => c.id === currentQuestion.categoryId
      ) ?? EXAMINATION_CATEGORIES[0],
    [currentQuestion.categoryId]
  );

  const hasAnyPersonalInput = useMemo(() => {
    const anyMarked = Object.values(markedIds).some(Boolean);
    const anySkipped = Object.values(skippedIds).some(Boolean);
    const anyNote = Object.values(notesById).some((v) => v.trim().length > 0);
    return anyMarked || anySkipped || anyNote;
  }, [markedIds, skippedIds, notesById]);

  const personalItemsForSummary = useMemo(() => {
    return ALL_QUESTIONS.filter(
      (q) => markedIds[q.id] || (notesById[q.id] ?? "").trim().length > 0
    ).map((q) => ({
      question: q,
      category:
        EXAMINATION_CATEGORIES.find((c) => c.id === q.categoryId)?.title ?? "",
      marked: Boolean(markedIds[q.id]),
      note: (notesById[q.id] ?? "").trim(),
    }));
  }, [markedIds, notesById]);

  const clearAllResponsesNow = () => {
    setMarkedIds({});
    setSkippedIds({});
    setNotesById({});
    setClearedNotice(true);
    window.setTimeout(() => setClearedNotice(false), 4500);
  };

  const toggleMarked = (questionId: string) => {
    setMarkedIds((prev) => {
      const next = !prev[questionId];
      return { ...prev, [questionId]: next };
    });
    setSkippedIds((prev) => {
      if (!prev[questionId]) return prev;
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  const updateNote = (questionId: string, value: string) => {
    setNotesById((prev) => ({ ...prev, [questionId]: value }));
  };

  const goNext = () => {
    if (currentIndex < ALL_QUESTIONS.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setPhase("encerramento");
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    } else {
      setPhase("preparacao");
    }
  };

  const skipCurrent = () => {
    setSkippedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
    goNext();
  };

  const jumpToCategory = (categoryId: string) => {
    const idx = ALL_QUESTIONS.findIndex((q) => q.categoryId === categoryId);
    if (idx >= 0) {
      setCurrentIndex(idx);
      setPhase("exame");
    }
  };

  const categoryQuestionIndex = useMemo(() => {
    const inCat = currentCategory.questions.findIndex(
      (q) => q.id === currentQuestion.id
    );
    return inCat >= 0 ? inCat + 1 : 1;
  }, [currentCategory, currentQuestion.id]);

  return (
    <div className="space-y-8">
      {/* Cabeçalho Contemplativo + Barra Permanente de Privacidade Absoluta */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
              <HeartHandshake className="h-3.5 w-3.5" />
              Exame de Consciência · Inspirado no Confessio
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text-muted)",
              }}
            >
              <Lock className="h-3 w-3" />
              Memória volátil local
            </span>
          </div>

          <button
            type="button"
            onClick={clearAllResponsesNow}
            className="veritas-btn-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium"
            aria-label="Limpar todas as respostas agora"
          >
            <Eraser className="h-3.5 w-3.5" />
            Limpar todas as respostas agora
          </button>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Exame de Consciência
        </h1>
        <p
          className="font-reading mt-2 max-w-3xl text-base"
          style={{ color: "var(--color-text-muted)" }}
        >
          Um espaço silencioso de sinceridade diante da misericórdia de Deus,
          preparado para ajudar você a rever sua vida com paz e clareza antes da
          Confissão sacramental ou no recolhimento da noite.
        </p>

        {/* Aviso explícito de privacidade absoluta */}
        <div
          role="region"
          aria-label="Aviso de privacidade absoluta"
          className="mt-5 flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-start sm:gap-3"
          style={{
            borderColor: "var(--color-liturgical-border)",
            backgroundColor: "var(--color-liturgical-soft)",
          }}
        >
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0"
            style={{ color: "var(--color-liturgical)" }}
          />
          <div className="text-xs leading-relaxed sm:text-sm">
            <p className="font-semibold" style={{ color: "var(--color-text)" }}>
              Privacidade absoluta garantida
            </p>
            <p style={{ color: "var(--color-text-muted)" }}>
              Suas marcações e anotações existem{" "}
              <strong>somente na memória temporária desta aba</strong>. Nenhum
              dado é salvo no navegador (sem localStorage), nem enviado a
              servidores, bancos de dados, telemetria ou inteligência
              artificial. Ao fechar a página ou clicar em{" "}
              <em>&ldquo;Limpar todas as respostas agora&rdquo;</em>, tudo é
              apagado instantaneamente.
            </p>
          </div>
        </div>

        {clearedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium"
            style={{
              borderColor: "var(--color-liturgical-border)",
              backgroundColor: "var(--color-background)",
              color: "var(--color-liturgical)",
            }}
          >
            <Check className="h-4 w-4" />
            Todas as marcações e anotações desta sessão foram apagadas da
            memória.
          </div>
        )}

        {/* Navegação serena entre etapas */}
        <nav
          aria-label="Etapas do Exame de Consciência"
          className="mt-6 flex flex-wrap gap-2"
        >
          {(
            [
              { id: "intro", label: "1. Introdução e Sacramento" },
              { id: "preparacao", label: "2. Oração Preparatória" },
              { id: "exame", label: "3. Perguntas de Reflexão" },
              { id: "encerramento", label: "4. Ato de Contrição" },
            ] as const
          ).map((step) => {
            const active = phase === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setPhase(step.id)}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm",
                  active ? "veritas-btn-primary" : "veritas-btn-secondary"
                )}
                aria-current={active ? "step" : undefined}
              >
                {step.label}
              </button>
            );
          })}
        </nav>
      </section>

      {/* ETAPA 1: INTRODUÇÃO SERENA E ORIENTAÇÕES SOBRE O SACRAMENTO */}
      {phase === "intro" && (
        <div className="space-y-6">
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-semibold">
              O Sacramento da Reconciliação: encontro com a Misericórdia
            </h2>
            <p
              className="font-reading mt-3 leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Instituído por Cristo ressuscitado ao soprar sobre os Apóstolos (
              <em>Jo 20,21-23</em>), o Sacramento da Penitência e Reconciliação
              (CIC §§1422–1498; Código de Direito Canônico, cân. 959–997) não é
              um tribunal de condenação, mas o abraço do Pai que cura, perdoa e
              restaura a paz da consciência.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p
                  className="font-ceremonial text-xs uppercase tracking-wider"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Primeiro passo
                </p>
                <h3 className="font-editorial mt-1 text-lg font-semibold">
                  Contrição sincera
                </h3>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Dor da alma e rejeição do pecado cometido, unidas ao propósito
                  humilde e sereno de recomeçar com o auxílio da graça (CIC
                  §1451).
                </p>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p
                  className="font-ceremonial text-xs uppercase tracking-wider"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Segundo passo
                </p>
                <h3 className="font-editorial mt-1 text-lg font-semibold">
                  Confissão clara e humilde
                </h3>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Dizer os pecados ao sacerdote com simplicidade, sinceridade e
                  confiança, amparado pelo sigilo sacramental inviolável (CDC
                  cân. 983).
                </p>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p
                  className="font-ceremonial text-xs uppercase tracking-wider"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Terceiro passo
                </p>
                <h3 className="font-editorial mt-1 text-lg font-semibold">
                  Satisfação e paz
                </h3>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Cumprir a penitência proposta pelo confessor como sinal de
                  reparação e gratidão, evitando escrúpulos ou ansiedade
                  excessiva.
                </p>
              </div>
            </div>

            <div
              className="mt-6 rounded-xl border p-4 text-sm leading-relaxed"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface-elevated)",
              }}
            >
              <p className="font-semibold">Orientação pastoral contra escrúpulos</p>
              <p
                className="mt-1"
                style={{ color: "var(--color-text-muted)" }}
              >
                O exame de consciência não busca perfeccionismo ansioso nem
                contabilidade de culpas. O Veritas não atribui pontuações,
                classificações automáticas de gravidade nem vereditos sobre seu
                estado espiritual. Em caso de dúvida sobre a confissão, converse
                diretamente com um sacerdote de confiança.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setPhase("preparacao")}
                className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium"
              >
                Iniciar com a oração preparatória
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPhase("exame")}
                className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
              >
                Ir direto às perguntas por categoria
              </button>
            </div>
          </section>

          {/* Visão geral das 7 categorias */}
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-semibold">
              Sete caminhos de reflexão disponíveis
            </h2>
            <p
              className="mt-1.5 text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Você pode percorrer todas as perguntas em sequência ou escolher
              diretamente a categoria que melhor ajuda sua oração hoje.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EXAMINATION_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => jumpToCategory(cat.id)}
                  className="group rounded-xl border p-4 text-left transition-colors hover:border-[var(--color-liturgical)]"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-lg font-semibold">
                      {cat.title}
                    </h3>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                      style={{ color: "var(--color-liturgical)" }}
                    />
                  </div>
                  <p
                    className="mt-1.5 text-xs leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {cat.subtitle}
                  </p>
                  <p
                    className="mt-2 text-[11px] font-medium"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {cat.questions.length} reflexões abertas
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Fundamentos verificados do acervo (examination/foundations.jsonl) */}
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <BookOpen
                className="h-5 w-5"
                style={{ color: "var(--color-liturgical)" }}
              />
              <h2 className="font-editorial text-2xl font-semibold">
                Fundamentos doutrinários e pastorais
              </h2>
            </div>
            <p
              className="mt-1.5 text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Pilares verificados que estruturam este guia a partir do
              Magistério e de guias tradicionais de confissão.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {foundations.map((f) => (
                <article
                  key={f.foundation_id}
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                    {f.doctrinal_pillar}
                  </span>
                  <h3 className="font-editorial mt-2 text-lg font-semibold">
                    {f.topic}
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {f.summary}
                  </p>
                  {f.biblical_references.length > 0 && (
                    <p
                      className="mt-2 text-xs"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Sagrada Escritura: {f.biblical_references.join(" · ")}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ETAPA 2: ORAÇÕES PREPARATÓRIAS */}
      {phase === "preparacao" && (
        <section className="veritas-surface mx-auto max-w-3xl rounded-2xl p-6 sm:p-10">
          <div className="flex items-center gap-2 text-xs">
            <Sparkles
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            <span
              className="font-ceremonial uppercase tracking-wider"
              style={{ color: "var(--color-liturgical)" }}
            >
              Recolhimento Inicial
            </span>
          </div>

          <h2 className="font-editorial mt-2 text-3xl font-semibold">
            Invocação ao Espírito Santo
          </h2>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            Antes de olhar para a própria vida, peça luz ao Espírito Santo para
            enxergar com verdade, humildade e confiança no amor do Pai.
          </p>

          <div
            className="mt-6 rounded-xl border p-6"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <p className="font-ceremonial text-xs uppercase tracking-wider" style={{ color: "var(--color-liturgical)" }}>
              Vinde, Espírito Santo (Fórmula Tradicional)
            </p>
            <div className="font-reading mt-3 space-y-3">
              <p>
                Vinde, Espírito Santo, enchei os corações dos vossos fiéis e
                acendei neles o fogo do vosso amor.
              </p>
              <p>
                <strong>V.</strong> Enviai o vosso Espírito e tudo será criado.
                <br />
                <strong>R.</strong> E renovareis a face da terra.
              </p>
              <p>
                <strong>Oremos:</strong> Ó Deus, que instruístes os corações dos
                vossos fiéis com a luz do Espírito Santo, fazei que apreciemos
                retamente todas as coisas segundo o mesmo Espírito e gozemos
                sempre da sua consolação. Por Cristo, Senhor nosso. Amém.
              </p>
            </div>
          </div>

          <div
            className="mt-4 rounded-xl border p-5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface-elevated)",
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
              Oração breve pela sinceridade
            </p>
            <p className="font-reading mt-2 italic">
              &ldquo;Senhor, vós me conheceis por inteiro. Dai-me a luz serena
              para reconhecer onde me afastei do vosso amor e a confiança de
              voltar para vossos braços sem medo. Amém.&rdquo;
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setPhase("intro")}
              className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar à introdução
            </button>
            <button
              type="button"
              onClick={() => setPhase("exame")}
              className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium"
            >
              Começar o exame passo a passo
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ETAPA 3: EXAME PASSO A PASSO + VISÃO GERAL POR CATEGORIA */}
      {phase === "exame" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Sidebar de categorias (visão geral) */}
          <aside className="veritas-surface h-fit rounded-2xl p-5 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-semibold">
                Categorias
              </h2>
              <span
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Passo {currentIndex + 1} de {ALL_QUESTIONS.length}
              </span>
            </div>
            <p
              className="mt-1 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Navegue livremente entre os temas no seu ritmo.
            </p>

            <ul className="mt-4 space-y-1.5">
              {EXAMINATION_CATEGORIES.map((cat) => {
                const isCurrentCat = cat.id === currentCategory.id;
                const hasPersonalMarksInCat = cat.questions.some(
                  (q) =>
                    markedIds[q.id] ||
                    (notesById[q.id] ?? "").trim().length > 0
                );
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => jumpToCategory(cat.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors"
                      )}
                      style={
                        isCurrentCat
                          ? {
                              backgroundColor: "var(--color-liturgical-soft)",
                              borderColor: "var(--color-liturgical)",
                              color: "var(--color-liturgical)",
                            }
                          : {
                              backgroundColor: "var(--color-background)",
                              borderColor: "var(--color-border)",
                              color: "var(--color-text)",
                            }
                      }
                    >
                      <span className="font-medium">{cat.title}</span>
                      <span className="flex items-center gap-1.5 text-xs">
                        {hasPersonalMarksInCat && (
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: "var(--color-liturgical)" }}
                            title="Possui lembrete pessoal nesta sessão"
                          />
                        )}
                        <span style={{ color: "var(--color-text-muted)" }}>
                          {cat.questions.length}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              <button
                type="button"
                onClick={() => setPhase("encerramento")}
                className="veritas-btn-secondary w-full rounded-xl px-3.5 py-2.5 text-xs font-medium"
              >
                Concluir e ir ao Ato de Contrição
              </button>
            </div>
          </aside>

          {/* Cartão da pergunta atual */}
          <section className="veritas-surface flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-medium">
                  {currentCategory.title} · Reflexão {categoryQuestionIndex} de{" "}
                  {currentCategory.questions.length}
                </span>
                {currentQuestion.scriptureHint && (
                  <span
                    className="text-xs italic"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Ref.: {currentQuestion.scriptureHint}
                  </span>
                )}
              </div>

              <p
                className="mt-4 text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-liturgical)" }}
              >
                {currentQuestion.label}
              </p>

              <h2 className="font-editorial mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
                {currentQuestion.prompt}
              </h2>

              <p
                className="mt-3 text-xs leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                {currentCategory.subtitle}
              </p>

              {/* Marcação pessoal suave (sem pontuação nem gravidade) */}
              <div className="mt-6 space-y-4">
                <button
                  type="button"
                  onClick={() => toggleMarked(currentQuestion.id)}
                  aria-pressed={Boolean(markedIds[currentQuestion.id])}
                  className="flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors"
                  style={
                    markedIds[currentQuestion.id]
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
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded border"
                    style={
                      markedIds[currentQuestion.id]
                        ? {
                            backgroundColor: "var(--color-liturgical)",
                            borderColor: "var(--color-liturgical)",
                            color: "var(--color-liturgical-on)",
                          }
                        : {
                            borderColor: "var(--color-border)",
                          }
                    }
                  >
                    {markedIds[currentQuestion.id] && (
                      <Check className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      Separar este ponto como lembrete pessoal
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Opcional. Aparecerá apenas no seu resumo temporário antes
                      do encerramento.
                    </p>
                  </div>
                </button>

                {/* Anotação pessoal em memória volátil */}
                <div>
                  <label
                    htmlFor={`note-${currentQuestion.id}`}
                    className="block text-xs font-medium"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Anotação pessoal de reflexão (opcional · somente nesta tela)
                  </label>
                  <textarea
                    id={`note-${currentQuestion.id}`}
                    rows={3}
                    value={notesById[currentQuestion.id] ?? ""}
                    onChange={(e) =>
                      updateNote(currentQuestion.id, e.target.value)
                    }
                    placeholder="Escreva uma breve palavra para ajudar sua memória, se desejar..."
                    className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                      color: "var(--color-text)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Navegação entre perguntas */}
            <div
              className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: "var(--color-border)" }}
            >
              <button
                type="button"
                onClick={goPrev}
                className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
              >
                <ArrowLeft className="h-4 w-4" />
                Retornar
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={skipCurrent}
                  className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-medium"
                >
                  <SkipForward className="h-4 w-4" />
                  Pular
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium"
                >
                  {currentIndex === ALL_QUESTIONS.length - 1
                    ? "Ir ao encerramento"
                    : "Avançar"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ETAPA 4: RESUMO EFÊMERO + ATO DE CONTRIÇÃO */}
      {phase === "encerramento" && (
        <div className="space-y-6">
          {/* Lembretes pessoais temporários (sem pontuação ou julgamento) */}
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold">
                  Seus lembretes pessoais desta reflexão
                </h2>
                <p
                  className="mt-1 text-sm"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Exibidos apenas nesta tela para sua preparação pessoal. Ao
                  terminar, apague tudo com um clique.
                </p>
              </div>
              {hasAnyPersonalInput && (
                <button
                  type="button"
                  onClick={clearAllResponsesNow}
                  className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Limpar todas as respostas agora
                </button>
              )}
            </div>

            {personalItemsForSummary.length === 0 ? (
              <p
                className="mt-4 rounded-xl border p-4 text-sm"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                  color: "var(--color-text-muted)",
                }}
              >
                Você optou por fazer sua reflexão em silêncio, sem marcar itens
                nem escrever anotações. Que a paz de Cristo acompanhe seu
                propósito de conversão.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {personalItemsForSummary.map((item) => (
                  <li
                    key={item.question.id}
                    className="rounded-xl border p-4"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <p
                      className="text-xs font-medium"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {item.category} · {item.question.label}
                    </p>
                    <p className="mt-1 text-sm">{item.question.prompt}</p>
                    {item.note && (
                      <p
                        className="mt-2 rounded-lg border-l-2 pl-3 text-sm italic"
                        style={{
                          borderColor: "var(--color-liturgical)",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        {item.note}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Ato de Contrição tradicional */}
          <section className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p
                  className="font-ceremonial text-xs uppercase tracking-wider"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Encerramento e Propósito de Emenda
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-semibold">
                  Ato de Contrição
                </h2>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setContritionVariant("tradicional")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium",
                    contritionVariant === "tradicional"
                      ? "veritas-btn-primary"
                      : "veritas-btn-secondary"
                  )}
                >
                  Fórmula Tradicional
                </button>
                <button
                  type="button"
                  onClick={() => setContritionVariant("breve")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium",
                    contritionVariant === "breve"
                      ? "veritas-btn-primary"
                      : "veritas-btn-secondary"
                  )}
                >
                  Fórmula Breve
                </button>
              </div>
            </div>

            <div
              className="mt-5 rounded-xl border p-6"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
              }}
            >
              {contritionVariant === "tradicional" ? (
                <p className="font-reading leading-relaxed">
                  Meu Deus, eu me arrependo, de todo o coração, de todos os meus
                  pecados e os detesto, porque pecando não só mereci as penas
                  que justamente estabelecestes, mas principalmente porque Vos
                  ofendi a Vós, sumo bem e digno de ser amado sobre todas as
                  coisas. Por isso, proponho firmemente, com a ajuda da vossa
                  graça, não mais pecar e fugir das ocasiões próximas de pecado.
                  Amém.
                </p>
              ) : (
                <p className="font-reading leading-relaxed">
                  Senhor, eu me arrependo sinceramente de vos ter ofendido,
                  porque sois infinitamente bom e amável. Com o auxílio da vossa
                  graça, proponho firmemente corrigir-me, confessar-me e
                  perseverar no vosso amor. Amém.
                </p>
              )}
              <p
                className="mt-4 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Fórmula tradicional da Igreja Católica em domínio público
                histórico (cf. CIC §§1451–1454; EXM-002).
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPhase("exame")}
                  className="veritas-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Voltar às perguntas
                </button>
                <button
                  type="button"
                  onClick={clearAllResponsesNow}
                  className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                  <Eraser className="h-4 w-4" />
                  Limpar todas as respostas agora
                </button>
              </div>

              <Link
                href="/oracoes"
                className="inline-flex items-center gap-1.5 text-sm font-medium underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                <ScrollText className="h-4 w-4" />
                Ir para Orações e Devoções
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* Referências Bibliográficas Verificadas */}
      <BibliographicReferences
        heading="Fontes Doutrinárias e Pastorais do Exame de Consciência"
        references={references}
        editorialNote="Baseado nas fundações verificadas de examination/foundations.jsonl (CIC §§1422–1498, Código de Direito Canônico cân. 959–997 e guias pastorais do acervo). Processamento estritamente local em memória volátil."
      />
    </div>
  );
}
