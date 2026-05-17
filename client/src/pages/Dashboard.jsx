import { useState, useEffect } from "react";
import Header from "../components/Header";
import Calendar from "../components/Calendar";
import RecordDetailModal from "../components/RecordDetailModal";
import SleepRecordFormModal from "../components/SleepRecordFormModal";
import ConfirmModal from "../components/ConfirmModal";
import {
  listSleepRecords,
  listCategories,
  deleteSleepRecord,
} from "../api/client";

function Dashboard() {
  const [records, setRecords] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal: detail zaznamu
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Modal: novy/editace zaznamu (jediny modal, dva rezimy)
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialDate, setFormInitialDate] = useState(null);
  const [formEditRecord, setFormEditRecord] = useState(null);

  // Modal: potvrzeni smazani
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [recordsData, categoriesData] = await Promise.all([
        listSleepRecords(),
        listCategories(),
      ]);
      setRecords(recordsData);
      setCategories(categoriesData);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleRecordClick(record) {
    setSelectedRecord(record);
  }

  function handleEmptyDayClick(dateKey) {
    setFormEditRecord(null);
    setFormInitialDate(dateKey);
    setFormOpen(true);
  }

  function handleNewRecordClick() {
    setFormEditRecord(null);
    setFormInitialDate(null);
    setFormOpen(true);
  }

  // Klik "Upravit" v detailu -> zavrit detail, otevrit form v edit modu
  function handleEdit() {
    if (!selectedRecord) return;
    setFormEditRecord(selectedRecord);
    setFormInitialDate(null);
    setFormOpen(true);
    setSelectedRecord(null);
  }

  function handleDelete() {
    setConfirmDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!selectedRecord) return;
    try {
      await deleteSleepRecord(selectedRecord.id);
      setConfirmDeleteOpen(false);
      setSelectedRecord(null);
      await loadData();
    } catch (e) {
      alert("Chyba při mazání: " + e.message);
    }
  }

  const selectedCategory = selectedRecord
    ? categories.find((c) => c.id === selectedRecord.categoryId)
    : null;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <Header>
        <button
          type="button"
          onClick={handleNewRecordClick}
          className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
        >
          + Nový záznam
        </button>
      </Header>

      <main className="border border-slate-200 rounded-2xl bg-white p-6 shadow-sm">
        {loading && <p className="text-center text-slate-400 py-10">Načítám...</p>}
        {error && (
          <p className="text-center text-rose-500 py-10">Chyba: {error}</p>
        )}
        {!loading && !error && (
          <Calendar
            records={records}
            categories={categories}
            onRecordClick={handleRecordClick}
            onEmptyDayClick={handleEmptyDayClick}
          />
        )}
      </main>

      <RecordDetailModal
        open={selectedRecord !== null}
        record={selectedRecord}
        category={selectedCategory}
        onClose={() => setSelectedRecord(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <SleepRecordFormModal
        open={formOpen}
        record={formEditRecord}
        initialDate={formInitialDate}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSuccess={loadData}
      />

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Smazat záznam?"
        message="Tato akce je nevratná."
        confirmLabel="Smazat"
        cancelLabel="Zrušit"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}

export default Dashboard;
