export type AuthorityTier = "A" | "B" | "C" | "D";

export type EditorialStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "published"
  | "archived";

export type LiturgicalSeasonKey =
  | "advento"
  | "natal"
  | "tempo-comum"
  | "quaresma"
  | "triduo-pascal"
  | "tempo-pascal";

export type LiturgicalColorKey =
  | "roxo"
  | "branco"
  | "verde"
  | "vermelho"
  | "rosa";

export interface LiturgicalDayInfo {
  dateIso: string;
  formattedDate: string;
  weekdayName: string;
  seasonKey: LiturgicalSeasonKey;
  seasonName: string;
  colorKey: LiturgicalColorKey;
  colorName: string;
  celebrationName: string | null;
  celebrationRank: "Solenidade" | "Festa" | "Memória" | "Tempo Litúrgico";
  isPentecost: boolean;
  heroArtwork: {
    src: string;
    title: string;
    credit: string;
    alt: string;
    sourceUrl: string;
    focusY: number;
  };
  liturgicalNote: string;
}

export interface CuriosityItem {
  curiosity_id: string;
  title: string;
  original_summary: string;
  contextualization: string;
  category: string;
  historical_period: string;
  source_doc_id: string;
  source_title: string;
  digital_pages: number[];
  printed_pages: string[];
  reliability_level: string;
  related_subjects: string[];
  deepening_suggestion: string;
  sacred_art_suggestion: string;
  content_kind: string;
  verification_status: string;
}

export interface StudyItem {
  study_id: string;
  title: string;
  main_subject: string;
  primary_source_doc_id: string;
  primary_source_title: string;
  primary_source_author: string;
  primary_source_authority_tier: AuthorityTier;
  primary_source_digital_pages: number[];
  primary_source_printed_pages: string[];
  biblical_reference: string;
  original_context: string;
  source_teaching_explanation: string;
  doctrinal_summary: string;
  original_meditation: string;
  practical_application: string;
  reflection_questions: string[];
  complementary_reading_doc_ids: string[];
  estimated_minutes: number;
  difficulty_level: "Iniciante" | "Intermediário" | "Avançado";
  content_separation_note: string;
  verification_status: string;
}

export interface DailyPrayerItem {
  daily_prayer_id: string;
  prayer_ref_id: string;
  title: string;
  category: string;
  language: string;
  author_or_attribution: string;
  source_doc_id: string;
  digital_page: number;
  liturgical_season: string | null;
  usage_rights_status: string;
  requires_pastoral_note: boolean;
  recommended_for_daily_feed: boolean;
}

export interface PrayerCatalogItem {
  prayer_id: string;
  title: string;
  original_name: string;
  author_or_attribution: string;
  language: string;
  historical_origin: string;
  original_text_included: boolean;
  translation_identified: string;
  meaning: string;
  spiritual_context: string;
  source_doc_id: string;
  digital_page: number;
  category: string;
  related_devotion: string;
  liturgical_season: string | null;
  usage_rights_status: string;
  verification_status: string;
  requires_pastoral_note?: boolean;
}

export interface DevotionItem {
  devotion_id: string;
  name: string;
  category: string;
  summary: string;
  related_docs: string[];
  liturgical_connection: string;
}

export interface NovenaItem {
  novena_id: string;
  title: string;
  author: string;
  source_doc_id: string;
  liturgical_period: string;
  days: Array<{
    day: number;
    date: string;
    digital_page: number;
  }>;
}

export interface RosaryMystery {
  position: number;
  name: string;
  event: string;
  biblical_reference: string;
  bible_doc_id: string;
  bible_digital_page: number;
  spiritual_explanation: string;
  original_meditation: string;
  related_docs: string[];
  sacred_art: {
    title: string;
    artist: string;
    rights_status: string;
  };
}

export interface RosarySet {
  set_id: string;
  name: string;
  days: string[];
  mysteries: RosaryMystery[];
}

export interface KnowledgeSubjectSummary {
  subject_id: string;
  name: string;
  keywords: string[];
  matched_documents_count: number;
}

export interface KnowledgeBranch {
  branch_id: string;
  slug: string;
  name: string;
  dataset: string;
  subjects: KnowledgeSubjectSummary[];
}

export interface KnowledgeSubjectDetail {
  subject_id: string;
  branch_id: string;
  branch_name: string;
  name: string;
  keywords: string[];
  documents_count: number;
  authority_distribution: Record<string, number>;
  sources: Array<{
    doc_id: string;
    title: string;
    author: string;
    authority_tier: AuthorityTier;
    verified_digital_pages?: number[];
  }>;
  coverage_assessment: string;
  verification_status: string;
}

export interface CatechismCatalogItem {
  catechism_id: string;
  doc_id: string;
  title: string;
  author: string;
  publisher: string;
  publication_date: string;
  page_count: number;
  language: string;
  authority_tier: AuthorityTier;
  nature_and_purpose: string;
  extraction_status: string;
  extracted_text_quality: string;
  copyright_status: string;
  can_publish_full_text: boolean;
}

export interface CatechismChapter {
  chapter_id: string;
  catechism_id: string;
  doc_id: string;
  level: number;
  title: string;
  digital_page: number;
  printed_page: string | null;
  verification_status: string;
}

export interface CatechismComparison {
  comparison_id: string;
  topic: string;
  entries: Array<{
    catechism_id: string;
    work_label: string;
    doc_id: string;
    authority_tier: AuthorityTier;
    digital_page: number;
    additional_verified_pages?: number[];
  }>;
  doctrinal_continuity_note: string;
  verification_status: string;
}

export interface CatechismReadingDay {
  day: number;
  theme: string;
  doc_id: string;
  catechism_id: string;
  section: string;
  paragraphs_detected?: string;
  digital_page_start: number;
  digital_page_end: number;
  teaching_synthesis: string;
  complementary_explanation: string;
  reflection_question: string;
  full_reading_reference: string;
  estimated_minutes: number;
}

export interface CatechismReadingPlan {
  plan_id: string;
  title: string;
  catechism_id: string;
  source_doc_id: string;
  total_days: number;
  total_source_pages: number;
  note: string;
  days: CatechismReadingDay[];
}

export interface SaintItem {
  saint_id: string;
  primary_name: string;
  name_variants: string[];
  ecclesiastical_category: string;
  birth: string;
  death: string;
  feast_day: string;
  region: string;
  religious_order: string;
  biography_summary: string;
  miracles_and_historical_note: string;
  related_docs: string[];
  related_subjects: string[];
}

export interface LibraryDocument {
  library_item_id: string;
  doc_id: string;
  title: string;
  subtitle: string | null;
  author: string;
  publisher: string;
  edition: string;
  language: string;
  year: string;
  page_count: number | null;
  original_summary: string | null;
  primary_category: string;
  secondary_categories: string[];
  authority_tier: AuthorityTier;
  keywords: string[];
  related_docs: string[];
  exact_duplicate_of: string | null;
  related_saints: string[];
  related_subjects: string[];
  extracted_text_quality: string;
  processing_status: string;
  copyright_status: string;
  can_read_locally: boolean;
  can_publish_full_text: boolean;
}

export interface ApologeticsQAItem {
  qa_id: string;
  question: string;
  contextualization: string;
  catholic_position: string;
  grounded_explanation: string;
  biblical_references: string[];
  magisterial_references: Array<{
    doc_id: string;
    title: string;
    digital_pages: number[];
  }>;
  historical_references: Array<{
    doc_id: string;
    title: string;
    digital_pages: number[];
  }>;
  complementary_doc_ids: string[];
  interpretation_divergences_and_nuances: string;
  complexity_level: "Iniciante" | "Intermediário" | "Avançado";
  verification_status: string;
}

export interface StudyPathItem {
  path_id: string;
  title: string;
  level: "Iniciante" | "Intermediário" | "Avançado";
  estimated_weeks: number;
  learning_objectives: string[];
  modules: Array<{
    module: number;
    title: string;
    subjects: string[];
    docs: string[];
  }>;
}

export interface ExaminationFoundation {
  foundation_id: string;
  topic: string;
  doctrinal_pillar: string;
  summary: string;
  biblical_references: string[];
  sources: Array<{
    doc_id: string;
    digital_page: number;
    authority_tier: AuthorityTier;
  }>;
  confessio_integration_note: string;
}

export interface SourceReferenceItem {
  ref_id: string;
  linked_entity_id: string;
  doc_id: string;
  title: string;
  author: string;
  edition: string;
  digital_page: number | null;
  printed_page: string | null;
  section: string;
  url: string | null;
  consultation_date: string;
  source_type: string;
  content_kind: string;
  verification_status: string;
}

export interface ExternalSourceItem {
  external_source_id: string;
  name: string;
  url: string;
  specific_verified_urls: string[];
  authority_tier: string;
  role_in_veritas: string;
  consultation_date: string;
  availability_status: string;
  usage_and_copyright_rules: string;
}

export interface DailyTriadBundle {
  dateIso: string;
  dayOfYear: number;
  totalAvailableDays: number;
  liturgy: LiturgicalDayInfo;
  curiosity: CuriosityItem;
  study: StudyItem;
  dailyPrayer: DailyPrayerItem;
  saintOfTheDay: SaintItem | null;
}

export interface AvatarDefinition {
  avatar_code: string;
  label: string;
  category: string;
  image_path: string;
  credit: string;
}

export type FavoriteEntityType =
  | "prayer"
  | "saint"
  | "document"
  | "curiosity"
  | "study"
  | "subject"
  | "catechism"
  | "study_path"
  | "devotion";

export interface FavoriteRecord {
  entityType: FavoriteEntityType;
  entityCode: string;
  title: string;
  href: string;
  subtitle?: string;
  savedAt: string;
}

export interface SearchResultItem {
  id: string;
  type:
    | "curiosity"
    | "study"
    | "prayer"
    | "saint"
    | "document"
    | "subject"
    | "catechism"
    | "apologetics"
    | "study_path";
  typeLabel: string;
  title: string;
  excerpt: string;
  href: string;
  badge?: string;
  authorityTier?: AuthorityTier;
}
