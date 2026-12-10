import type { DailyTriadBundle } from "@/types/veritas";
import {
  getAllCuriosities,
  getAllDailyPrayers,
  getAllStudies,
  getAnnualPlan,
  getSaintOfTheDay,
} from "@/repositories/research-repository";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";
import {
  getDatePartsInTimezone,
  getDayOfYear,
  parseIsoDateParts,
  shiftIsoDate,
} from "@/lib/utils";

/**
 * Resolve deterministicamente a Formação Diária para uma data (fuso America/Fortaleza).
 * Garante o mesmo conteúdo durante todo o dia em qualquer dispositivo, sem IA em tempo real.
 */
export function resolveDailyFormation(
  dateInput?: string | Date,
  timeZone: string = process.env.APP_TIMEZONE || "America/Fortaleza"
): DailyTriadBundle {
  let year: number;
  let month: number;
  let day: number;
  let dateIso: string;

  if (typeof dateInput === "string") {
    const parsed = parseIsoDateParts(dateInput);
    if (parsed) {
      ({ year, month, day } = parsed);
      dateIso = dateInput;
    } else {
      const now = getDatePartsInTimezone(new Date(), timeZone);
      ({ year, month, day } = now);
      dateIso = now.iso;
    }
  } else {
    const parts = getDatePartsInTimezone(dateInput ?? new Date(), timeZone);
    ({ year, month, day } = parts);
    dateIso = parts.iso;
  }

  const dayOfYear = getDayOfYear(year, month, day);
  const annual = getAnnualPlan();
  const schedule = annual.verified_triad_schedule;
  const totalAvailableDays = schedule.length;

  // Mapeia dia 366 (ano bissexto) deterministicamente para o último dia verificado sem erro
  const slotIndex = (dayOfYear - 1) % totalAvailableDays;
  const slot = schedule[slotIndex];

  const curiosities = getAllCuriosities();
  const studies = getAllStudies();
  const dailyPrayers = getAllDailyPrayers();

  const curiosity =
    curiosities.find((c) => c.curiosity_id === slot.curiosity_id) ??
    curiosities[0];
  const study =
    studies.find((s) => s.study_id === slot.study_id) ?? studies[0];
  const dailyPrayer =
    dailyPrayers.find((p) => p.daily_prayer_id === slot.daily_prayer_id) ??
    dailyPrayers[0];

  const liturgy = resolveLiturgicalDay(dateIso, timeZone);
  const saintOfTheDay = getSaintOfTheDay(month, day, dayOfYear);

  return {
    dateIso,
    dayOfYear,
    totalAvailableDays,
    liturgy,
    curiosity,
    study,
    dailyPrayer,
    saintOfTheDay,
  };
}

export function getRecentDailyFormationsHistory(
  anchorDateIso: string,
  daysCount: number = 7
): Array<{
  dateIso: string;
  formattedDate: string;
  seasonName: string;
  curiosityTitle: string;
  studyTitle: string;
  prayerTitle: string;
}> {
  const items = [];
  for (let offset = 1; offset <= daysCount; offset++) {
    const targetIso = shiftIsoDate(anchorDateIso, -offset);
    const bundle = resolveDailyFormation(targetIso);
    items.push({
      dateIso: bundle.dateIso,
      formattedDate: bundle.liturgy.formattedDate,
      seasonName: bundle.liturgy.seasonName,
      curiosityTitle: bundle.curiosity.title,
      studyTitle: bundle.study.title,
      prayerTitle: bundle.dailyPrayer.title,
    });
  }
  return items;
}
