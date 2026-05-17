export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split("-");
  return `${parseInt(d)}. ${parseInt(m)}. ${y}`;
}

export function formatTime(isoDateTime) {
  const date = new Date(isoDateTime);
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export const CATEGORY_STYLES = {
  "Výborný":  { bg: "bg-emerald-50", border: "border-emerald-200", dot: "bg-emerald-500", bar: "bg-emerald-500", text: "text-emerald-700" },
  "Dobrý":    { bg: "bg-blue-50",    border: "border-blue-200",    dot: "bg-blue-500",    bar: "bg-blue-500",    text: "text-blue-700" },
  "Průměrný": { bg: "bg-amber-50",   border: "border-amber-200",   dot: "bg-amber-400",   bar: "bg-amber-400",   text: "text-amber-700" },
  "Špatný":   { bg: "bg-rose-50",    border: "border-rose-200",    dot: "bg-rose-500",    bar: "bg-rose-500",    text: "text-rose-700" },
};
