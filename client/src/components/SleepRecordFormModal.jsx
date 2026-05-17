import { useState, useEffect } from "react";
import Modal from "./Modal";
import { createSleepRecord, updateSleepRecord } from "../api/client";
import { formatTime } from "../utils/format";

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function combineDateTime(dateStr, timeStr, addDay = false) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [h, min] = timeStr.split(":").map(Number);
  const dt = new Date(y, m - 1, d + (addDay ? 1 : 0), h, min);
  return dt.toISOString();
}

// Univerzalni modal pro vytvoreni i upravu zaznamu spanku.
// - record: null/undefined -> create rezim
// - record: existujici zaznam -> edit rezim (vyplnene hodnoty)
function SleepRecordFormModal({
  open,
  record,
  initialDate,
  categories,
  onClose,
  onSuccess,
}) {
  const isEdit = Boolean(record);

  const [date, setDate] = useState(todayISO());
  const [startTime, setStartTime] = useState("23:00");
  const [endTime, setEndTime] = useState("07:00");
  const [categoryId, setCategoryId] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Pri kazdem otevreni nastavit hodnoty podle rezimu.
  useEffect(() => {
    if (!open) return;
    if (record) {
      // EDIT: predvyplnit existujici hodnoty
      setDate(record.date);
      setStartTime(formatTime(record.sleepStartTime));
      setEndTime(formatTime(record.sleepEndTime));
      setCategoryId(record.categoryId);
      setNote(record.note || "");
    } else {
      // CREATE: vychozi hodnoty
      setDate(initialDate || todayISO());
      setStartTime("23:00");
      setEndTime("07:00");
      setCategoryId(null);
      setNote("");
    }
    setError(null);
  }, [open, record, initialDate]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!categoryId) {
      setError("Vyberte kategorii kvality spánku");
      return;
    }

    const crossesMidnight = endTime <= startTime;

    const payload = {
      date,
      sleepStartTime: combineDateTime(date, startTime, false),
      sleepEndTime: combineDateTime(date, endTime, crossesMidnight),
      categoryId,
      note: note.trim(),
    };

    try {
      setSubmitting(true);
      setError(null);
      if (isEdit) {
        await updateSleepRecord({ id: record.id, ...payload });
      } else {
        await createSleepRecord(payload);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold">
            {isEdit ? "Upravit záznam" : "Nový záznam spánku"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 text-xl leading-none"
            aria-label="Zavřít"
          >
            ✕
          </button>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-slate-600 mb-1.5">Datum</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1.5">
              Čas usnutí
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1.5">
              Čas probuzení
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-slate-600 mb-1.5">
            Kategorie kvality spánku
          </label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((cat) => {
              const selected = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={
                    "px-2 py-2 rounded-lg border text-sm transition " +
                    (selected
                      ? "border-blue-600 bg-blue-600 text-white font-medium"
                      : "border-slate-200 bg-white text-slate-500 hover:border-blue-400")
                  }
                >
                  {cat.name} {selected && "✓"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-slate-600 mb-1.5">
            Poznámka (nepovinné)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Volný text..."
            rows={3}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none"
          />
        </div>

        {error && (
          <div className="mb-4 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 border border-slate-200 text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-50 transition disabled:opacity-50"
          >
            Zrušit
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 shadow-sm"
          >
            {submitting
              ? "Ukládám..."
              : isEdit
              ? "Uložit změny"
              : "Uložit záznam"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default SleepRecordFormModal;
