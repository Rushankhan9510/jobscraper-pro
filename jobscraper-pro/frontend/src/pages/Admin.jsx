import { useState, useEffect } from "react";
import { Briefcase, Users, CalendarCheck, AlertTriangle, Play, Loader } from "lucide-react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { adminAPI } from "../api";
import toast from "react-hot-toast";

const DEFAULT_KEYWORDS = ["devops", "python developer", "backend developer", "sre", "cloud engineer"];

export default function Admin() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [keywords, setKw]     = useState(DEFAULT_KEYWORDS.join(", "));
  const [location, setLoc]    = useState("Ahmedabad");

  const fetchStats = () => {
    adminAPI.stats()
      .then((r) => setStats(r.data))
      .catch(() => toast.error("Failed to load stats"))
      .finally(() => setLoading(false));
  };

  useEffect(fetchStats, []);

  const handleRunScraper = async () => {
    const kwList = keywords.split(",").map((k) => k.trim()).filter(Boolean);
    if (!kwList.length) { toast.error("Enter at least one keyword"); return; }
    setRunning(true);
    try {
      await adminAPI.runScraper({
        keywords: kwList,
        location,
        sources: stats?.sources
          ?.filter((s) => s.is_enabled)
          ?.map((s) => s.name) || ["naukri", "linkedin"],
      });
      toast.success("Scraper started in background! Refresh stats in a few minutes.");
    } catch {
      toast.error("Failed to start scraper");
    } finally {
      setRunning(false);
    }
  };

  const handleToggleSource = async (source) => {
    try {
      const current = stats.sources.find((s) => s.name === source);
      await adminAPI.toggleSource({ name: source, is_enabled: !current.is_enabled });
      toast.success(`${source} ${current.is_enabled ? "disabled" : "enabled"}`);
      fetchStats();
    } catch {
      toast.error("Failed to toggle source");
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Admin Dashboard</h1>

      {/* Stats grid */}
      {loading ? (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map((i) => <div key={i} className="card p-5 h-28 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Jobs"    value={stats?.total_jobs}     icon={Briefcase}     color="sky"     sub="All scraped listings" />
          <StatCard label="Total Users"   value={stats?.total_users}    icon={Users}         color="emerald" sub="Registered accounts" />
          <StatCard label="Jobs Today"    value={stats?.jobs_today}     icon={CalendarCheck} color="amber"   sub="Scraped today" />
          <StatCard label="Scrape Errors" value={stats?.scraping_errors}icon={AlertTriangle} color="red"     sub="Failed runs total" />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Manual scraper trigger */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Play size={15} className="text-sky-400" /> Run Scraper Manually
          </h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Keywords (comma-separated)</label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKw(e.target.value)}
                className="input text-sm"
                placeholder="python developer, devops, sre"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLoc(e.target.value)}
                className="input text-sm"
                placeholder="Ahmedabad"
              />
            </div>
            <button
              onClick={handleRunScraper}
              disabled={running}
              className="btn-primary flex items-center gap-2"
            >
              {running ? <Loader size={15} className="animate-spin" /> : <Play size={15} />}
              {running ? "Starting…" : "Run Scraper"}
            </button>
          </div>
        </div>

        {/* Source controls */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">Scraper Sources</h2>
          <div className="space-y-3">
            {stats?.sources?.map((source) => (
              <div key={source.name} className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-300">{source.label}</p>
                  <p className="text-xs text-slate-500">{source.name}</p>
                </div>
                <button
                  onClick={() => handleToggleSource(source.name)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    source.is_enabled ? "bg-sky-500" : "bg-slate-700"
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    source.is_enabled ? "translate-x-6" : "translate-x-1"
                  }`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
