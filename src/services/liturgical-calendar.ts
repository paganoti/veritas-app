import type {
  LiturgicalColorKey,
  LiturgicalDayInfo,
  LiturgicalSeasonKey,
} from "@/types/veritas";
import {
  formatPortugueseDate,
  getDatePartsInTimezone,
  parseIsoDateParts,
} from "@/lib/utils";

/**
 * Algoritmo anônimo gregoriano (Meeus/Jones/Butcher) para cálculo exato do Domingo de Páscoa.
 */
export function computeEasterSundayUtc(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=março, 4=abril
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function addDaysUtc(base: Date, days: number): Date {
  return new Date(base.getTime() + days * 86_400_000);
}

function sameUtcDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

/**
 * 1º Domingo do Advento: domingo mais próximo de 30 de novembro (4 domingos antes do Natal).
 */
export function computeFirstSundayOfAdventUtc(year: number): Date {
  const christmas = new Date(Date.UTC(year, 11, 25));
  const dow = christmas.getUTCDay(); // 0=Dom .. 6=Sab
  const daysBackTo4thSunday = dow === 0 ? 7 : dow;
  return addDaysUtc(christmas, -(daysBackTo4thSunday + 21));
}

/**
 * Batismo do Senhor no Brasil (CNBB — Epifania celebrada no domingo entre 2 e 8 de janeiro;
 * Batismo do Senhor no domingo seguinte, ou na segunda-feira se Epifania cair em 7 ou 8).
 */
export function computeBaptismOfTheLordUtc(year: number): Date {
  // Encontra o domingo entre 2 e 8 de janeiro (Epifania no Brasil)
  let epiphany = new Date(Date.UTC(year, 0, 2));
  while (epiphany.getUTCDay() !== 0) {
    epiphany = addDaysUtc(epiphany, 1);
  }
  if (epiphany.getUTCDate() >= 7) {
    return addDaysUtc(epiphany, 1);
  }
  return addDaysUtc(epiphany, 7);
}

interface FixedCelebration {
  month: number;
  day: number;
  name: string;
  rank: "Solenidade" | "Festa" | "Memória";
  color: LiturgicalColorKey;
}

/**
 * Solenidades, festas e memórias fixas documentadas do Calendário Romano e Próprio do Brasil (CNBB).
 */
const FIXED_CELEBRATIONS_BR: FixedCelebration[] = [
  { month: 1, day: 1, name: "Solenidade de Santa Maria, Mãe de Deus", rank: "Solenidade", color: "branco" },
  { month: 1, day: 25, name: "Conversão de São Paulo Apóstolo", rank: "Festa", color: "branco" },
  { month: 2, day: 2, name: "Apresentação do Senhor", rank: "Festa", color: "branco" },
  { month: 3, day: 19, name: "Solenidade de São José, Esposo da Virgem Maria", rank: "Solenidade", color: "branco" },
  { month: 3, day: 25, name: "Solenidade da Anunciação do Senhor", rank: "Solenidade", color: "branco" },
  { month: 5, day: 13, name: "Nossa Senhora de Fátima", rank: "Memória", color: "branco" },
  { month: 6, day: 9, name: "São José de Anchieta, Presbítero (Apóstolo do Brasil)", rank: "Festa", color: "branco" },
  { month: 6, day: 24, name: "Solenidade da Natividade de São João Batista", rank: "Solenidade", color: "branco" },
  { month: 6, day: 29, name: "Solenidade de São Pedro e São Paulo, Apóstolos", rank: "Solenidade", color: "vermelho" },
  { month: 8, day: 6, name: "Transfiguração do Senhor", rank: "Festa", color: "branco" },
  { month: 8, day: 13, name: "Santa Dulce dos Pobres (Brasil)", rank: "Memória", color: "branco" },
  { month: 8, day: 15, name: "Assunção da Bem-Aventurada Virgem Maria", rank: "Solenidade", color: "branco" },
  { month: 8, day: 28, name: "Santo Agostinho, Bispo e Doutor da Igreja", rank: "Memória", color: "branco" },
  { month: 9, day: 14, name: "Exaltação da Santa Cruz", rank: "Festa", color: "vermelho" },
  { month: 9, day: 29, name: "Santos Arcanjos Miguel, Gabriel e Rafael", rank: "Festa", color: "branco" },
  { month: 10, day: 1, name: "Santa Teresinha do Menino Jesus, Virgem e Doutora", rank: "Memória", color: "branco" },
  { month: 10, day: 4, name: "São Francisco de Assis", rank: "Memória", color: "branco" },
  { month: 10, day: 12, name: "Solenidade de Nossa Senhora da Conceição Aparecida, Padroeira do Brasil", rank: "Solenidade", color: "branco" },
  { month: 10, day: 15, name: "Santa Teresa de Jesus, Virgem e Doutora da Igreja", rank: "Memória", color: "branco" },
  { month: 10, day: 25, name: "Santo Antônio de Sant'Ana Galvão (Frei Galvão — Brasil)", rank: "Memória", color: "branco" },
  { month: 11, day: 1, name: "Solenidade de Todos os Santos", rank: "Solenidade", color: "branco" },
  { month: 11, day: 2, name: "Comemoração de Todos os Fiéis Defuntos", rank: "Festa", color: "roxo" },
  { month: 12, day: 8, name: "Solenidade da Imaculada Conceição da Bem-Aventurada Virgem Maria", rank: "Solenidade", color: "branco" },
  { month: 12, day: 12, name: "Festa de Nossa Senhora de Guadalupe, Padroeira da América Latina", rank: "Festa", color: "branco" },
  { month: 12, day: 25, name: "Solenidade do Natal do Senhor", rank: "Solenidade", color: "branco" },
  { month: 12, day: 26, name: "Santo Estêvão, Primeiro Mártir", rank: "Festa", color: "vermelho" },
];

const WEEKDAYS_PT = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const COLOR_LABELS: Record<LiturgicalColorKey, string> = {
  roxo: "Roxo",
  branco: "Branco",
  verde: "Verde",
  vermelho: "Vermelho",
  rosa: "Rosa",
};

function selectHeroArtwork(
  seasonKey: LiturgicalSeasonKey,
  colorKey: LiturgicalColorKey,
  isPentecost: boolean
): LiturgicalDayInfo["heroArtwork"] {
  if (isPentecost || colorKey === "vermelho") {
    return {
      src: "/images/hero-pentecost.jpg",
      title: "Descida do Espírito Santo no Cenáculo",
      credit: "Pintura digital barroca — Acervo Visual Veritas",
      alt: "Pintura sacra barroca representando o Cenáculo banhado por luz carmesim e dourada",
    };
  }
  if (seasonKey === "advento" || seasonKey === "quaresma") {
    return {
      src: "/images/hero-advent-lent.jpg",
      title: "Altar de Pedra, Escrituras e Luz de Vigília",
      credit: "Pintura digital renascentista — Acervo Visual Veritas",
      alt: "Pintura sacra renascentista de um altar de pedra com vela acesa, códice das Escrituras e paramento roxo",
    };
  }
  if (seasonKey === "natal" || seasonKey === "tempo-pascal" || seasonKey === "triduo-pascal") {
    return {
      src: "/images/hero-christmas-easter.jpg",
      title: "Luz Pascal na Basílica com Lírios Brancos",
      credit: "Pintura digital renascentista — Acervo Visual Veritas",
      alt: "Pintura sacra renascentista de raios dourados descendo sobre altar de mármore branco com lírios",
    };
  }
  return {
    src: "/images/hero-ordinary.jpg",
    title: "Scriptorium Monástico e Claustro sob Luz Dourada",
    credit: "Pintura digital barroca — Acervo Visual Veritas",
    alt: "Pintura sacra barroca de um scriptorium monástico iluminado por luz dourada com manuscritos e ramos de oliveira",
  };
}

export function resolveLiturgicalDay(
  input?: Date | string,
  timeZone: string = process.env.APP_TIMEZONE || "America/Fortaleza"
): LiturgicalDayInfo {
  let year: number;
  let month: number;
  let day: number;
  let weekday: number;
  let dateIso: string;

  if (typeof input === "string") {
    const parsed = parseIsoDateParts(input);
    if (parsed) {
      ({ year, month, day, weekday } = parsed);
      dateIso = input;
    } else {
      const nowParts = getDatePartsInTimezone(new Date(), timeZone);
      ({ year, month, day, weekday } = nowParts);
      dateIso = nowParts.iso;
    }
  } else {
    const parts = getDatePartsInTimezone(input ?? new Date(), timeZone);
    ({ year, month, day, weekday } = parts);
    dateIso = parts.iso;
  }

  const currentUtc = new Date(Date.UTC(year, month - 1, day));
  const easter = computeEasterSundayUtc(year);
  const ashWednesday = addDaysUtc(easter, -46);
  const laetareSunday = addDaysUtc(easter, -21);
  const palmSunday = addDaysUtc(easter, -7);
  const holyThursday = addDaysUtc(easter, -3);
  const goodFriday = addDaysUtc(easter, -2);
  const holySaturday = addDaysUtc(easter, -1);
  const ascensionBr = addDaysUtc(easter, 42); // No Brasil (CNBB), Ascensão transferida ao 7º Domingo da Páscoa
  const pentecost = addDaysUtc(easter, 49);
  const trinitySunday = addDaysUtc(easter, 56);
  const corpusChristi = addDaysUtc(easter, 60);
  const sacredHeart = addDaysUtc(easter, 68);
  const firstAdvent = computeFirstSundayOfAdventUtc(year);
  const gaudeteSunday = addDaysUtc(firstAdvent, 14);
  const christTheKing = addDaysUtc(firstAdvent, -7);
  const christmas = new Date(Date.UTC(year, 11, 25));
  const baptismOfLord = computeBaptismOfTheLordUtc(year);

  let seasonKey: LiturgicalSeasonKey = "tempo-comum";
  let seasonName = "Tempo Comum";
  let colorKey: LiturgicalColorKey = "verde";
  let celebrationName: string | null = null;
  let celebrationRank: LiturgicalDayInfo["celebrationRank"] = "Tempo Litúrgico";
  let isPentecost = false;
  let liturgicalNote =
    "Tempo de crescimento sereno no seguimento cotidiano de Cristo (IGMR, n. 346).";

  // 1. Determinação rigorosa do Tempo Litúrgico
  if (currentUtc >= christmas || currentUtc <= baptismOfLord) {
    seasonKey = "natal";
    seasonName = "Tempo do Natal";
    colorKey = "branco";
    liturgicalNote =
      "Celebramos a Encarnação do Verbo e sua manifestação ao mundo.";
    if (sameUtcDay(currentUtc, baptismOfLord)) {
      celebrationName = "Festa do Batismo do Senhor";
      celebrationRank = "Festa";
    }
  } else if (currentUtc >= firstAdvent && currentUtc < christmas) {
    seasonKey = "advento";
    seasonName = "Advento";
    colorKey = sameUtcDay(currentUtc, gaudeteSunday) ? "rosa" : "roxo";
    liturgicalNote =
      "Tempo de vigilância, esperança e preparação para a vinda do Senhor.";
    if (sameUtcDay(currentUtc, gaudeteSunday)) {
      celebrationName = "3º Domingo do Advento (Gaudete)";
    }
  } else if (currentUtc >= ashWednesday && currentUtc < holyThursday) {
    seasonKey = "quaresma";
    seasonName = "Quaresma";
    colorKey = sameUtcDay(currentUtc, palmSunday)
      ? "vermelho"
      : sameUtcDay(currentUtc, laetareSunday)
        ? "rosa"
        : "roxo";
    liturgicalNote =
      "Quarenta dias de conversão, oração, jejum e caridade em caminho para a Páscoa.";
    if (sameUtcDay(currentUtc, ashWednesday)) {
      celebrationName = "Quarta-feira de Cinzas";
    } else if (sameUtcDay(currentUtc, laetareSunday)) {
      celebrationName = "4º Domingo da Quaresma (Laetare)";
    } else if (sameUtcDay(currentUtc, palmSunday)) {
      celebrationName = "Domingo de Ramos e da Paixão do Senhor";
      celebrationRank = "Solenidade";
    }
  } else if (currentUtc >= holyThursday && currentUtc <= holySaturday) {
    seasonKey = "triduo-pascal";
    seasonName = "Tríduo Pascal";
    if (sameUtcDay(currentUtc, holyThursday)) {
      colorKey = "branco";
      celebrationName = "Quinta-feira Santa — Missa da Ceia do Senhor";
      celebrationRank = "Solenidade";
    } else if (sameUtcDay(currentUtc, goodFriday)) {
      colorKey = "vermelho";
      celebrationName = "Sexta-feira da Paixão do Senhor";
      celebrationRank = "Solenidade";
    } else {
      colorKey = "branco";
      celebrationName = "Sábado Santo — Vigília Pascal";
      celebrationRank = "Solenidade";
    }
    liturgicalNote =
      "Coração do Ano Litúrgico: Paixão, Morte e Ressurreição do Senhor.";
  } else if (currentUtc >= easter && currentUtc <= pentecost) {
    // Pentecostes é a Solenidade que conclui o Tempo Pascal (NÃO um período separado!)
    seasonKey = "tempo-pascal";
    seasonName = "Tempo Pascal";
    colorKey = "branco";
    liturgicalNote =
      "Cinquenta dias de alegria pascal celebrados como um único grande Domingo.";
    if (sameUtcDay(currentUtc, easter)) {
      celebrationName = "Domingo de Páscoa na Ressurreição do Senhor";
      celebrationRank = "Solenidade";
    } else if (sameUtcDay(currentUtc, ascensionBr)) {
      celebrationName = "Solenidade da Ascensão do Senhor (CNBB)";
      celebrationRank = "Solenidade";
    } else if (sameUtcDay(currentUtc, pentecost)) {
      isPentecost = true;
      colorKey = "vermelho";
      celebrationName = "Solenidade de Pentecostes";
      celebrationRank = "Solenidade";
      liturgicalNote =
        "Solenidade de Pentecostes: efusão do Espírito Santo que conclui os cinquenta dias do Tempo Pascal.";
    }
  }

  // 2. Solenidades móveis do Tempo Comum
  if (sameUtcDay(currentUtc, trinitySunday)) {
    celebrationName = "Solenidade da Santíssima Trindade";
    celebrationRank = "Solenidade";
    colorKey = "branco";
  } else if (sameUtcDay(currentUtc, corpusChristi)) {
    celebrationName = "Solenidade do Santíssimo Corpo e Sangue de Cristo (Corpus Christi)";
    celebrationRank = "Solenidade";
    colorKey = "branco";
  } else if (sameUtcDay(currentUtc, sacredHeart)) {
    celebrationName = "Solenidade do Sagrado Coração de Jesus";
    celebrationRank = "Solenidade";
    colorKey = "branco";
  } else if (sameUtcDay(currentUtc, christTheKing)) {
    celebrationName = "Solenidade de Nosso Senhor Jesus Cristo, Rei do Universo";
    celebrationRank = "Solenidade";
    colorKey = "branco";
  }

  // 3. Celebrações fixas (com regras de precedência: não sobrepõem Tríduo, Páscoa, Pentecostes ou Domingos fortes)
  const isStrongSunday =
    weekday === 0 &&
    (seasonKey === "advento" ||
      seasonKey === "quaresma" ||
      seasonKey === "tempo-pascal");

  const fixed = FIXED_CELEBRATIONS_BR.find(
    (c) => c.month === month && c.day === day
  );
  if (
    fixed &&
    seasonKey !== "triduo-pascal" &&
    !isPentecost &&
    !sameUtcDay(currentUtc, easter) &&
    (!isStrongSunday || fixed.rank === "Solenidade")
  ) {
    if (!celebrationName || fixed.rank === "Solenidade") {
      celebrationName = fixed.name;
      celebrationRank = fixed.rank;
      // Em Quaresma/Advento, memórias facultativas não alteram a cor roxa; solenidades e festas próprias sim
      if (fixed.rank !== "Memória" || seasonKey === "tempo-comum" || seasonKey === "natal") {
        colorKey = fixed.color;
      }
    }
  }

  return {
    dateIso,
    formattedDate: formatPortugueseDate(year, month, day),
    weekdayName: WEEKDAYS_PT[weekday] ?? "Domingo",
    seasonKey,
    seasonName,
    colorKey,
    colorName: COLOR_LABELS[colorKey],
    celebrationName,
    celebrationRank,
    isPentecost,
    heroArtwork: selectHeroArtwork(seasonKey, colorKey, isPentecost),
    liturgicalNote,
  };
}
