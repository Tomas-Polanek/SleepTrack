import { useState } from "react";
import { formatDuration, CATEGORY_STYLES } from "../utils/format";

const WEEKDAYS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
const MONTHS = [
  "Leden", "Únor", "Březen", "Duben", "Květen", "Červen",
  "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec",
];

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;

  const days = [];
  for (let i = 0; i < 42; i++) {
    const date = new Date(year, month, i - offset + 1);
    days.push({
      date,
      isCurrentMonth: date.getMonth() === month,
      isToday: isSameDay(date, new Date()),
    });
  }
  return days;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}


function Calendar({ records, categories, onRecordClick, onEmptyDayClick }) {
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const days = buildMonthGrid(year, month);

  const recordByDate = {};
  for (const r of records) recordByDate[r.date] = r;
  const categoryById = {};
  for (const c of categories) categoryById[c.id] = c;

  function prevMonth() {
    setViewDate(new Date(year, month - 1, 1));
  }
  function nextMonth() {
    setViewDate(new Date(year, month + 1, 1));
  }

  function handleDayClick(day, record) {
    if (record) onRecordClick?.(record);
    else onEmptyDayClick?.(formatDateKey(day.date));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prevMonth}
          className="w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-50"
          aria-label="Předchozí měsíc"
        >
          ‹
        </button>
        <h2 className="text-lg font-medium">
          {MONTHS[month]} {year}
        </h2>
        <button
          type="button"
          onClick={nextMonth}
          className="w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-50"
          aria-label="Další měsíc"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-xs text-slate-400 font-medium py-2"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const key = formatDateKey(day.date);
          const record = recordByDate[key];
          const category = record ? categoryById[record.categoryId] : null;
          const style = category ? CATEGORY_STYLES[category.name] : null;

          const baseClasses =
            "min-h-[88px] rounded-lg border text-left flex flex-col p-2 transition ";
          const stateClasses = style
            ? `${style.bg} ${style.border} hover:brightness-95 `
            : day.isCurrentMonth
            ? "border-slate-200 hover:bg-slate-50 "
            : "border-transparent ";
          const dayNumberClasses =
            "text-xs " +
            (day.isCurrentMonth ? "text-slate-700 " : "text-slate-300 ") +
            (day.isToday ? "font-bold " : "");

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleDayClick(day, record)}
              className={baseClasses + stateClasses}
            >
              <span className={dayNumberClasses}>{day.date.getDate()}</span>

              {record && (
                <>
                  <span className="text-sm font-semibold text-slate-800 mt-1">
                    {formatDuration(record.duration)}
                  </span>
                  <div className="flex items-center gap-1 mt-auto">
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}></span>
                    <span className="text-[11px] text-slate-600">
                      {category.name}
                    </span>
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Legenda kategorii */}
      <div className="flex flex-wrap items-center gap-3 mt-6 text-xs text-slate-500">
        {Object.entries(CATEGORY_STYLES).map(([name, style]) => (
          <div key={name} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${style.dot}`}></span>
            <span>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Calendar;
