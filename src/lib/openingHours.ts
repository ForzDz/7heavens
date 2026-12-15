import { site } from "@/config/site";

/** Durée entre deux créneaux proposés. */
const STEP_MINUTES = 30;
/** Dernier créneau : une heure avant la fermeture. */
const LAST_SLOT_BEFORE_CLOSING = 60;
/** Délai minimum avant un créneau le jour même. */
const SAME_DAY_NOTICE = 60;

/** "12h00" → 720 (minutes depuis minuit). */
const toMinutes = (time: string) => {
  const [hours, minutes] = time.split("h").map(Number);
  return hours * 60 + minutes;
};

const toLabel = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Horaires du jour (site.hours commence le lundi, Date.getDay() le dimanche). */
const hoursOf = (date: Date) => site.hours[(date.getDay() + 6) % 7];

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/**
 * Créneaux de réservation d'une date, calculés depuis les horaires de site.ts :
 * toutes les 30 min de l'ouverture à la fermeture moins 1 h ; le jour même, seulement
 * à partir de maintenant + 1 h. Un jour sans horaire lisible n'a aucun créneau.
 */
export function reservationSlots(date: Date, now = new Date()): string[] {
  const times = hoursOf(date)?.time.match(/\d{1,2}h\d{2}/g);
  if (!times || times.length !== 2) return [];
  const [opens, closes] = times.map(toMinutes);
  const earliest = isSameDay(date, now) ? now.getHours() * 60 + now.getMinutes() + SAME_DAY_NOTICE : 0;

  const slots: string[] = [];
  for (let minutes = opens; minutes <= closes - LAST_SLOT_BEFORE_CLOSING; minutes += STEP_MINUTES) {
    if (minutes >= earliest) slots.push(toLabel(minutes));
  }
  return slots;
}

/** Horaires affichés pour une date, ex. "18h00 - 23h00". */
export const openingTimeOf = (date: Date) => hoursOf(date)?.time ?? "";
