// Toutes les expositions démarrent un lundi et finissent le dimanche suivant.

export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0 = dimanche
  const diff = day === 0 ? -6 : 1 - day; // ramène au lundi
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + diff);
  return d;
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

// Génère les N prochaines semaines (lundi -> dimanche) à partir d'aujourd'hui,
// en excluant la semaine en cours si elle a déjà commencé.
export function nextWeeks(count: number, fromNextWeek = true): { start: string; end: string }[] {
  const today = new Date();
  let cursor = startOfWeek(today);
  if (fromNextWeek) cursor = addWeeks(cursor, 1);

  const weeks: { start: string; end: string }[] = [];
  for (let i = 0; i < count; i++) {
    const start = addWeeks(cursor, i);
    const end = addDays(start, 6);
    weeks.push({ start: toISODate(start), end: toISODate(end) });
  }
  return weeks;
}

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
});
const dateFormatterYear = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatWeekRange(startISO: string, endISO: string): string {
  const start = new Date(startISO + "T00:00:00");
  const end = new Date(endISO + "T00:00:00");
  const sameMonth = start.getMonth() === end.getMonth();
  const startStr = sameMonth
    ? new Intl.DateTimeFormat("fr-FR", { day: "numeric" }).format(start)
    : dateFormatter.format(start);
  const endStr = dateFormatterYear.format(end);
  return `${startStr} – ${endStr}`;
}

export function weekNumber(startISO: string): number {
  const d = new Date(startISO + "T00:00:00");
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const days = Math.floor((d.getTime() - oneJan.getTime()) / 86400000);
  return Math.ceil((days + oneJan.getDay() + 1) / 7);
}

export function todayISO(): string {
  return toISODate(new Date());
}
