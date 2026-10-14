/* Dates du lieu, toujours lues dans le fuseau de Cotonou. */

const TZ = "Africa/Porto-Novo";

const day = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TZ,
});

const shortDay = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TZ,
});

const clock = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  timeZone: TZ,
});

/* La date d'une dépêche : « 3 octobre 2026 ». Le jour de la semaine n'a
   rien à faire dans une une — c'est le quantième qui compte. */
const calendar = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TZ,
});

export const longDate = (iso: string) => capitalize(day.format(new Date(iso)));
export const calendarDate = (iso: string) => capitalize(calendar.format(new Date(iso)));
export const compactDate = (iso: string) => capitalize(shortDay.format(new Date(iso)));
export const time = (iso: string) => clock.format(new Date(iso)).replace(":00", "");

export function timeRange(startIso: string, endIso: string) {
  const start = time(startIso);
  const end = time(endIso);
  /* Minuit se lit « 00 h » en français : une soirée qui finit là ne ferme
     pas à minuit pile, elle s'arrête quand le dernier groupe part. */
  return end.startsWith("00") ? `${start} — jusqu’au bout de la nuit` : `${start} — ${end}`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/* Un événement reste affichable tant qu’il n’est pas terminé. */
export const isUpcoming = (iso: string, now = Date.now()) => new Date(iso).getTime() >= now;
