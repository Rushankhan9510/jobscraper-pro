import clsx from "clsx";

export default function StatCard({ label, value, icon: Icon, color = "sky", sub }) {
  const colors = {
    sky:     "bg-sky-500/10 text-sky-400 border-sky-500/20",
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    amber:   "bg-amber-500/10 text-amber-400 border-amber-500/20",
    red:     "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
        <div className={clsx("p-2 rounded-lg border", colors[color])}>
          <Icon size={15} />
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-100">{value?.toLocaleString() ?? "—"}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
