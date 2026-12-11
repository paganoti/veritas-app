import { z } from "zod";
import { resolveDailyLiturgy, type ReadingTabId } from "@/services/daily-liturgy";
import { getScriptureParagraphs } from "@/services/liturgy-scripture";

const passage = z.object({ referencia: z.string().trim().min(2).max(160) });
const referenceResponse = z.object({
  data: z.string(),
  leituras: z.object({
    primeiraLeitura: z.array(passage),
    salmo: z.array(passage),
    segundaLeitura: z.array(passage),
    evangelho: z.array(passage),
  }),
});

const GROUPS = [
  ["primeira", "Primeira leitura", "primeiraLeitura"],
  ["salmo", "Salmo responsorial", "salmo"],
  ["segunda", "Segunda leitura", "segundaLeitura"],
  ["evangelho", "Evangelho", "evangelho"],
] as const;

interface Reading {
  reference: string;
  paragraphs: string[] | null;
  wholePsalm: boolean;
}

export interface ReadingSection {
  id: ReadingTabId;
  label: string;
  passages: Reading[];
}

const REFLECTIONS: Readonly<Record<string, string>> = {
  "Mt 11,16-19":
    "João Batista chamou à conversão com uma vida austera. Jesus sentou-se à mesa com quem precisava de misericórdia. A mesma geração encontrou um pretexto para rejeitar os dois. Neste Advento, vale perguntar qual convite de Deus temos adiado por esperar que ele venha do nosso jeito. Hoje, acolha esse convite com um gesto concreto de escuta ou de reconciliação.",
  "Mt 11,11-15":
    "Isaías apresenta Deus tomando pela mão um povo que tem medo. No Evangelho, João Batista prepara para esse encontro: quem tem ouvidos, escute. Neste Advento, faça silêncio por alguns minutos e confie a Deus um medo pelo nome. Depois, pense em alguém a quem você pode oferecer a mesma firmeza e companhia que espera receber.",
  "Lc 1,26-38":
    "Maria acolhe a saudação do anjo, pergunta como a promessa se cumprirá e entrega a Deus o seu consentimento. Essa confiança tem lugar também nas nossas decisões pequenas. Que resposta concreta podemos dar hoje a um convite de Deus que ainda estamos aprendendo a compreender?",
  "Lc 1,39-47":
    "Maria parte depressa para a casa de Isabel. Sua visita leva a presença de Jesus e abre espaço para o louvor. Neste Advento, pense em alguém a quem você pode levar companhia e alegria. Uma visita, uma ligação ou uma ajuda concreta pode ser seu modo de rezar com Maria hoje.",
  "Jo 1,6-8.19-28":
    "João Batista sabe quem é: uma voz que prepara o caminho e aponta para Cristo. Sua alegria está em dar testemunho de uma luz que recebeu. Neste domingo do Advento, reserve um momento para agradecer por quem ajudou você a reconhecer essa luz. Hoje, você também pode apontar para ela com uma palavra de esperança.",
};

const HTML_ENTITIES = new Map([
  ["amp", "&"], ["quot", '"'], ["apos", "'"], ["nbsp", " "],
  ["ldquo", "“"], ["rdquo", "”"], ["lsquo", "‘"], ["rsquo", "’"],
  ["hellip", "…"], ["ndash", "–"], ["mdash", "—"], ["laquo", "«"], ["raquo", "»"],
  ...Object.entries({ Aacute: "Á", aacute: "á", Agrave: "À", agrave: "à", Acirc: "Â", acirc: "â",
    Atilde: "Ã", atilde: "ã", Ccedil: "Ç", ccedil: "ç", Eacute: "É", eacute: "é", Ecirc: "Ê",
    ecirc: "ê", Iacute: "Í", iacute: "í", Oacute: "Ó", oacute: "ó", Ocirc: "Ô", ocirc: "ô",
    Otilde: "Õ", otilde: "õ", Uacute: "Ú", uacute: "ú", Uuml: "Ü", uuml: "ü" }),
]);

function plainText(html: string) {
  return html.replace(/<br\s*\/?\s*>/gi, " ").replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, key: string) => {
      if (!key.startsWith("#")) return HTML_ENTITIES.get(key) ?? entity;
      const isHex = key[1]?.toLowerCase() === "x";
      const code = Number.parseInt(key.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    })
    .replace(/\s+/g, " ").trim();
}

function normalizeVerses(reference: string) {
  return reference.replace(/\s/g, "").replace(/[–—]/g, "-");
}

export function parseVaticanExcerpt(html: string, reference: string) {
  const evidence = /<section\b[^>]*>\s*<div[^>]*>\s*<h2[^>]*>As palavras dos Papas<\/h2>[\s\S]*?<\/section>/i.exec(html);
  if (!evidence) return null;

  const gospel = /<h2[^>]*>Evangelho do Dia<\/h2>([\s\S]*?)<\/section>/i.exec(html);
  const verses = reference.match(/\d.*$/)?.[0];
  if (!gospel || !verses) return null;
  const gospelText = plainText(gospel[1]);
  const gospelNames: Readonly<Record<string, string>> = { Mt: "Mateus", Mc: "Marcos", Lc: "Lucas", Jo: "João" };
  const book = gospelNames[reference.split(/\s/)[0]];
  const sameVerses = Array.from(gospel[1].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
    .some((match) => normalizeVerses(plainText(match[1])) === normalizeVerses(verses));
  if (!book || !gospelText.includes(book) || !sameVerses) return null;

  const paragraphs = Array.from(evidence[0].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi), (match) => plainText(match[1])).filter(Boolean);
  const byline = paragraphs.at(-1)?.match(/\(?(Papa (?:Francisco|(?:Leão|Bento|João Paulo) [IVX]+))\b[^()]*\)?$/u);
  if (!byline || !paragraphs[0]) return null;
  const opening = paragraphs.length === 1 ? paragraphs[0].slice(0, byline.index).trim() : paragraphs[0];
  if (!opening) return null;
  const firstSentence = opening.match(/^.{20,}?[.!?](?=\s|$)/)?.[0];
  const words = (firstSentence ?? opening).split(" ");
  const excerpt = words.slice(0, 20).join(" ") + (words.length > 20 || !firstSentence ? "…" : "");
  return { excerpt, attribution: byline[1] };
}

async function fetchReferences(dateIso: string) {
  const [year, month, day] = dateIso.split("-");
  const params = new URLSearchParams({ dia: day, mes: month, ano: year });
  try {
    const response = await fetch(`https://liturgia.up.railway.app/v2/?${params}`, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(4_000),
    });
    if (!response.ok) return null;
    const result = referenceResponse.safeParse(await response.json());
    if (!result.success || result.data.data !== `${day}/${month}/${year}`) return null;
    return result.data.leituras;
  } catch {
    return null;
  }
}

async function fetchCommentary(url: string, gospelReference: string | undefined) {
  if (!gospelReference) return null;
  try {
    const response = await fetch(url, {
      next: { revalidate: 21_600 },
      signal: AbortSignal.timeout(3_000),
    });
    return response.ok ? parseVaticanExcerpt(await response.text(), gospelReference) : null;
  } catch {
    return null;
  }
}

function selectPsalmReference(reference: string, fallback: string | null | undefined) {
  const chapterOnly = /^(Sl\s*\d+|Sl\s+[\p{L}]+\s*\d+)(?:\s*\(\d+[AB]?\))?$/iu.exec(reference);
  if (!chapterOnly || !fallback) return reference;
  const chapter = chapterOnly[1].replace(/^Sl\s+(?=\p{L})/u, "").replace(/\s/g, "");
  return fallback.split(/[(,]/)[0].replace(/\s/g, "") === chapter ? fallback : reference;
}

export async function loadLiturgyReader(dateIso: string, timeZone: string) {
  const bundle = resolveDailyLiturgy(dateIso, timeZone);
  const references = await fetchReferences(bundle.dateIso);
  const sections = await Promise.all(GROUPS.map(async ([id, label, providerKey]) => {
    const fallback = bundle.readings[id]?.reference;
    const source = references?.[providerKey].map(({ referencia }) => referencia);
    const values = source?.length ? source : fallback ? [fallback] : [];
    const passages = await Promise.all([...new Set(values)].map(async (value) => {
      const reference = id === "salmo" ? selectPsalmReference(value, fallback) : value;
      return {
        reference,
        paragraphs: await getScriptureParagraphs(reference).catch(() => null),
        wholePsalm: id === "salmo" && /^Sl\s*\d+[AB]?(?:\s*\(\d+[AB]?\))?$/i.test(reference),
      };
    }));
    return { id, label, passages };
  }));
  const readings = sections.filter((section) => section.passages.length || (
    section.id === "segunda" ? !references && bundle.hasSecondReading : !references
  ));
  const vaticanUrl = `https://www.vaticannews.va/pt/palavra-do-dia/${bundle.dateIso.replaceAll("-", "/")}.html`;
  const gospelReference = sections.find(({ id }) => id === "evangelho")?.passages[0]?.reference;
  const reflection = gospelReference && REFLECTIONS[gospelReference.replace(/([,.;-])\s+/g, "$1")];
  const commentary = reflection ? null : await fetchCommentary(vaticanUrl, gospelReference);

  return { bundle, readings, reflection, commentary, vaticanUrl };
}
