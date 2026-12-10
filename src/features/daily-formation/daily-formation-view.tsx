"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronDown, HeartHandshake, Sparkles } from "lucide-react";
import { DailyLiturgySummary } from "@/components/liturgy/daily-liturgy-summary";
import { useVeritas } from "@/components/providers/veritas-provider";
import { CompletionToggleButton, FavoriteButton } from "@/components/ui/favorite-button";
import type { DailyLiturgyBundle } from "@/services/daily-liturgy";
import type { DailyTriadBundle, PrayerCatalogItem, SaintItem } from "@/types/veritas";

const PILLARS = [
  { id: "curiosidade", label: "Curiosidade Católica", icon: Sparkles },
  { id: "estudo", label: "Estudo e Meditação", icon: BookOpen },
  { id: "oracao", label: "Oração do Dia", icon: HeartHandshake },
] as const;

type Pillar = (typeof PILLARS)[number]["id"];

function briefDescription(text: string) {
  const limit = 220;
  if (text.length <= limit) return text;

  const end = text.lastIndexOf(" ", limit);
  return `${text.slice(0, end > 0 ? end : limit)}…`;
}

export function DailyFormationView({
  bundle,
  dailyLiturgy,
  feastSaint,
  catalogPrayer,
  initialPillar,
  initialHour,
  isToday,
}: {
  bundle: DailyTriadBundle;
  dailyLiturgy: DailyLiturgyBundle;
  feastSaint: SaintItem | null;
  catalogPrayer?: PrayerCatalogItem;
  initialPillar?: string;
  initialHour: number;
  isToday: boolean;
}) {
  const linkedPillar = PILLARS.find((pillar) => pillar.id === initialPillar)?.id;
  const [activePillar, setActivePillar] = useState<Pillar | null>(linkedPillar ?? null);
  const [showDetails, setShowDetails] = useState(Boolean(linkedPillar));
  const [hour, setHour] = useState(initialHour);
  const { preferences, recordFormationVisit } = useVeritas();
  const { curiosity, study, dailyPrayer, dateIso, liturgy } = bundle;

  useEffect(() => {
    const syncHour = () => setHour(new Date().getHours());
    syncHour();
    const interval = window.setInterval(syncHour, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    recordFormationVisit(dateIso);
  }, [dateIso, recordFormationVisit]);

  const hrefForPillar = (pillar: Pillar) => `/inicio?data=${dateIso}&pilar=${pillar}`;
  const prayerDescription =
    catalogPrayer?.meaning || `${dailyPrayer.category}. ${dailyPrayer.author_or_attribution}.`;
  const prayerUrl = catalogPrayer
    ? `/oracoes?q=${encodeURIComponent(catalogPrayer.title)}`
    : dailyPrayer.prayer_ref_id.startsWith("ROS-")
      ? "/rosario"
      : dailyPrayer.prayer_ref_id.startsWith("NOVNAT-")
        ? "/oracoes?tab=novenas"
        : `/biblioteca/${dailyPrayer.source_doc_id}?pagina=${dailyPrayer.digital_page}`;

  const content = {
    curiosidade: {
      title: curiosity.title,
      description: curiosity.original_summary,
      details: (
        <>
          <p>{curiosity.contextualization}</p>
          <p>{curiosity.deepening_suggestion}</p>
          <div className="flex flex-wrap items-center gap-4">
            <FavoriteButton
              compact
              entityType="curiosity"
              entityCode={curiosity.curiosity_id}
              title={curiosity.title}
              href={hrefForPillar("curiosidade")}
              subtitle={curiosity.category}
            />
            <CompletionToggleButton
              completionKey={`curiosity:${curiosity.curiosity_id}`}
              labelPending="Marcar como lida"
              labelDone="Lida"
            />
          </div>
        </>
      ),
    },
    estudo: {
      title: study.title,
      description: study.source_teaching_explanation,
      details: (
        <>
          <div>
            <h4 className="font-semibold">Meditação</h4>
            <p className="mt-1">{study.original_meditation}</p>
          </div>
          <div>
            <h4 className="font-semibold">Aplicação prática</h4>
            <p className="mt-1">{study.practical_application}</p>
          </div>
          {study.reflection_questions.length > 0 && (
            <div>
              <h4 className="font-semibold">Perguntas para reflexão</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {study.reflection_questions.map((question, index) => (
                  <li key={index}>{question}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4">
            <FavoriteButton
              compact
              entityType="study"
              entityCode={study.study_id}
              title={study.title}
              href={hrefForPillar("estudo")}
              subtitle={study.primary_source_author}
            />
            <CompletionToggleButton
              completionKey={`study:${study.study_id}`}
              labelPending="Concluir"
              labelDone="Estudado"
            />
          </div>
        </>
      ),
    },
    oracao: {
      title: dailyPrayer.title,
      description: prayerDescription,
      details: (
        <>
          {catalogPrayer && (
            <p>{catalogPrayer.historical_origin}</p>
          )}
          <p className="text-sm">
            {[dailyPrayer.author_or_attribution, dailyPrayer.liturgical_season]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={prayerUrl} className="veritas-editorial-link font-medium">
              Consultar a oração <ArrowRight className="inline h-4 w-4" aria-hidden="true" />
            </Link>
            <FavoriteButton
              compact
              entityType="prayer"
              entityCode={dailyPrayer.daily_prayer_id}
              title={dailyPrayer.title}
              href={hrefForPillar("oracao")}
              subtitle={dailyPrayer.category}
            />
          </div>
        </>
      ),
    },
  };

  const memory = dailyLiturgy.saintHighlight?.isSaintMemory
    ? dailyLiturgy.saintHighlight
    : null;
  const saint = feastSaint ?? (memory ? null : bundle.saintOfTheDay);
  const saintName = saint?.primary_name ?? memory?.name;
  const saintSummary = saint?.biography_summary ?? memory?.subtitle;
  const saintHref = saint ? `/santos/${saint.saint_id}` : memory?.href ?? "/santos";
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const { heroArtwork } = liturgy;

  return (
    <div className="space-y-9 sm:space-y-12">
      <section aria-labelledby="daily-greeting" className="space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--color-hairline)] pb-3 text-sm">
          <p className="flex flex-wrap items-center gap-x-2 text-[var(--color-text-muted)]">
            <span className="font-medium text-[var(--color-liturgical)]">{liturgy.seasonName}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={dateIso} className="capitalize">{liturgy.formattedDate}</time>
          </p>
          {!isToday && <Link href="/inicio" className="veritas-editorial-link">Ver hoje</Link>}
        </div>

        <header className="max-w-3xl space-y-2">
          <h1 id="daily-greeting" className="font-editorial break-words text-4xl font-normal leading-tight sm:text-5xl lg:text-6xl">
            {greeting}, {preferences.displayName}.
          </h1>
          <p className="font-reading text-base leading-relaxed text-[var(--color-text-muted)] sm:text-lg">
            {liturgy.celebrationName ?? liturgy.liturgicalNote}
          </p>
        </header>

        <figure className="space-y-2.5">
          <div className="relative isolate aspect-[16/13] overflow-hidden rounded-sm border border-[var(--color-hairline)] bg-[#231d18] sm:aspect-[2/1]">
            <div
              aria-hidden="true"
              className="absolute -inset-10 bg-cover bg-center opacity-45 blur-2xl"
              style={{ backgroundImage: `url("${heroArtwork.src}")` }}
            />
            <Image
              src={heroArtwork.src}
              alt={heroArtwork.alt}
              fill
              priority
              unoptimized
              className="sacred-artwork-img object-contain"
            />
          </div>
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-[var(--color-text-muted)]">
            <span className="font-editorial text-lg italic">{heroArtwork.title}</span>
            <a href={heroArtwork.sourceUrl} className="veritas-editorial-link text-xs">
              {heroArtwork.credit} · Domínio público
            </a>
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="daily-pillars-title" className="space-y-5">
        <h2 id="daily-pillars-title" className="font-editorial border-b border-[var(--color-hairline)] pb-4 text-3xl leading-tight sm:text-4xl">
          {isToday ? "Os Três Pilares de Hoje" : "Os Três Pilares"}
        </h2>

        <div className="grid gap-3 sm:grid-cols-3">
          {PILLARS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-expanded={activePillar === id}
              aria-controls={`daily-pillar-${id}`}
              data-selected={activePillar === id}
              className="veritas-option-btn flex items-center gap-3 px-4 py-4 text-left"
              onClick={() => {
                setActivePillar(activePillar === id ? null : id);
                setShowDetails(false);
              }}
            >
              <Icon className="h-5 w-5 shrink-0 text-[var(--color-liturgical)]" aria-hidden="true" />
              <span className="grow text-sm font-semibold">{label}</span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${activePillar === id ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          ))}
        </div>

        {PILLARS.map(({ id }) => {
          const selected = activePillar === id;
          const entry = content[id];

          return (
            <article key={id} id={`daily-pillar-${id}`} hidden={!selected}>
              {selected && (
                <div className="veritas-card max-w-3xl space-y-4 p-5 sm:p-7">
                  <h3 className="font-editorial text-3xl leading-tight">{entry.title}</h3>
                  <p className="font-reading leading-relaxed">
                    {showDetails ? entry.description : briefDescription(entry.description)}
                  </p>
                  <button
                    type="button"
                    aria-expanded={showDetails}
                    aria-controls={`daily-pillar-details-${id}`}
                    onClick={() => setShowDetails(!showDetails)}
                    className="veritas-btn-secondary inline-flex min-h-11 items-center gap-2 px-4 text-sm font-medium"
                  >
                    {showDetails ? "Recolher detalhes" : "Saber mais"}
                    <ChevronDown className={`h-4 w-4 transition-transform ${showDetails ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  <div id={`daily-pillar-details-${id}`} hidden={!showDetails} className="space-y-4 border-t border-[var(--color-hairline)] pt-4 leading-relaxed">
                    {showDetails && entry.details}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr]">
        <DailyLiturgySummary dailyLiturgy={dailyLiturgy} />
        {saintName && saintSummary && (
          <section aria-labelledby="daily-saint-title" className="veritas-card overflow-hidden">
            <div className="border-b border-[var(--color-hairline)] bg-[var(--color-surface-elevated)] px-5 py-3.5 text-xs font-semibold tracking-wide sm:px-6">
              {feastSaint || memory ? "Santo do dia" : "Santo em destaque"}
            </div>
            <div className="space-y-3 p-5 sm:p-6">
              <h2 id="daily-saint-title" className="font-editorial text-3xl leading-tight">
                {saintName}
              </h2>
              <p className="font-reading leading-relaxed text-[var(--color-text-muted)]">
                {briefDescription(saintSummary)}
              </p>
              <Link href={saintHref} className="veritas-editorial-link inline-flex items-center gap-2 text-sm">
                {saint ? "Ler biografia" : "Ver santos da Igreja"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
