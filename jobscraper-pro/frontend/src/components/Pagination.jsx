import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";

export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;

  const range = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) {
    range.push(i);
  }

  return (
    <div className="flex items-center justify-center gap-1 mt-8">
      <button
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronLeft size={16} />
      </button>

      {range[0] > 1 && (
        <>
          <PageBtn n={1} active={page === 1} onClick={() => onPage(1)} />
          {range[0] > 2 && <span className="text-slate-600 px-1">…</span>}
        </>
      )}

      {range.map((n) => (
        <PageBtn key={n} n={n} active={page === n} onClick={() => onPage(n)} />
      ))}

      {range[range.length - 1] < pages && (
        <>
          {range[range.length - 1] < pages - 1 && <span className="text-slate-600 px-1">…</span>}
          <PageBtn n={pages} active={page === pages} onClick={() => onPage(pages)} />
        </>
      )}

      <button
        onClick={() => onPage(page + 1)}
        disabled={page === pages}
        className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function PageBtn({ n, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "w-9 h-9 rounded-lg text-sm font-medium transition-all",
        active
          ? "bg-sky-500 text-white"
          : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
      )}
    >
      {n}
    </button>
  );
}
