import { useEffect } from "react";

// Univerzalni kontejner modalu. Renderuje se nad zbytek stranky.
// Klik mimo obsah nebo Escape ho zavre.
function Modal({ open, onClose, children }) {
  // Pri stisku Escape zavrit modal.
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    // Cleanup: odregistrovat listener pri zavreni modalu.
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export default Modal;
