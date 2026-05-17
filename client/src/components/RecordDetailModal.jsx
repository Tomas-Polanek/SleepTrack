import Modal from "./Modal";
import { formatDate, formatTime, formatDuration } from "../utils/format";

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-right">{value}</span>
    </div>
  );
}

function RecordDetailModal({ open, record, category, onClose, onEdit, onDelete }) {
  if (!record) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Detail záznamu</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 text-xl leading-none"
            aria-label="Zavřít"
          >
            ✕
          </button>
        </div>

        <div className="space-y-0 mb-6">
          <Row label="Datum" value={formatDate(record.date)} />
          <Row label="Čas usnutí" value={formatTime(record.sleepStartTime)} />
          <Row label="Čas probuzení" value={formatTime(record.sleepEndTime)} />
          <Row label="Délka spánku" value={formatDuration(record.duration)} />
          <Row label="Kategorie" value={category?.name || "—"} />
          {record.note && <Row label="Poznámka" value={record.note} />}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onDelete}
            className="flex-1 border border-rose-200 text-rose-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-rose-50 transition"
          >
            Smazat
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
          >
            Upravit
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default RecordDetailModal;
