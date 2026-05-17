import { useState, useEffect } from "react";
import Header from "../components/Header";
import { listSleepRecords, listCategories } from "../api/client";
import { formatDuration, CATEGORY_STYLES } from "../utils/format";

// Mala komponenta pro jednu statistickou kartu.
function StatCard({ label, value, hint }) {
  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-sm">
      <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">
        {label}
      </div>
      <div className="text-3xl font-semibold text-slate-900 mt-1">{value}</div>
      {hint && <div className="text-xs text-slate-400 mt-1">{hint}</div>}
    </div>
  );
}

// Radek s kategorii a progress barem.
function CategoryRow({ name, count, total, style }) {
  // Procento z celku, zaokrouhleno.
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${style.bar}`}></span>
          <span className="text-sm font-medium text-slate-700">{name}</span>
        </div>
        <span className="text-sm text-slate-500">
          {count}x <span className="text-slate-300">·</span> {percent}%
        </span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${style.bar} rounded-full transition-all`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>
    </div>
  );
}

function Stats() {
  const [records, setRecords] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [r, c] = await Promise.all([
          listSleepRecords(),
          listCategories(),
        ]);
        setRecords(r);
        setCategories(c);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <Header />

      {loading && (
        <div className="border border-slate-200 rounded-2xl bg-white p-10 text-center text-slate-400 shadow-sm">
          Načítám...
        </div>
      )}

      {error && (
        <div className="border border-rose-200 rounded-2xl bg-rose-50 p-10 text-center text-rose-600 shadow-sm">
          Chyba: {error}
        </div>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="border border-slate-200 rounded-2xl bg-white p-10 text-center text-slate-400 shadow-sm">
          Žádné záznamy. Vrať se na Dashboard a vytvoř první záznam.
        </div>
      )}

      {!loading && !error && records.length > 0 && (
        <StatsContent records={records} categories={categories} />
      )}
    </div>
  );
}

// Samostatna komponenta pro pripad, kdy uz mame data.
// Diky tomu nemusi se Stats() starat o vypocty pri loading/error stavech.
function StatsContent({ records, categories }) {
  const total = records.length;
  const durations = records.map((r) => r.duration);
  const sum = durations.reduce((s, d) => s + d, 0);
  const avg = Math.round(sum / total);
  const min = Math.min(...durations);
  const max = Math.max(...durations);

  // Pocet zaznamu v jednotlivych kategoriich.
  const countByCategoryId = {};
  for (const r of records) {
    countByCategoryId[r.categoryId] = (countByCategoryId[r.categoryId] || 0) + 1;
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">Statistiky spánku</h1>

      {/* Ctyri karty s klicovymi cisly */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Celkem záznamů" value={total} />
        <StatCard label="Průměrná délka" value={formatDuration(avg)} />
        <StatCard label="Nejkratší" value={formatDuration(min)} />
        <StatCard label="Nejdelší" value={formatDuration(max)} />
      </div>

      {/* Rozpad podle kategorii */}
      <div className="border border-slate-200 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
          Rozdělení podle kvality
        </h2>
        <div className="space-y-4">
          {categories.map((cat) => {
            const style = CATEGORY_STYLES[cat.name];
            const count = countByCategoryId[cat.id] || 0;
            return (
              <CategoryRow
                key={cat.id}
                name={cat.name}
                count={count}
                total={total}
                style={style}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

export default Stats;
