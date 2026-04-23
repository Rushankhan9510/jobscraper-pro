import { useState, useEffect } from "react";
import { ToggleLeft, ToggleRight, Plus, Wifi } from "lucide-react";
import Layout from "../components/Layout";
import { adminAPI } from "../api";
import toast from "react-hot-toast";

export default function AdminSources() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = () => {
    adminAPI.stats()
      .then((r) => setStats(r.data))
      .catch(() => toast.error("Failed to load sources"))
      .finally(() => setLoading(false));
  };

  useEffect(fetchStats, []);

  const handleToggle = async (name, currentState) => {
    try {
      await adminAPI.toggleSource({ name, is_enabled: !currentState });
      toast.success(`${name} ${currentState ? "disabled" : "enabled"}`);
      fetchStats();
    } catch {
      toast.error("Failed to toggle source");
    }
  };

  const sources = stats?.sources || [];

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Scraper Sources</h1>
          <p className="text-sm text-slate-500 mt-0.5">Enable or disable job scraping platforms</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="card p-5 h-20 animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-3 max-w-xl">
          {sources.map((source) => (
            <div key={source.name} className="card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  source.is_enabled
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-slate-700 text-slate-500"
                }`}>
                  <Wifi size={18} />
                </div>
                <div>
                  <p className="font-semibold text-slate-200">{source.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {source.is_enabled
                      ? "✓ Active — will be scraped on next run"
                      : "✗ Disabled — skipped during scraping"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(source.name, source.is_enabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  source.is_enabled ? "bg-sky-500" : "bg-slate-700"
                }`}
              >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                  source.is_enabled ? "translate-x-6" : "translate-x-1"
                }`} />
              </button>
            </div>
          ))}

          <div className="card p-5 border-dashed border-slate-700 flex items-center gap-3 opacity-50">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
              <Plus size={18} className="text-slate-500" />
            </div>
            <div>
              <p className="font-semibold text-slate-400">Internshala</p>
              <p className="text-xs text-slate-600">Coming soon</p>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
