import Modal from "./Modal";

// Univerzalni potvrzovaci modal. Pouzitelny pro mazani, odhlaseni, atd.
function ConfirmModal({
  open,
  title = "Opravdu chceš pokračovat?",
  message,
  confirmLabel = "Potvrdit",
  cancelLabel = "Zrušit",
  danger = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel}>
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-2">{title}</h2>
        {message && (
          <p className="text-sm text-slate-600 mb-5">{message}</p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-slate-200 text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-50 transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={
              "flex-1 text-white text-sm font-medium px-4 py-2 rounded-lg transition shadow-sm " +
              (danger
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-blue-600 hover:bg-blue-700")
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
