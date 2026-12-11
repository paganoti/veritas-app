import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import type { loadLiturgyReader } from "@/services/liturgy-reader";
import { cn, shiftIsoDate } from "@/lib/utils";

interface WeekStripDay {
  dateIso: string;
  weekdayShort: string;
  dayNumber: number;
  isSelected: boolean;
  isToday: boolean;
}

interface LiturgyReaderProps {
  content: Awaited<ReturnType<typeof loadLiturgyReader>>;
  todayIso: string;
  weekDays: WeekStripDay[];
}

export function LiturgyReader({
  content,
  todayIso,
  weekDays,
}: LiturgyReaderProps) {
  const { bundle, readings, reflection, commentary, vaticanUrl } = content;
  const prevWeekIso = shiftIsoDate(bundle.dateIso, -7);
  const nextWeekIso = shiftIsoDate(bundle.dateIso, 7);
  const tomorrowIso = shiftIsoDate(bundle.dateIso, 1);
  const isToday = bundle.dateIso === todayIso;

  return (
    <div className="mx-auto w-full max-w-[740px] space-y-7 pb-10">
      {/* Cabeçalho discreto com retorno */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/inicio"
            className="veritas-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Voltar ao Início</span>
          </Link>

          {!isToday && (
            <Link
              href={`/liturgia?data=${todayIso}`}
              className="veritas-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Ir para hoje</span>
            </Link>
          )}
        </div>

        <div className="space-y-1">
          <p
            className="veritas-eyebrow"
            style={{ color: "var(--color-liturgical)" }}
          >
            Liturgia diária
          </p>
          <h1 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
            Leituras da missa
          </h1>
          <p
            className="text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            As leituras da missa do dia, na ordem em que são proclamadas pela
            Igreja.
          </p>
        </div>
      </header>

      {/* Navegação horizontal entre datas da semana */}
      <nav
        aria-label="Navegação por datas da liturgia"
        className="veritas-card p-3 sm:p-4"
      >
        <div className="flex items-center justify-between gap-1.5">
          <Link
            href={`/liturgia?data=${prevWeekIso}`}
            aria-label="Semana anterior"
            className="veritas-btn-ghost flex h-10 w-9 shrink-0 items-center justify-center p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>

          <div className="grid flex-1 grid-cols-7 gap-1">
            {weekDays.map((d) => (
              <Link
                key={d.dateIso}
                href={`/liturgia?data=${d.dateIso}`}
                aria-current={d.isSelected ? "date" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center transition-all",
                  d.isSelected ? "font-semibold" : "hover:bg-[var(--color-surface-elevated)]"
                )}
                style={
                  d.isSelected
                    ? {
                        backgroundColor: "var(--color-liturgical-soft)",
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical)",
                      }
                    : {
                        backgroundColor: "transparent",
                        borderColor: "transparent",
                        color: "var(--color-text)",
                      }
                }
              >
                <span
                  className="text-[10px] uppercase tracking-wider"
                  style={{
                    color: d.isSelected
                      ? "var(--color-liturgical)"
                      : "var(--color-text-muted)",
                  }}
                >
                  {d.weekdayShort}
                </span>
                <span className="mt-0.5 text-sm">{d.dayNumber}</span>
                {d.isToday && (
                  <span
                    className="mt-0.5 h-1 w-1 rounded-full"
                    style={{ backgroundColor: "var(--color-liturgical)" }}
                    aria-label="Hoje"
                  />
                )}
              </Link>
            ))}
          </div>

          <Link
            href={`/liturgia?data=${nextWeekIso}`}
            aria-label="Próxima semana"
            className="veritas-btn-ghost flex h-10 w-9 shrink-0 items-center justify-center p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Identificação da celebração e cor litúrgica */}
      <section
        aria-label="Celebração e tempo litúrgico"
        className="veritas-card space-y-3 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 font-medium">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: "var(--color-liturgical)" }}
              aria-hidden="true"
            />
            <span style={{ color: "var(--color-liturgical)" }}>
              Cor do dia: {bundle.liturgy.colorName}
            </span>
          </span>
          <span className="capitalize" style={{ color: "var(--color-text-muted)" }}>
            {bundle.liturgy.formattedDate} · {bundle.lectionaryCycleLabel}
          </span>
        </div>

        <h2 className="font-editorial text-2xl font-normal sm:text-3xl">
          {bundle.liturgicalWeekLabel}
        </h2>

        {bundle.liturgy.celebrationName &&
          bundle.liturgy.celebrationName !== bundle.liturgicalWeekLabel && (
            <p
              className="text-sm font-medium"
              style={{ color: "var(--color-liturgical)" }}
            >
              {bundle.liturgy.celebrationName} ({bundle.liturgy.celebrationRank})
            </p>
          )}

        {bundle.saintHighlight && (
          <div
            className="flex items-start gap-2.5 border-t pt-3 text-xs"
            style={{
              borderColor: "var(--color-hairline)",
              color: "var(--color-text-muted)",
            }}
          >
            <Sparkles
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <span>
              <strong className="text-[var(--color-text)]">
                {bundle.saintHighlight.name}:
              </strong>{" "}
              {bundle.saintHighlight.subtitle}
            </span>
          </div>
        )}
      </section>

      <nav aria-label="Partes da liturgia" className="flex flex-wrap gap-x-4 gap-y-1">
        {readings.map(({ id, label }) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center text-sm underline decoration-[var(--color-liturgical)] underline-offset-4">
            {label}
          </a>
        ))}
        <a href="#homilia" className="inline-flex min-h-11 items-center text-sm underline decoration-[var(--color-liturgical)] underline-offset-4">
          Homilia e reflexão
        </a>
      </nav>

      <div className="veritas-card divide-y divide-[var(--color-hairline)] px-5 sm:px-8">
        {readings.map(({ id, label, passages }) => (
          <section key={id} id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-24 space-y-3 py-5 sm:py-7">
            <h2 id={`${id}-titulo`} className="font-editorial text-2xl font-semibold">{label}</h2>
            {!passages.length && <p className="text-sm text-[var(--color-text-muted)]">Consulte a leitura desta data na edição litúrgica da CNBB.</p>}
            {passages.map(({ reference, paragraphs, wholePsalm }) => (
              <div key={reference} className="space-y-2">
                <p className="text-sm font-medium text-[var(--color-liturgical)]">{reference}</p>
                {wholePsalm && paragraphs && <p className="text-xs text-[var(--color-text-muted)]">Salmo completo</p>}
                {paragraphs ? paragraphs.map((paragraph, index) => (
                  <p key={index} className="font-reading text-base leading-relaxed sm:text-lg">{paragraph}</p>
                )) : (
                  <p className="text-sm text-[var(--color-text-muted)]">O texto desta passagem está disponível na edição litúrgica da CNBB.</p>
                )}
              </div>
            ))}
          </section>
        ))}
        <section id="homilia" aria-labelledby="homilia-titulo" className="scroll-mt-24 space-y-3 py-5 sm:py-7">
          <h2 id="homilia-titulo" className="font-editorial text-2xl font-semibold">Homilia e reflexão</h2>
          {reflection && <p className="font-reading text-base leading-relaxed sm:text-lg">{reflection}</p>}
          {commentary && (
            <figure className="space-y-2">
              <blockquote className="font-reading text-base leading-relaxed sm:text-lg">“{commentary.excerpt}”</blockquote>
              <figcaption className="text-sm text-[var(--color-text-muted)]">{commentary.attribution} · Trecho publicado pelo Vatican News</figcaption>
            </figure>
          )}
          <a href={vaticanUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm underline underline-offset-4">
            Ver o comentário do dia no Vatican News <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </section>
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
        Os textos para meditação seguem a{" "}
        <a href="https://ebible.org/details.php?id=porbrbsl" target="_blank" rel="noreferrer" className="underline">Bíblia Portuguesa Mundial</a>{" "}
        (domínio público). Consulte a{" "}
        <a href="https://liturgiadiaria.cnbb.org.br/" target="_blank" rel="noreferrer" className="underline">edição litúrgica da CNBB</a>{" "}
        para a redação proclamada na Missa.
      </p>

      {/* Links úteis de continuidade */}
      <footer className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/biblioteca/DOC-0099"
          className="veritas-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
        >
          <BookOpen className="h-4 w-4" />
          <span>Bíblia Sagrada no Acervo Veritas</span>
        </Link>

        <Link
          href={`/liturgia?data=${tomorrowIso}`}
          className="veritas-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs"
        >
          <span>Ver as leituras de amanhã</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </footer>
    </div>
  );
}
