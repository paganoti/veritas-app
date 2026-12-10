import fs from "fs";
import path from "path";
import type {
  ApologeticsQAItem,
  CatechismCatalogItem,
  CatechismChapter,
  CatechismComparison,
  CatechismReadingPlan,
  CuriosityItem,
  DailyPrayerItem,
  DevotionItem,
  ExaminationFoundation,
  ExternalSourceItem,
  KnowledgeBranch,
  KnowledgeSubjectDetail,
  LibraryDocument,
  NovenaItem,
  PrayerCatalogItem,
  RosarySet,
  SaintItem,
  SearchResultItem,
  SourceReferenceItem,
  StudyItem,
  StudyPathItem,
} from "@/types/veritas";
import { normalizeText } from "@/lib/utils";

/**
 * Repositório server-side que lê os conjuntos validados de `veritas-research/`
 * com cache em memória no processo Node.js.
 *
 * Regras de segurança:
 *  - Nunca inclui caminhos absolutos locais nos objetos serializados para o cliente.
 *  - Nunca retorna arquivos PDF ou `cache/` ao bundle.
 *  - Mantém itens Tier D claramente marcados e fora da formação diária normativa.
 */

interface AnnualPlanFile {
  generated_at: string;
  target_days: number;
  status: string;
  verified_inventory: Record<string, unknown>;
  verified_triad_schedule: Array<{
    day: number;
    curiosity_id: string;
    study_id: string;
    daily_prayer_id: string;
  }>;
}

interface InternalDocumentRecord extends LibraryDocument {
  /** Mantido apenas em memória no servidor para resolução segura no modo pessoal local */
  _internalRelativePath?: string;
}

interface CachedResearchStore {
  curiosities: CuriosityItem[];
  studies: StudyItem[];
  dailyPrayers: DailyPrayerItem[];
  annualPlan: AnnualPlanFile;
  prayersCatalog: PrayerCatalogItem[];
  devotions: DevotionItem[];
  novenas: NovenaItem[];
  rosarySets: RosarySet[];
  branches: KnowledgeBranch[];
  subjectDetails: Map<string, KnowledgeSubjectDetail>;
  catechisms: CatechismCatalogItem[];
  catechismChapters: CatechismChapter[];
  catechismComparisons: CatechismComparison[];
  catechismPlans: CatechismReadingPlan[];
  saints: SaintItem[];
  libraryDocs: InternalDocumentRecord[];
  apologeticsQA: ApologeticsQAItem[];
  studyPaths: StudyPathItem[];
  examinationFoundations: ExaminationFoundation[];
  references: SourceReferenceItem[];
  externalSources: ExternalSourceItem[];
}

let storeCache: CachedResearchStore | null = null;

export function resolveResearchRoot(): string {
  const localLibrary = process.env.VERITAS_LOCAL_LIBRARY_ENABLED === "true";
  const candidates = localLibrary
    ? [
        process.env.VERITAS_RESEARCH_DIR,
        path.resolve(process.cwd(), "..", "veritas-research"),
        path.resolve(process.cwd(), "veritas-research"),
      ]
    : [
        process.env.VERITAS_RESEARCH_DIR,
        path.resolve(process.cwd(), "veritas-research"),
        path.resolve(process.cwd(), "..", "veritas-research"),
      ];

  for (const dir of candidates.filter(Boolean) as string[]) {
    if (fs.existsSync(path.join(dir, "knowledge", "taxonomy.json"))) {
      return dir;
    }
  }
  throw new Error(
    "Diretório veritas-research/ não encontrado. Defina VERITAS_RESEARCH_DIR ou execute a partir de veritas-app/."
  );
}

export function resolveArchiveRoot(): string {
  return path.resolve(resolveResearchRoot(), "..");
}

function readJsonFile<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

function readJsonlFile<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8");
  const rows: T[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    rows.push(JSON.parse(trimmed) as T);
  }
  return rows;
}

function sanitizeCuriosity(raw: Record<string, unknown>): CuriosityItem {
  return {
    curiosity_id: String(raw.curiosity_id),
    title: String(raw.title),
    original_summary: String(raw.original_summary ?? ""),
    contextualization: String(raw.contextualization ?? ""),
    category: String(raw.category ?? "História da Igreja"),
    historical_period: String(raw.historical_period ?? ""),
    source_doc_id: String(raw.source_doc_id),
    source_title: String(raw.source_title ?? ""),
    digital_pages: Array.isArray(raw.digital_pages)
      ? raw.digital_pages.map(Number)
      : [1],
    printed_pages: Array.isArray(raw.printed_pages)
      ? raw.printed_pages.map(String)
      : [],
    reliability_level: String(raw.reliability_level ?? ""),
    related_subjects: Array.isArray(raw.related_subjects)
      ? raw.related_subjects.map(String)
      : [],
    deepening_suggestion: String(raw.deepening_suggestion ?? ""),
    sacred_art_suggestion: String(raw.sacred_art_suggestion ?? ""),
    content_kind: String(raw.content_kind ?? "resumo_produzido_na_pesquisa"),
    verification_status: String(raw.verification_status ?? "verificado"),
  };
}

function sanitizeDocument(raw: Record<string, unknown>): InternalDocumentRecord {
  return {
    library_item_id: String(raw.library_item_id ?? raw.doc_id),
    doc_id: String(raw.doc_id),
    title: String(raw.title ?? "Sem título"),
    subtitle: raw.subtitle ? String(raw.subtitle) : null,
    author: String(raw.author ?? "Desconhecido"),
    publisher: String(raw.publisher ?? "Desconhecido"),
    edition: String(raw.edition ?? "Desconhecido"),
    language: String(raw.language ?? "pt"),
    year: String(raw.year ?? "Desconhecido"),
    page_count: typeof raw.page_count === "number" ? raw.page_count : null,
    original_summary: raw.original_summary ? String(raw.original_summary) : null,
    primary_category: String(raw.primary_category ?? "Geral"),
    secondary_categories: Array.isArray(raw.secondary_categories)
      ? raw.secondary_categories.map(String)
      : [],
    authority_tier: (raw.authority_tier as LibraryDocument["authority_tier"]) ?? "C",
    keywords: Array.isArray(raw.keywords) ? raw.keywords.map(String) : [],
    related_docs: Array.isArray(raw.related_docs)
      ? raw.related_docs.map(String)
      : [],
    exact_duplicate_of: raw.exact_duplicate_of
      ? String(raw.exact_duplicate_of)
      : null,
    related_saints: Array.isArray(raw.related_saints)
      ? raw.related_saints.map(String)
      : [],
    related_subjects: Array.isArray(raw.related_subjects)
      ? raw.related_subjects.map(String)
      : [],
    extracted_text_quality: String(raw.extracted_text_quality ?? "alta"),
    processing_status: String(raw.processing_status ?? "extracted"),
    copyright_status: String(
      raw.copyright_status ?? "direitos_nao_verificados_restrito_local"
    ),
    can_read_locally: Boolean(raw.can_read_locally ?? true),
    can_publish_full_text: false, // Trava conservadora
    _internalRelativePath: raw.relative_path ? String(raw.relative_path) : undefined,
  };
}

function stripInternalFields(doc: InternalDocumentRecord): LibraryDocument {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _internalRelativePath, ...publicDoc } = doc;
  return publicDoc;
}

function loadStore(): CachedResearchStore {
  if (storeCache) return storeCache;
  const root = resolveResearchRoot();

  const rawCuriosities = readJsonlFile<Record<string, unknown>>(
    path.join(root, "daily-formation", "curiosities.jsonl")
  );
  const curiosities = rawCuriosities.map(sanitizeCuriosity);

  const studies = readJsonlFile<StudyItem>(
    path.join(root, "daily-formation", "studies.jsonl")
  );
  const dailyPrayers = readJsonlFile<DailyPrayerItem>(
    path.join(root, "daily-formation", "prayers.jsonl")
  );
  const annualPlan = readJsonFile<AnnualPlanFile>(
    path.join(root, "daily-formation", "annual-plan.json")
  );

  const prayersCatalog = readJsonlFile<PrayerCatalogItem>(
    path.join(root, "prayers", "catalog.jsonl")
  );
  const devotions = readJsonlFile<DevotionItem>(
    path.join(root, "prayers", "devotions.jsonl")
  );
  const novenas = readJsonlFile<NovenaItem>(
    path.join(root, "prayers", "novenas.jsonl")
  );
  const rosaryJson = readJsonFile<{ sets: RosarySet[] }>(
    path.join(root, "prayers", "rosary-mysteries.json")
  );

  const taxonomy = readJsonFile<{ branches: KnowledgeBranch[] }>(
    path.join(root, "knowledge", "taxonomy.json")
  );
  const subjectDetails = new Map<string, KnowledgeSubjectDetail>();
  for (const fname of [
    "doctrine.jsonl",
    "church-history.jsonl",
    "spirituality.jsonl",
    "apologetics.jsonl",
  ]) {
    const rows = readJsonlFile<KnowledgeSubjectDetail>(
      path.join(root, "knowledge", fname)
    );
    for (const row of rows) {
      subjectDetails.set(row.subject_id, row);
    }
  }

  const catJson = readJsonFile<{
    catechisms_and_compendia: Array<Record<string, unknown>>;
  }>(path.join(root, "catechisms", "catalog.json"));
  const catechisms: CatechismCatalogItem[] = catJson.catechisms_and_compendia.map(
    (c) => ({
      catechism_id: String(c.catechism_id),
      doc_id: String(c.doc_id),
      title: String(c.title),
      author: String(c.author ?? "Desconhecido"),
      publisher: String(c.publisher ?? "Desconhecido"),
      publication_date: String(c.publication_date ?? "Desconhecido"),
      page_count: Number(c.page_count ?? 0),
      language: String(c.language ?? "pt"),
      authority_tier: (c.authority_tier as CatechismCatalogItem["authority_tier"]) ?? "A",
      nature_and_purpose: String(c.nature_and_purpose ?? ""),
      extraction_status: String(c.extraction_status ?? "extracted"),
      extracted_text_quality: String(c.extracted_text_quality ?? "alta"),
      copyright_status: String(c.copyright_status ?? ""),
      can_publish_full_text: false,
    })
  );

  const catechismChapters = readJsonlFile<CatechismChapter>(
    path.join(root, "catechisms", "chapters.jsonl")
  );
  const catechismComparisons = readJsonlFile<CatechismComparison>(
    path.join(root, "catechisms", "comparisons.jsonl")
  );

  const plansDir = path.join(root, "catechisms", "annual-plans");
  const catechismPlans: CatechismReadingPlan[] = [];
  if (fs.existsSync(plansDir)) {
    for (const file of fs.readdirSync(plansDir).sort()) {
      if (!file.endsWith(".json")) continue;
      const raw = readJsonFile<Record<string, unknown>>(path.join(plansDir, file));
      catechismPlans.push({
        plan_id: String(raw.plan_id),
        title: String(raw.title),
        catechism_id: String(raw.catechism_id),
        source_doc_id: String(raw.source_doc_id),
        total_days: Number(raw.total_days ?? 0),
        total_source_pages: Number(raw.total_source_pages ?? 0),
        note: String(raw.note ?? ""),
        days: Array.isArray(raw.days)
          ? (raw.days as CatechismReadingPlan["days"]).map((d) => ({
              ...d,
              // Sanitiza caminho relativo dentro de full_reading_reference
              full_reading_reference: `${d.doc_id}, pp. digitais ${d.digital_page_start}–${d.digital_page_end}`,
            }))
          : [],
      });
    }
  }

  const saints = readJsonlFile<SaintItem>(
    path.join(root, "saints", "biographies.jsonl")
  );

  const rawDocs = readJsonlFile<Record<string, unknown>>(
    path.join(root, "library", "catalog.jsonl")
  );
  const libraryDocs = rawDocs.map(sanitizeDocument);

  const apologeticsQA = readJsonlFile<ApologeticsQAItem>(
    path.join(root, "knowledge", "apologetics-qa.jsonl")
  );
  const studyPaths = readJsonlFile<StudyPathItem>(
    path.join(root, "study-paths", "paths.jsonl")
  );
  const examinationFoundations = readJsonlFile<ExaminationFoundation>(
    path.join(root, "examination", "foundations.jsonl")
  );

  const rawRefs = readJsonlFile<Record<string, unknown>>(
    path.join(root, "sources", "references.jsonl")
  );
  const references: SourceReferenceItem[] = rawRefs.map((r) => ({
    ref_id: String(r.ref_id),
    linked_entity_id: String(r.linked_entity_id),
    doc_id: String(r.doc_id),
    title: String(r.title ?? ""),
    author: String(r.author ?? "Desconhecido"),
    edition: String(r.edition ?? "Desconhecido"),
    digital_page: typeof r.digital_page === "number" ? r.digital_page : null,
    printed_page: r.printed_page ? String(r.printed_page) : null,
    section: String(r.section ?? ""),
    url: r.url ? String(r.url) : null,
    consultation_date: String(r.consultation_date ?? "2026-12-09"),
    source_type: String(r.source_type ?? ""),
    content_kind: String(r.content_kind ?? ""),
    verification_status: String(r.verification_status ?? "verificado"),
  }));

  const externalSources = readJsonlFile<ExternalSourceItem>(
    path.join(root, "sources", "external-sources.jsonl")
  );

  storeCache = {
    curiosities,
    studies,
    dailyPrayers,
    annualPlan,
    prayersCatalog,
    devotions,
    novenas,
    rosarySets: rosaryJson.sets,
    branches: taxonomy.branches,
    subjectDetails,
    catechisms,
    catechismChapters,
    catechismComparisons,
    catechismPlans,
    saints,
    libraryDocs,
    apologeticsQA,
    studyPaths,
    examinationFoundations,
    references,
    externalSources,
  };
  return storeCache;
}

export function getAllCuriosities(): CuriosityItem[] {
  return loadStore().curiosities;
}

export function getCuriosityById(id: string): CuriosityItem | undefined {
  return loadStore().curiosities.find((c) => c.curiosity_id === id);
}

export function getAllStudies(): StudyItem[] {
  return loadStore().studies;
}

export function getStudyById(id: string): StudyItem | undefined {
  return loadStore().studies.find((s) => s.study_id === id);
}

export function getAllDailyPrayers(): DailyPrayerItem[] {
  return loadStore().dailyPrayers;
}

export function getAnnualPlan(): AnnualPlanFile {
  return loadStore().annualPlan;
}

export function getAllPrayersCatalog(): PrayerCatalogItem[] {
  return loadStore().prayersCatalog;
}

export function getDevotions(): DevotionItem[] {
  return loadStore().devotions;
}

export function getNovenas(): NovenaItem[] {
  return loadStore().novenas;
}

export function getRosarySets(): RosarySet[] {
  return loadStore().rosarySets;
}

export function getKnowledgeBranches(): KnowledgeBranch[] {
  return loadStore().branches;
}

export function getKnowledgeSubjectDetail(
  subjectId: string
): KnowledgeSubjectDetail | null {
  return loadStore().subjectDetails.get(subjectId) ?? null;
}

export function getAllSubjectDetails(): KnowledgeSubjectDetail[] {
  return Array.from(loadStore().subjectDetails.values());
}

export function getCatechisms(): CatechismCatalogItem[] {
  return loadStore().catechisms;
}

export function getCatechismById(id: string): CatechismCatalogItem | undefined {
  return loadStore().catechisms.find((c) => c.catechism_id === id);
}

export function getCatechismChapters(catechismId: string): CatechismChapter[] {
  return loadStore().catechismChapters.filter(
    (ch) => ch.catechism_id === catechismId
  );
}

export function getCatechismComparisons(): CatechismComparison[] {
  return loadStore().catechismComparisons;
}

export function getCatechismPlans(): CatechismReadingPlan[] {
  return loadStore().catechismPlans;
}

export function getCatechismPlanById(
  planId: string
): CatechismReadingPlan | undefined {
  return loadStore().catechismPlans.find((p) => p.plan_id === planId);
}

export function getAllSaints(): SaintItem[] {
  return loadStore().saints;
}

export function getSaintById(id: string): SaintItem | undefined {
  return loadStore().saints.find((s) => s.saint_id === id);
}

export function getSaintForFeastDay(month: number, day: number): SaintItem | null {
  const monthsPt = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];
  const feastDate = new RegExp(`\\b0?${day}(?:º|°)? de ${monthsPt[month - 1]}\\b`, "i");
  return (
    loadStore().saints.find((saint) => feastDate.test(saint.feast_day)) ?? null
  );
}

export function getSaintOfTheDay(
  month: number,
  day: number,
  dayOfYear: number
): SaintItem | null {
  const saints = loadStore().saints;
  return getSaintForFeastDay(month, day) ?? saints[(dayOfYear - 1) % saints.length] ?? null;
}

export function getDocumentByCode(docCode: string): LibraryDocument | null {
  const found = loadStore().libraryDocs.find((d) => d.doc_id === docCode);
  return found ? stripInternalFields(found) : null;
}

export function getAllLibraryDocuments(): LibraryDocument[] {
  return loadStore().libraryDocs.map(stripInternalFields);
}

/**
 * Resolve o caminho absoluto seguro de um PDF SOMENTE para streaming controlado
 * no modo pessoal local (`VERITAS_LOCAL_LIBRARY_ENABLED=true`).
 */
export function resolveLocalPdfFilePath(docCode: string): string | null {
  if (process.env.VERITAS_LOCAL_LIBRARY_ENABLED !== "true") {
    return null;
  }
  const found = loadStore().libraryDocs.find((d) => d.doc_id === docCode);
  if (!found || !found._internalRelativePath) return null;
  if (!found._internalRelativePath.toLowerCase().endsWith(".pdf")) return null;
  if (found._internalRelativePath.includes("Patrística.rar::")) return null;

  const archiveRoot = resolveArchiveRoot();
  const resolved = path.resolve(archiveRoot, found._internalRelativePath);
  if (!resolved.startsWith(archiveRoot)) return null;
  if (!fs.existsSync(resolved)) return null;
  return resolved;
}

export function queryLibraryDocuments(params: {
  q?: string;
  category?: string;
  tier?: string;
  language?: string;
  onlyUnique?: boolean;
  sort?: "title" | "author" | "pages_desc" | "tier";
  page?: number;
  pageSize?: number;
}): {
  items: LibraryDocument[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: {
    categories: string[];
    languages: string[];
    tiers: string[];
  };
} {
  const all = loadStore().libraryDocs;
  const categories = Array.from(new Set(all.map((d) => d.primary_category))).sort();
  const languages = Array.from(new Set(all.map((d) => d.language))).sort();
  const tiers = ["A", "B", "C", "D"];

  let filtered = all;
  if (params.onlyUnique !== false) {
    filtered = filtered.filter((d) => !d.exact_duplicate_of);
  }
  if (params.category && params.category !== "all") {
    filtered = filtered.filter((d) => d.primary_category === params.category);
  }
  if (params.tier && params.tier !== "all") {
    filtered = filtered.filter((d) => d.authority_tier === params.tier);
  }
  if (params.language && params.language !== "all") {
    filtered = filtered.filter((d) => d.language === params.language);
  }
  if (params.q && params.q.trim()) {
    const needle = normalizeText(params.q);
    filtered = filtered.filter((d) => {
      const hay = normalizeText(
        `${d.title} ${d.author} ${d.primary_category} ${d.keywords.join(" ")} ${d.original_summary ?? ""}`
      );
      return hay.includes(needle);
    });
  }

  const sorted = [...filtered].sort((a, b) => {
    switch (params.sort) {
      case "author":
        return a.author.localeCompare(b.author, "pt-BR");
      case "pages_desc":
        return (b.page_count ?? 0) - (a.page_count ?? 0);
      case "tier":
        return (
          a.authority_tier.localeCompare(b.authority_tier) ||
          a.title.localeCompare(b.title, "pt-BR")
        );
      case "title":
      default:
        return a.title.localeCompare(b.title, "pt-BR");
    }
  });

  const pageSize = Math.min(Math.max(params.pageSize ?? 24, 6), 60);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(params.page ?? 1, 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize).map(stripInternalFields),
    total,
    page,
    pageSize,
    totalPages,
    facets: { categories, languages, tiers },
  };
}

export function getApologeticsQA(): ApologeticsQAItem[] {
  return loadStore().apologeticsQA;
}

export function getStudyPaths(): StudyPathItem[] {
  return loadStore().studyPaths;
}

export function getExaminationFoundations(): ExaminationFoundation[] {
  return loadStore().examinationFoundations;
}

export function getReferencesForEntity(entityId: string): SourceReferenceItem[] {
  return loadStore().references.filter((r) => r.linked_entity_id === entityId);
}

export function getAllSourceReferences(): SourceReferenceItem[] {
  return loadStore().references;
}

export function getAdditionalResearchCitations() {
  const root = resolveResearchRoot();
  const examination = readJsonlFile<{ doc_id: string; title: string; role: string; url?: string }>(
    path.join(root, "examination", "sources.jsonl")
  );
  const summaries = readJsonlFile<{
    summary_id: string; doc_id: string; theme: string; digital_pages: number[];
  }>(path.join(root, "catechisms", "summaries.jsonl"));
  const liturgy = readJsonlFile<{
    celebration_id: string; source_doc_id: string; name: string; digital_page: number;
  }>(path.join(root, "liturgy", "celebrations.jsonl"));

  return [
    ...examination.map((entry) => ({
      id: `exame:${entry.doc_id}`,
      docId: entry.doc_id,
      title: entry.title,
      context: `Exame de Consciência · ${entry.role}`,
      pages: [],
      url: entry.url,
    })),
    ...summaries.map((entry) => ({
      id: entry.summary_id,
      docId: entry.doc_id,
      context: entry.theme,
      pages: entry.digital_pages,
    })),
    ...liturgy.map((entry) => ({
      id: entry.celebration_id,
      docId: entry.source_doc_id,
      context: `Calendário litúrgico · ${entry.name}`,
      pages: [entry.digital_page],
    })),
  ];
}

export function getExternalSources(): ExternalSourceItem[] {
  return loadStore().externalSources;
}

export function globalSearch(params: {
  q: string;
  type?: string;
  page?: number;
  pageSize?: number;
}): {
  results: SearchResultItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  countsByType: Record<string, number>;
} {
  const store = loadStore();
  const needle = normalizeText(params.q);
  if (!needle) {
    return {
      results: [],
      total: 0,
      page: 1,
      pageSize: params.pageSize ?? 12,
      totalPages: 1,
      countsByType: {},
    };
  }

  const allMatches: Array<SearchResultItem & { score: number }> = [];

  const scoreText = (title: string, body: string): number => {
    const nt = normalizeText(title);
    const nb = normalizeText(body);
    if (nt === needle) return 100;
    if (nt.includes(needle)) return 70;
    if (nb.includes(needle)) return 35;
    const tokens = needle.split(" ").filter((t) => t.length >= 2);
    if (tokens.length > 1 && tokens.every((t) => nt.includes(t) || nb.includes(t))) {
      return 50;
    }
    return 0;
  };

  for (const s of store.saints) {
    const sc = scoreText(
      `${s.primary_name} ${s.name_variants.join(" ")}`,
      `${s.biography_summary} ${s.religious_order} ${s.region}`
    );
    if (sc > 0) {
      allMatches.push({
        id: s.saint_id,
        type: "saint",
        typeLabel: "Santo",
        title: s.primary_name,
        excerpt: s.biography_summary,
        href: `/santos/${s.saint_id}`,
        badge: s.feast_day,
        score: sc + 10,
      });
    }
  }

  for (const sub of store.subjectDetails.values()) {
    const sc = scoreText(sub.name, `${sub.branch_name} ${sub.keywords.join(" ")}`);
    if (sc > 0) {
      allMatches.push({
        id: sub.subject_id,
        type: "subject",
        typeLabel: "Assunto",
        title: sub.name,
        excerpt: `${sub.branch_name} · ${sub.documents_count} obras vinculadas`,
        href: `/conhecimento/${sub.subject_id}`,
        badge: sub.branch_name,
        score: sc + 8,
      });
    }
  }

  for (const cat of store.catechisms) {
    const sc = scoreText(cat.title, `${cat.author} ${cat.nature_and_purpose}`);
    if (sc > 0) {
      allMatches.push({
        id: cat.catechism_id,
        type: "catechism",
        typeLabel: "Catecismo",
        title: cat.title,
        excerpt: cat.nature_and_purpose,
        href: `/catecismos/${cat.catechism_id}`,
        badge: `Categoria ${cat.authority_tier}`,
        authorityTier: cat.authority_tier,
        score: sc + 9,
      });
    }
  }

  for (const qa of store.apologeticsQA) {
    const sc = scoreText(
      qa.question,
      `${qa.catholic_position} ${qa.grounded_explanation}`
    );
    if (sc > 0) {
      allMatches.push({
        id: qa.qa_id,
        type: "apologetics",
        typeLabel: "Apologética",
        title: qa.question,
        excerpt: qa.catholic_position,
        href: `/apologetica#${qa.qa_id}`,
        badge: qa.complexity_level,
        score: sc + 8,
      });
    }
  }

  for (const sp of store.studyPaths) {
    const sc = scoreText(sp.title, sp.learning_objectives.join(" "));
    if (sc > 0) {
      allMatches.push({
        id: sp.path_id,
        type: "study_path",
        typeLabel: "Trilha de Estudo",
        title: sp.title,
        excerpt: sp.learning_objectives.join(" "),
        href: `/apologetica?tab=trilhas#${sp.path_id}`,
        badge: sp.level,
        score: sc + 6,
      });
    }
  }

  for (const cur of store.curiosities) {
    const sc = scoreText(
      cur.title,
      `${cur.original_summary} ${cur.contextualization} ${cur.category}`
    );
    if (sc > 0) {
      allMatches.push({
        id: cur.curiosity_id,
        type: "curiosity",
        typeLabel: "Curiosidade",
        title: cur.title,
        excerpt: cur.original_summary,
        href: `/inicio?curiosity=${cur.curiosity_id}`,
        badge: cur.category,
        score: sc + 4,
      });
    }
  }

  for (const stu of store.studies) {
    const sc = scoreText(
      stu.title,
      `${stu.doctrinal_summary} ${stu.source_teaching_explanation} ${stu.primary_source_author}`
    );
    if (sc > 0) {
      allMatches.push({
        id: stu.study_id,
        type: "study",
        typeLabel: "Estudo e Meditação",
        title: stu.title,
        excerpt: stu.doctrinal_summary,
        href: `/inicio?study=${stu.study_id}`,
        badge: stu.difficulty_level,
        authorityTier: stu.primary_source_authority_tier,
        score: sc + 5,
      });
    }
  }

  for (const pr of store.prayersCatalog) {
    const sc = scoreText(
      pr.title,
      `${pr.category} ${pr.author_or_attribution} ${pr.meaning}`
    );
    if (sc > 0) {
      allMatches.push({
        id: pr.prayer_id,
        type: "prayer",
        typeLabel: "Oração",
        title: pr.title,
        excerpt: `${pr.category} · ${pr.translation_identified} · ${pr.author_or_attribution}`,
        href: `/oracoes?q=${encodeURIComponent(pr.title)}`,
        badge: pr.language.toUpperCase(),
        score: sc + 3,
      });
    }
  }

  for (const doc of store.libraryDocs) {
    if (doc.exact_duplicate_of) continue;
    const sc = scoreText(
      doc.title,
      `${doc.author} ${doc.primary_category} ${doc.keywords.join(" ")} ${doc.original_summary ?? ""}`
    );
    if (sc > 0) {
      allMatches.push({
        id: doc.doc_id,
        type: "document",
        typeLabel: "Biblioteca",
        title: doc.title,
        excerpt: `${doc.author} · ${doc.primary_category} (${doc.page_count ?? "—"} pp.)`,
        href: `/biblioteca/${doc.doc_id}`,
        badge: `Cat. ${doc.authority_tier}`,
        authorityTier: doc.authority_tier,
        score: sc,
      });
    }
  }

  const countsByType: Record<string, number> = {};
  for (const m of allMatches) {
    countsByType[m.type] = (countsByType[m.type] ?? 0) + 1;
  }

  const filtered =
    params.type && params.type !== "all"
      ? allMatches.filter((m) => m.type === params.type)
      : allMatches;

  filtered.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "pt-BR"));

  const pageSize = Math.min(Math.max(params.pageSize ?? 12, 5), 40);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(params.page ?? 1, 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    results: filtered.slice(start, start + pageSize).map(({ score: _s, ...item }) => item),
    total,
    page,
    pageSize,
    totalPages,
    countsByType,
  };
}

export function getAdminQualityTelemetry() {
  const store = loadStore();
  const uniqueDocs = store.libraryDocs.filter((d) => !d.exact_duplicate_of);
  const tierCounts = { A: 0, B: 0, C: 0, D: 0 };
  let needsOcr = 0;
  let missingMetadata = 0;
  for (const d of uniqueDocs) {
    tierCounts[d.authority_tier] += 1;
    if (d.processing_status.includes("ocr")) needsOcr += 1;
    if (d.author === "Desconhecido" || d.year === "Desconhecido") {
      missingMetadata += 1;
    }
  }

  const schedule = store.annualPlan.verified_triad_schedule;
  const upcomingPreview = schedule.slice(0, 14).map((entry) => {
    const cur = store.curiosities.find((c) => c.curiosity_id === entry.curiosity_id);
    const stu = store.studies.find((s) => s.study_id === entry.study_id);
    const pra = store.dailyPrayers.find((p) => p.daily_prayer_id === entry.daily_prayer_id);
    return {
      day: entry.day,
      curiosityId: entry.curiosity_id,
      curiosityTitle: cur?.title ?? "—",
      studyId: entry.study_id,
      studyTitle: stu?.title ?? "—",
      prayerId: entry.daily_prayer_id,
      prayerTitle: pra?.title ?? "—",
    };
  });

  return {
    totalCatalogedDocuments: store.libraryDocs.length,
    uniqueDocuments: uniqueDocs.length,
    tierCounts,
    needsOcr,
    missingMetadata,
    copyrightRestrictedCount: uniqueDocs.filter((d) => !d.can_publish_full_text).length,
    curiositiesCount: store.curiosities.length,
    studiesCount: store.studies.length,
    dailyPrayersCount: store.dailyPrayers.length,
    prayersCatalogCount: store.prayersCatalog.length,
    saintsCount: store.saints.length,
    catechismsCount: store.catechisms.length,
    catechismPlansCount: store.catechismPlans.length,
    apologeticsCount: store.apologeticsQA.length,
    studyPathsCount: store.studyPaths.length,
    referencesCount: store.references.length,
    annualTriadDaysReady: schedule.length,
    tierDPendingReview: uniqueDocs
      .filter((d) => d.authority_tier === "D")
      .slice(0, 20)
      .map(stripInternalFields),
    upcomingPreview,
  };
}
