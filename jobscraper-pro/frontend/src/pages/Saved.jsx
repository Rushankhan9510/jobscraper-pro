import { useState, useEffect } from "react";
import { Bookmark, Download, FileText } from "lucide-react";
import Layout from "../components/Layout";
import JobCard from "../components/JobCard";
import { jobsAPI, exportAPI, downloadBlob } from "../api";
import toast from "react-hot-toast";

export default function Saved() {
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsAPI.saved()
      .then((r) => setJobs(r.data))
      .catch(() => toast.error("Failed to load saved jobs"))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveToggle = (id, saved) => {
    if (!saved) setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  const handleExport = async (type) => {
    try {
      const fn  = type === "excel" ? exportAPI.excel : exportAPI.csv;
      const ext = type === "excel" ? "xlsx" : "csv";
      const res = await fn({ saved_only: true });
      downloadBlob(res, `saved_jobs.${ext}`);
      toast.success(`Exported as .${ext}`);
    } catch {
      toast.error("Export failed");
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Saved Jobs</h1>
          <p className="text-sm text-slate-500 mt-0.5">{jobs.length} job{jobs.length !== 1 ? "s" : ""} saved</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport("excel")} className="btn-secondary flex items-center gap-2 text-sm">
            <Download size={15} /> Excel
          </button>
          <button onClick={() => handleExport("csv")} className="btn-secondary flex items-center gap-2 text-sm">
            <FileText size={15} /> CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse h-48" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
            <Bookmark size={28} className="text-slate-600" />
          </div>
          <h3 className="text-slate-300 font-semibold text-lg mb-1">No saved jobs yet</h3>
          <p className="text-slate-500 text-sm">
            Click the Save button on any job card to bookmark it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onSaveToggle={handleSaveToggle} />
          ))}
        </div>
      )}
    </Layout>
  );
}
