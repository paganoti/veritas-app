import { EXAMINATION_QUESTION_BANK } from "@/features/examination/examination-data";
import { normalizeText } from "@/lib/utils";
import {
  getAdditionalResearchCitations,
  getAllCuriosities,
  getAllDailyPrayers,
  getAllLibraryDocuments,
  getAllPrayersCatalog,
  getAllSaints,
  getAllSourceReferences,
  getAllStudies,
  getAllSubjectDetails,
  getApologeticsQA,
  getCatechismChapters,
  getCatechismComparisons,
  getCatechismPlans,
  getCatechisms,
  getDevotions,
  getExaminationFoundations,
  getExternalSources,
  getNovenas,
  getRosarySets,
  getStudyPaths,
} from "@/repositories/research-repository";
import { resolveDailyLiturgy } from "@/services/daily-liturgy";
import type { LibraryDocument } from "@/types/veritas";

export interface ReferenceEntry {
  id: string;
  title: string;
  author?: string;
  docId?: string;
  detail?: string;
  context?: string;
  locator?: string;
  page?: number;
  url?: string;
  additionalUrls?: string[];
}

interface Citation {
  id: string;
  docId: string;
  title?: string;
  context?: string;
  pages?: number[];
  locator?: string;
  url?: string;
}

function documentDetails(doc: LibraryDocument) {
  return [doc.edition, doc.publisher, doc.year]
    .filter((value) => value && value !== "Desconhecido")
    .join(" · ");
}

function pageLabel(pages: number[] = []) {
  const numbers = [...new Set(pages.filter((page) => Number.isInteger(page) && page > 0))];
  if (numbers.length === 0) return undefined;
  return numbers.length === 1
    ? `Página digital ${numbers[0]}`
    : `Páginas digitais ${numbers.join(", ")}`;
}

function buildReferenceIndex() {
  const library = getAllLibraryDocuments();
  const docsById = new Map(library.map((doc) => [doc.doc_id, doc]));
  const documents: ReferenceEntry[] = library.map((doc) => ({
    id: doc.doc_id,
    docId: doc.doc_id,
    title: doc.subtitle ? `${doc.title} — ${doc.subtitle}` : doc.title,
    author: doc.author,
    detail: documentDetails(doc),
    context: doc.primary_category,
  }));
  documents.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));

  const entityNames = new Map<string, string>([
    ...getAllCuriosities().map((item) => [item.curiosity_id, item.title] as const),
    ...getAllStudies().map((item) => [item.study_id, item.title] as const),
    ...getAllDailyPrayers().map((item) => [item.daily_prayer_id, item.title] as const),
    ...getApologeticsQA().map((item) => [item.qa_id, item.question] as const),
  ]);
  const citations: ReferenceEntry[] = getAllSourceReferences().map((ref) => ({
    id: ref.ref_id,
    title: ref.title || docsById.get(ref.doc_id)?.title || ref.doc_id,
    author: ref.author,
    detail: ref.edition === "Desconhecido" ? undefined : ref.edition,
    docId: ref.doc_id,
    context: [entityNames.get(ref.linked_entity_id), ref.section].filter(Boolean).join(" · "),
    locator: [
      pageLabel(ref.digital_page ? [ref.digital_page] : []),
      ref.printed_page ? `Página impressa ${ref.printed_page}` : undefined,
    ].filter(Boolean).join(" · "),
    page: ref.digital_page ?? undefined,
    url: ref.url ?? undefined,
  }));

  const relatedCitations: Citation[] = [
    ...getAdditionalResearchCitations(),
    ...getAllStudies().flatMap((study) =>
      study.complementary_reading_doc_ids.map((docId) => ({
        id: `${study.study_id}:${docId}`,
        docId,
        context: `${study.title} · Leitura complementar`,
      }))
    ),
    ...getApologeticsQA().flatMap((item) =>
      item.complementary_doc_ids.map((docId) => ({
        id: `${item.qa_id}:${docId}`,
        docId,
        context: `${item.question} · Leitura complementar`,
      }))
    ),
    ...getAllSubjectDetails().flatMap((subject) =>
      subject.sources.map((source) => ({
        id: `${subject.subject_id}:${source.doc_id}`,
        docId: source.doc_id,
        context: subject.name,
        pages: source.verified_digital_pages,
      }))
    ),
    ...getAllSaints().flatMap((saint) =>
      saint.related_docs.map((docId) => ({
        id: `${saint.saint_id}:${docId}`,
        docId,
        context: saint.primary_name,
      }))
    ),
    ...getCatechisms().flatMap((catechism) =>
      getCatechismChapters(catechism.catechism_id).map((chapter) => ({
        id: chapter.chapter_id,
        docId: chapter.doc_id,
        context: chapter.title,
        pages: [chapter.digital_page],
        locator: chapter.printed_page ? `Página impressa ${chapter.printed_page}` : undefined,
      }))
    ),
    ...getCatechismComparisons().flatMap((comparison) =>
      comparison.entries.map((entry) => ({
        id: `${comparison.comparison_id}:${entry.catechism_id}`,
        docId: entry.doc_id,
        context: comparison.topic,
        pages: [entry.digital_page, ...(entry.additional_verified_pages ?? [])],
      }))
    ),
    ...getCatechismPlans().flatMap((plan) =>
      plan.days.map((day) => ({
        id: `${plan.plan_id}:${day.day}`,
        docId: day.doc_id,
        context: `${plan.title} · Dia ${day.day} · ${day.theme}`,
        pages: [day.digital_page_start],
        locator: day.digital_page_end > day.digital_page_start
          ? `até ${day.digital_page_end}`
          : undefined,
      }))
    ),
    ...getAllPrayersCatalog().map((prayer) => ({
      id: prayer.prayer_id,
      docId: prayer.source_doc_id,
      context: prayer.title,
      pages: [prayer.digital_page],
    })),
    ...getDevotions().flatMap((devotion) =>
      devotion.related_docs.map((docId) => ({
        id: `${devotion.devotion_id}:${docId}`,
        docId,
        context: devotion.name,
      }))
    ),
    ...getNovenas().map((novena) => ({
      id: novena.novena_id,
      docId: novena.source_doc_id,
      context: novena.title,
      pages: novena.days.map((day) => day.digital_page),
    })),
    ...getRosarySets().flatMap((set) => set.mysteries.flatMap((mystery) => {
      const id = `${set.set_id}:${mystery.position}`;
      const context = `Santo Rosário · ${mystery.name}`;
      return [
        {
          id,
          docId: mystery.bible_doc_id,
          context,
          pages: [mystery.bible_digital_page],
          locator: mystery.biblical_reference,
        },
        ...mystery.related_docs.map((docId) => ({ id: `${id}:${docId}`, docId, context })),
      ];
    })),
    ...getExaminationFoundations().flatMap((foundation) =>
      foundation.sources.map((source) => ({
        id: `${foundation.foundation_id}:${source.doc_id}:${source.digital_page}`,
        docId: source.doc_id,
        context: foundation.topic,
        pages: [source.digital_page],
      }))
    ),
    ...EXAMINATION_QUESTION_BANK.map((question) => ({
      id: question.id,
      docId: question.sourceDocId,
      context: `Exame de Consciência · ${question.title}`,
      locator: [question.sourcePages, question.scriptureRef, question.catechismRef]
        .filter(Boolean).join(" · "),
    })),
    ...getStudyPaths().flatMap((path) =>
      path.modules.flatMap((module) =>
        module.docs.map((docId) => ({
          id: `${path.path_id}:${module.module}:${docId}`,
          docId,
          context: `${path.title} · Módulo ${module.module}`,
        }))
      )
    ),
  ];

  for (const citation of new Map(relatedCitations.map((entry) => [entry.id, entry])).values()) {
    const doc = docsById.get(citation.docId);
    citations.push({
      id: citation.id,
      docId: doc?.doc_id,
      title: citation.title ?? doc?.title ?? citation.docId,
      author: doc?.author,
      detail: doc && documentDetails(doc),
      context: citation.context,
      locator: [pageLabel(citation.pages), citation.locator].filter(Boolean).join(" · "),
      page: citation.pages?.[0],
      url: citation.url,
    });
  }

  const external: ReferenceEntry[] = getExternalSources().map((source) => ({
    id: source.external_source_id,
    title: source.name,
    context: source.role_in_veritas,
    url: source.url,
    additionalUrls: source.specific_verified_urls,
  }));
  const knownUrls = new Set(external.flatMap((entry) => [entry.url, ...(entry.additionalUrls ?? [])]));
  for (const source of resolveDailyLiturgy().officialSources) {
    if (!knownUrls.has(source.url)) {
      external.push({ id: source.url, title: source.name, context: source.description, url: source.url });
      knownUrls.add(source.url);
    }
  }

  return { citacoes: citations, documentos: documents, fontes: external };
}

let index: ReturnType<typeof buildReferenceIndex> | undefined;

export function getReferenceIndex() {
  return (index ??= buildReferenceIndex());
}

export function filterReferences(entries: ReferenceEntry[], query: string) {
  const terms = normalizeText(query).split(" ").filter(Boolean);
  if (terms.length === 0) return entries;

  return entries.filter((entry) => {
    const text = normalizeText([
      entry.id, entry.title, entry.author, entry.docId, entry.detail,
      entry.context, entry.locator, entry.url, ...(entry.additionalUrls ?? []),
    ].filter(Boolean).join(" "));
    return terms.every((term) => text.includes(term));
  });
}
