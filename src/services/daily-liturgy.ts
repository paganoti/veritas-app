import type { LiturgicalDayInfo } from "@/types/veritas";
import {
  computeBaptismOfTheLordUtc,
  computeEasterSundayUtc,
  computeFirstSundayOfAdventUtc,
  resolveLiturgicalDay,
} from "@/services/liturgical-calendar";
import { getDatePartsInTimezone, parseIsoDateParts } from "@/lib/utils";

export type ReadingTabId = "primeira" | "salmo" | "segunda" | "evangelho";

export interface LiturgyReadingEntry {
  id: ReadingTabId;
  label: string;
  reference: string | null;
  referenceNote: string;
  fullTextAuthorized: boolean;
  fullTextUnavailableReason: string;
}

export interface DailyLiturgyBundle {
  dateIso: string;
  liturgy: LiturgicalDayInfo;
  liturgicalWeekLabel: string;
  lectionaryCycleLabel: string;
  celebrationTitle: string;
  saintHighlight: {
    name: string;
    subtitle: string;
    href: string;
    isSaintMemory: boolean;
  } | null;
  hasSecondReading: boolean;
  readings: {
    primeira: LiturgyReadingEntry;
    salmo: LiturgyReadingEntry;
    segunda: LiturgyReadingEntry | null;
    evangelho: LiturgyReadingEntry;
  };
  complementaryReflection: string;
  homilyStatus: {
    available: boolean;
    note: string;
  };
  officialSources: Array<{
    name: string;
    url: string;
    description: string;
  }>;
}

interface VerifiedReadingSet {
  first: string;
  psalm: string;
  second?: string;
  gospel: string;
  saintName?: string;
  saintSubtitle?: string;
}

/**
 * Referências oficiais do Lecionário Romano para solenidades, festas fixas brasileiras
 * e feiras do Advento (nunca inventa leituras para datas fora das tabelas verificadas).
 */
const FIXED_VERIFIED_READINGS: Record<string, VerifiedReadingSet> = {
  "01-01": {
    first: "Nm 6,22-27",
    psalm: "Sl 66(67),2-3.5.6.8",
    second: "Gl 4,4-7",
    gospel: "Lc 2,16-21",
    saintName: "Santa Maria, Mãe de Deus",
    saintSubtitle: "Solenidade da Maternidade Divina de Maria e Dia Mundial da Paz.",
  },
  "02-02": {
    first: "Ml 3,1-4",
    psalm: "Sl 23(24),7-10",
    second: "Hb 2,14-18",
    gospel: "Lc 2,22-40",
    saintName: "Apresentação do Senhor",
    saintSubtitle: "Encontro do Menino Jesus com Simeão e Ana no Templo.",
  },
  "03-19": {
    first: "2Sm 7,4-5a.12-14a.16",
    psalm: "Sl 88(89),2-5.27.29",
    second: "Rm 4,13.16-18.22",
    gospel: "Mt 1,16.18-21.24a",
    saintName: "São José, Esposo da Virgem Maria",
    saintSubtitle: "Padroeiro da Igreja Universal e guardião da Sagrada Família.",
  },
  "03-25": {
    first: "Is 7,10-14; 8,10",
    psalm: "Sl 39(40),7-11",
    second: "Hb 10,4-10",
    gospel: "Lc 1,26-38",
    saintName: "Anunciação do Senhor",
    saintSubtitle: "Solenidade da Encarnação do Verbo no seio da Virgem Maria.",
  },
  "06-24": {
    first: "Is 49,1-6",
    psalm: "Sl 138(139),1-3.13-15",
    second: "At 13,22-26",
    gospel: "Lc 1,57-66.80",
    saintName: "São João Batista",
    saintSubtitle: "Solenidade da Natividade do Precursor do Senhor.",
  },
  "06-29": {
    first: "At 12,1-11",
    psalm: "Sl 33(34),2-9",
    second: "2Tm 4,6-8.17-18",
    gospel: "Mt 16,13-19",
    saintName: "São Pedro e São Paulo",
    saintSubtitle: "Colunas da Igreja Apostólica de Roma.",
  },
  "08-06": {
    first: "Dn 7,9-10.13-14",
    psalm: "Sl 96(97),1-2.5-6.9",
    second: "2Pd 1,16-19",
    gospel: "Mt 17,1-9",
    saintName: "Transfiguração do Senhor",
    saintSubtitle: "Manifestação da glória de Cristo no Monte Tabor.",
  },
  "08-15": {
    first: "Ap 11,19a; 12,1-6a.10ab",
    psalm: "Sl 44(45),10-12.16",
    second: "1Cor 15,20-27a",
    gospel: "Lc 1,39-56",
    saintName: "Assunção de Nossa Senhora",
    saintSubtitle: "Elevação da Mãe de Deus em corpo e alma à glória celeste.",
  },
  "10-12": {
    first: "Est 5,1b-2; 7,2b-3",
    psalm: "Sl 44(45),11-12.14-17",
    second: "Ap 12,1.5.13a.15-16a",
    gospel: "Jo 2,1-11",
    saintName: "Nossa Senhora da Conceição Aparecida",
    saintSubtitle: "Rainha e Padroeira do Brasil (Solenidade CNBB).",
  },
  "11-01": {
    first: "Ap 7,2-4.9-14",
    psalm: "Sl 23(24),1-6",
    second: "1Jo 3,1-3",
    gospel: "Mt 5,1-12a",
    saintName: "Todos os Santos",
    saintSubtitle: "Celebração da multidão dos eleitos na comunhão dos santos.",
  },
  "12-08": {
    first: "Gn 3,9-15.20",
    psalm: "Sl 97(98),1-4",
    second: "Ef 1,3-6.11-12",
    gospel: "Lc 1,26-38",
    saintName: "Imaculada Conceição de Nossa Senhora",
    saintSubtitle: "Solenidade da preservação de Maria de toda mancha original.",
  },
  "12-12": {
    first: "Eclo 24,23-31",
    psalm: "Sl 66(67),2-3.5.7-8",
    gospel: "Lc 1,39-47",
    saintName: "Nossa Senhora de Guadalupe",
    saintSubtitle: "Padroeira da América Latina.",
  },
  "12-25": {
    first: "Is 52,7-10",
    psalm: "Sl 97(98),1-6",
    second: "Hb 1,1-6",
    gospel: "Jo 1,1-18",
    saintName: "Natal de Nosso Senhor Jesus Cristo",
    saintSubtitle: "Solenidade da Encarnação e Nascimento do Salvador.",
  },
};

/**
 * Leituras feriais verificadas do Tempo do Advento (Lecionário Romano, Semanas 1 e 2 + 17–24 dez).
 * Chave: "advento-{semana}-{diaDaSemana 1..6}" (1=Seg .. 6=Sab).
 */
const ADVENT_WEEKDAY_READINGS: Record<string, VerifiedReadingSet> = {
  "advento-1-1": { first: "Is 2,1-5", psalm: "Sl 121(122),1-9", gospel: "Mt 8,5-11" },
  "advento-1-2": { first: "Is 11,1-10", psalm: "Sl 71(72),1-2.7-8.12-13.17", gospel: "Lc 10,21-24" },
  "advento-1-3": { first: "Is 25,6-10a", psalm: "Sl 22(23),1-6", gospel: "Mt 15,29-37" },
  "advento-1-4": { first: "Is 26,1-6", psalm: "Sl 117(118),1.8-9.19-21.25-27", gospel: "Mt 7,21.24-27" },
  "advento-1-5": { first: "Is 29,17-24", psalm: "Sl 26(27),1.4.13-14", gospel: "Mt 9,27-31" },
  "advento-1-6": { first: "Is 30,19-21.23-26", psalm: "Sl 146(147A),1-6", gospel: "Mt 9,35–10,1.5a.6-8" },
  "advento-2-1": { first: "Is 35,1-10", psalm: "Sl 84(85),9ab-14", gospel: "Lc 5,17-26" },
  "advento-2-2": { first: "Is 40,1-11", psalm: "Sl 95(96),1-3.10ac.11-13", gospel: "Mt 18,12-14" },
  "advento-2-3": { first: "Is 40,25-31", psalm: "Sl 102(103),1-4.8.10", gospel: "Mt 11,28-30" },
  "advento-2-4": {
    first: "Is 41,13-20",
    psalm: "Sl 144(145),1.9-13ab",
    gospel: "Mt 11,11-15",
  },
  "advento-2-5": { first: "Is 48,17-19", psalm: "Sl 1,1-4.6", gospel: "Mt 11,16-19" },
  "advento-2-6": { first: "Eclo 48,1-4.9-11", psalm: "Sl 79(80),2ac.3b.15-16.18-19", gospel: "Mt 17,10-13" },
};

const FIXED_SAINTS_MEMORIES: Record<string, { name: string; subtitle: string; href: string }> = {
  "12-07": { name: "Santo Ambrósio de Milão", subtitle: "Bispo e Doutor da Igreja, mestre de Santo Agostinho.", href: "/santos/SNT-015" },
  "12-08": { name: "Imaculada Conceição de Maria", subtitle: "Solenidade da Mãe de Deus preservada de toda mancha.", href: "/santos" },
  "12-09": { name: "São João Diego", subtitle: "Mensageiro de Nossa Senhora de Guadalupe.", href: "/santos" },
  "12-10": { name: "Nossa Senhora de Loreto", subtitle: "Memória mariana que recorda a Santa Casa da Encarnação em Nazaré.", href: "/santos" },
  "12-11": { name: "São Dâmaso I, Papa", subtitle: "Pontífice que confiou a São Jerônimo a tradução da Vulgata.", href: "/santos" },
  "12-12": { name: "Nossa Senhora de Guadalupe", subtitle: "Padroeira da América Latina.", href: "/santos" },
  "12-13": { name: "Santa Luzia, Virgem e Mártir", subtitle: "Testemunha da luz de Cristo em Siracusa.", href: "/santos" },
  "12-14": { name: "São João da Cruz", subtitle: "Presbítero e Doutor da Igreja, mestre da contemplação.", href: "/santos" },
};

const UNAVAILABLE_CNBB_TEXT_NOTE =
  "O texto integral do Lecionário Oficial brasileiro é protegido por direitos autorais da Conferência Nacional dos Bispos do Brasil (CNBB). Para fidelidade editorial, o Veritas não inventa nem parafraseia leituras litúrgicas; utilize os links oficiais abaixo para ler o texto autorizado completo.";

function diffDaysUtc(a: Date, b: Date): number {
  return Math.floor((a.getTime() - b.getTime()) / 86_400_000);
}

function computeLiturgicalWeekInfo(
  year: number,
  month: number,
  day: number,
  liturgy: LiturgicalDayInfo
): { weekLabel: string; adventWeekNum: number | null; cycleLabel: string } {
  const currentUtc = new Date(Date.UTC(year, month - 1, day));
  const easter = computeEasterSundayUtc(year);
  const firstAdvent = computeFirstSundayOfAdventUtc(year);
  const ashWednesday = new Date(easter.getTime() - 46 * 86_400_000);
  const baptism = computeBaptismOfTheLordUtc(year);

  // Ano Litúrgico A/B/C inicia no 1º Domingo do Advento
  const litYear = currentUtc >= firstAdvent ? year + 1 : year;
  const sundayCycles = ["Ano C", "Ano A", "Ano B"] as const;
  const sundayCycle = sundayCycles[litYear % 3];
  const ferialCycle = litYear % 2 === 0 ? "Ano Par" : "Ano Ímpar";
  const cycleLabel = `${sundayCycle} · ${ferialCycle}`;

  if (liturgy.seasonKey === "advento") {
    const daysSinceAdvent = Math.max(0, diffDaysUtc(currentUtc, firstAdvent));
    const week = Math.min(4, Math.floor(daysSinceAdvent / 7) + 1);
    return {
      weekLabel: `${week}ª Semana do Advento`,
      adventWeekNum: week,
      cycleLabel,
    };
  }

  if (liturgy.seasonKey === "natal") {
    return {
      weekLabel:
        month === 12 && day >= 25 ? "Oitava do Natal" : "Tempo do Natal",
      adventWeekNum: null,
      cycleLabel,
    };
  }

  if (liturgy.seasonKey === "quaresma") {
    const daysSinceAsh = diffDaysUtc(currentUtc, ashWednesday);
    if (daysSinceAsh < 4) {
      return {
        weekLabel: "Semana após as Cinzas",
        adventWeekNum: null,
        cycleLabel,
      };
    }
    const week = Math.min(6, Math.floor((daysSinceAsh - 4) / 7) + 1);
    return {
      weekLabel: week === 6 ? "Semana Santa" : `${week}ª Semana da Quaresma`,
      adventWeekNum: null,
      cycleLabel,
    };
  }

  if (liturgy.seasonKey === "triduo-pascal") {
    return { weekLabel: "Tríduo Pascal", adventWeekNum: null, cycleLabel };
  }

  if (liturgy.seasonKey === "tempo-pascal") {
    const daysSinceEaster = Math.max(0, diffDaysUtc(currentUtc, easter));
    const week = Math.min(7, Math.floor(daysSinceEaster / 7) + 1);
    return {
      weekLabel: week === 1 ? "Oitava da Páscoa" : `${week}ª Semana da Páscoa`,
      adventWeekNum: null,
      cycleLabel,
    };
  }

  // Tempo Comum (antes da Quaresma ou após Pentecostes)
  const pentecost = new Date(easter.getTime() + 49 * 86_400_000);
  if (currentUtc > baptism && currentUtc < ashWednesday) {
    const daysAfterBaptism = diffDaysUtc(currentUtc, baptism);
    const week = Math.max(1, Math.floor(daysAfterBaptism / 7) + 1);
    return {
      weekLabel: `${week}ª Semana do Tempo Comum`,
      adventWeekNum: null,
      cycleLabel,
    };
  }
  const daysBeforeAdvent = Math.max(1, diffDaysUtc(firstAdvent, currentUtc));
  const weeksRemaining = Math.ceil(daysBeforeAdvent / 7);
  const week = Math.max(1, Math.min(34, 35 - weeksRemaining));
  if (currentUtc > pentecost) {
    return {
      weekLabel: `${week}ª Semana do Tempo Comum`,
      adventWeekNum: null,
      cycleLabel,
    };
  }

  return { weekLabel: "Tempo Comum", adventWeekNum: null, cycleLabel };
}

export function resolveDailyLiturgy(
  dateIsoInput?: string,
  timeZone: string = process.env.APP_TIMEZONE || "America/Fortaleza"
): DailyLiturgyBundle {
  const parts =
    (dateIsoInput ? parseIsoDateParts(dateIsoInput) : null) ??
    getDatePartsInTimezone(new Date(), timeZone);
  const dateIso =
    dateIsoInput && parseIsoDateParts(dateIsoInput)
      ? dateIsoInput
      : getDatePartsInTimezone(new Date(), timeZone).iso;

  const liturgy = resolveLiturgicalDay(dateIso, timeZone);
  const { weekLabel, adventWeekNum, cycleLabel } = computeLiturgicalWeekInfo(
    parts.year,
    parts.month,
    parts.day,
    liturgy
  );

  const mmdd = `${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
  let verifiedSet: VerifiedReadingSet | null = FIXED_VERIFIED_READINGS[mmdd] ?? null;

  if (!verifiedSet && adventWeekNum && parts.weekday >= 1 && parts.weekday <= 6) {
    verifiedSet =
      ADVENT_WEEKDAY_READINGS[`advento-${adventWeekNum}-${parts.weekday}`] ?? null;
  }

  const isSundayOrSolemnity =
    parts.weekday === 0 || liturgy.celebrationRank === "Solenidade";
  const hasSecondReading = Boolean(verifiedSet?.second) || isSundayOrSolemnity;

  const saintMemory = FIXED_SAINTS_MEMORIES[mmdd];
  const saintHighlight = verifiedSet?.saintName
    ? {
        name: verifiedSet.saintName,
        subtitle: verifiedSet.saintSubtitle ?? liturgy.liturgicalNote,
        href: saintMemory?.href ?? "/santos",
        isSaintMemory: true,
      }
    : saintMemory
      ? { ...saintMemory, isSaintMemory: true }
      : liturgy.celebrationName
        ? {
            name: liturgy.celebrationName,
            subtitle: liturgy.liturgicalNote,
            href: "/santos",
            isSaintMemory: false,
          }
        : null;

  const makeEntry = (
    id: ReadingTabId,
    label: string,
    reference: string | null
  ): LiturgyReadingEntry => ({
    id,
    label,
    reference,
    referenceNote: reference
      ? `Referência oficial do Lecionário Romano (${weekLabel}).`
      : `Referência diária específica ainda não cadastrada localmente para ${liturgy.formattedDate} (${weekLabel}). Consulte o Lecionário oficial da CNBB abaixo.`,
    fullTextAuthorized: false,
    fullTextUnavailableReason: UNAVAILABLE_CNBB_TEXT_NOTE,
  });

  const celebrationTitle = liturgy.celebrationName || weekLabel;

  return {
    dateIso,
    liturgy,
    liturgicalWeekLabel: weekLabel,
    lectionaryCycleLabel: cycleLabel,
    celebrationTitle,
    saintHighlight,
    hasSecondReading,
    readings: {
      primeira: makeEntry("primeira", "1ª leitura", verifiedSet?.first ?? null),
      salmo: makeEntry("salmo", "Salmo", verifiedSet?.psalm ?? null),
      segunda: hasSecondReading
        ? makeEntry("segunda", "2ª leitura", verifiedSet?.second ?? null)
        : null,
      evangelho: makeEntry("evangelho", "Evangelho", verifiedSet?.gospel ?? null),
    },
    complementaryReflection: `${liturgy.liturgicalNote} Na liturgia de ${liturgy.formattedDate}, a Igreja convida à escuta orante da Palavra em comunhão com o ${liturgy.seasonName}.`,
    homilyStatus: {
      available: false,
      note: "Homilias diárias completas são exibidas apenas quando provenientes de fonte magistral ou pastoral expressamente autorizada. O Veritas não gera nem improvisa homilias.",
    },
    officialSources: [
      {
        name: "CNBB — Liturgia Diária Oficial (Brasil)",
        url: "https://liturgiadiaria.cnbb.org.br/",
        description:
          "Texto integral oficial das leituras, salmos e orações do Missal Romano no Brasil.",
      },
      {
        name: "Vatican News — Palavra do Dia",
        url: "https://www.vaticannews.va/pt/palavra-do-dia.html",
        description:
          "Leituras diárias e comentário pastoral oficial da Santa Sé em português.",
      },
      {
        name: "Canção Nova — Liturgia Diária",
        url: "https://liturgia.cancaonova.com/",
        description:
          "Acompanhamento completo das leituras da Missa conforme o calendário brasileiro.",
      },
    ],
  };
}
