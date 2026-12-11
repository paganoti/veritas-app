import { readFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";

const BOOKS: Record<string, string> = {
  Gn: "GEN", Ex: "EXO", Lv: "LEV", Nm: "NUM", Dt: "DEU", Js: "JOS", Jz: "JDG",
  Rt: "RUT", "1Sm": "1SA", "2Sm": "2SA", "1Rs": "1KI", "2Rs": "2KI", "1Cr": "1CH",
  "2Cr": "2CH", Esd: "EZR", Ne: "NEH", Tb: "TOB", Jt: "JDT", Est: "EST",
  "1Mc": "1MA", "2Mc": "2MA", Jó: "JOB", Jo: "JOH", Sl: "PSA",
  Pv: "PRO", Pr: "PRO", Ecl: "ECC", Ct: "SOL", Sb: "WIS", Eclo: "SIR", Sir: "SIR",
  Is: "ISA", Jr: "JER", Lm: "LAM", Br: "BAR", Ez: "EZE", Dn: "DAN", Os: "HOS",
  Jl: "JOE", Am: "AMO", Ab: "OBA", Ob: "OBA", Jn: "JON", Mq: "MIC", Na: "NAH",
  Hab: "HAB", Hc: "HAB", Sf: "ZEP", Ag: "HAG", Zc: "ZEC", Ml: "MAL",
  Mt: "MAT", Mc: "MAR", Lc: "LUK", At: "ACT", Rm: "ROM", "1Cor": "1CO",
  "2Cor": "2CO", Gl: "GAL", Ef: "EPH", Fl: "PHI", Cl: "COL", "1Ts": "1TH",
  "2Ts": "2TH", "1Tm": "1TI", "2Tm": "2TI", Tt: "TIT", Fm: "PHM", Hb: "HEB",
  Tg: "JAM", "1Pd": "1PE", "2Pd": "2PE", "1Jo": "1JO", "2Jo": "2JO",
  "3Jo": "3JO", Jd: "JUD", Ap: "REV",
};

type Verse = { number: number; text: string };
type ChapterIndex = Map<string, Map<number, Verse[]>>;
let bible: Promise<ChapterIndex> | undefined;

function readBible(): Promise<ChapterIndex> {
  bible ??= readFile(path.join(process.cwd(), "src/data/liturgy/biblia-portuguesa-mundial.vpl.gz"))
    .then((file) => {
      const index: ChapterIndex = new Map();
      for (const line of gunzipSync(file).toString("utf8").split(/\r?\n/)) {
        const match = /^([A-Z0-9]{3}) (\d+):(\d+) (.+)$/.exec(line.trim());
        if (!match) continue;
        const [, book, chapter, verse, text] = match;
        const chapters = index.get(book) ?? new Map<number, Verse[]>();
        const verses = chapters.get(Number(chapter)) ?? [];
        verses.push({ number: Number(verse), text });
        chapters.set(Number(chapter), verses);
        index.set(book, chapters);
      }
      return index;
    })
    .catch((error) => {
      bible = undefined;
      throw error;
    });
  return bible;
}

// The lectionary usually uses the Greek/Latin numbering. The BPM uses Hebrew numbering.
function translatePsalmNumber(number: number): number {
  if (number >= 10 && number <= 112) return number + 1;
  if (number === 114 || number === 115) return 116;
  if (number >= 116 && number <= 145) return number + 1;
  if (number === 146 || number === 147) return 147;
  return number;
}

export async function getScriptureParagraphs(reference: string): Promise<string[] | null> {
  const match = /^((?:[1-3]\s*)?[\p{L}]+)\s*(\d+)([AB])?(?:\s*\((\d+)[AB]?\))?(.*)$/u.exec(reference.normalize("NFC").trim());
  if (!match) return null;
  const [, abbreviation, chapter, part, alternateNumber, tail] = match;
  const book = BOOKS[abbreviation.replace(/\s/g, "")];
  if (!book) return null;

  const index = await readBible();
  const isPsalm = book === "PSA";
  const chapterNumber = Number(chapter);
  const splitPsalm = isPsalm && (chapterNumber === 9 || chapterNumber === 113);
  if (splitPsalm && !part && !alternateNumber) return null;
  const firstChapter = isPsalm
    ? Number(alternateNumber ?? (splitPsalm
      ? (chapterNumber === 9 ? 9 : 114) + (part === "B" ? 1 : 0)
      : translatePsalmNumber(chapterNumber)))
    : chapterNumber;
  // Some large Greek/Latin psalms divide or combine Hebrew psalms. Use the
  // aligned portion of the chapter, with lectionary numbering for its verses.
  const psalmOffset = isPsalm
    ? chapterNumber === 50 ? -2 : chapterNumber === 115 ? 9 : chapterNumber === 147 ? 11 : 0
    : 0;
  const psalmEnd = isPsalm && chapterNumber === 114 ? 9 : isPsalm && chapterNumber === 146 ? 11 : null;

  const chapters = index.get(book);
  const chapterVerses = chapters?.get(firstChapter);
  if (!chapters || !chapterVerses) return null;
  const ranges = tail.replace(/[:\s]*\((?:R\.?|refrão|forma (?:breve|longa))[^)]*\)/giu, "").trim();
  if (!ranges && isPsalm) {
    return chapterVerses
      .filter((verse) => verse.number > psalmOffset && (psalmEnd === null || verse.number <= psalmEnd))
      .map(({ text }) => text);
  }

  const segments = ranges.replace(/[–—]/g, "-").replace(/^,\s*/, "").split(/\s*[.;+]\s*|\s+e\s+/);
  const paragraphs: string[] = [];
  const addedVerses = new Set<string>();
  let activeChapter = firstChapter;
  for (const segment of segments) {
    const range = /^(?:(\d+),\s*)?(\d+)[a-d]{0,2}(?:\s*-\s*(?:(\d+),\s*)?(\d+)[a-d]{0,2})?$/.exec(segment.trim());
    if (!range) return null;
    if (range[1]) activeChapter = Number(range[1]);
    const endChapter = Number(range[3] ?? activeChapter);
    const start = Number(range[2]) + psalmOffset;
    const end = Number(range[4] ?? range[2]) + psalmOffset;
    if (endChapter < activeChapter || endChapter - activeChapter > 3) return null;

    const passage: string[] = [];
    for (let number = activeChapter; number <= endChapter; number++) {
      const verses = chapters.get(number);
      if (!verses) return null;
      const from = number === activeChapter ? start : 1;
      const to = number === endChapter ? end : verses.at(-1)?.number ?? 0;
      if (from < 1 || to < from || to > (verses.at(-1)?.number ?? 0)) return null;
      for (const verse of verses) {
        const key = `${number}:${verse.number}`;
        if (verse.number < from || verse.number > to || addedVerses.has(key)) continue;
        addedVerses.add(key);
        passage.push(verse.text);
      }
    }
    if (passage.length) paragraphs.push(passage.join(" "));
    activeChapter = endChapter;
  }
  return paragraphs.length ? paragraphs : null;
}
