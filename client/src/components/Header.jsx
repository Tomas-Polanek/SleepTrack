import { Link, useLocation } from "react-router-dom";

function Header({ children }) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <header className="border border-slate-200 rounded-2xl px-6 py-5 flex items-center justify-between bg-white shadow-sm">
      <Link to="/" className="flex items-center gap-2">
        <span className="text-2xl">🌙</span>
        <span className="text-2xl font-semibold">
          <span className="text-blue-600">Sleep</span>
          <span className="text-slate-400"> Track</span>
        </span>
      </Link>

      <div className="flex items-center gap-3">
        {isHome ? (
          <Link
            to="/stats"
            className="text-sm text-slate-600 hover:text-blue-600 px-3 py-2 transition"
          >
            Statistiky
          </Link>
        ) : (
          <Link
            to="/"
            className="text-sm font-medium text-slate-700 hover:text-blue-600 border border-slate-200 rounded-lg px-3 py-2 hover:border-blue-300 transition"
          >
            ← Kalendář
          </Link>
        )}
        {children}
      </div>
    </header>
  );
}

export default Header;
