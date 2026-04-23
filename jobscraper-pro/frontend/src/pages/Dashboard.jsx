import { useState, useEffect, useCallback } from "react";
import { Briefcase, Download, FileText } from "lucide-react";
import Layout from "../components/Layout";
import SearchBar from "../components/SearchBar";
import JobCard from "../components/JobCard";
import Pagination from "../components/Pagination";
import { jobsAPI, exportAPI, downloadBlob } from "../api";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [jobs, setJobs]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});
  const [exporting, setExport]= useState(false);

  const fetchJobs = useCallback(async (f = filters, p = page) => {
    setLoading(true);
    try {
      const res = await jobsAPI.list({ ...f, page: p, limit: 20 });
      setJobs(res.data.jobs);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchJobs(filters, page); }, [page]); // eslint-disable-line

  const handleSearch = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
    fetchJobs(newFilters, 1);
  };

  const handlePageChange = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExport = async (type) => {
    setExport(true);
    try {
      const fn   = type === "excel" ? exportAPI.excel : exportAPI.csv;
      const ext  = type === "excel" ? "xlsx" : "csv";
      const res  = await fn({ ...filters });
      downloadBlob(res, `jobs_export.${ext}`);
      toast.success(`Exported as .${ext}`);
    } catch {
      toast.error("Export failed");
    } finally {
      setExport(false);
    }
  };

  return (
    <Layout>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Job Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {loading ? "Searching…" : `${total.toLocaleString()} jobs found`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleExport("excel")}
            disabled={exporting}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Download size={15} />
            Excel
          </button>
          <button
            onClick={() => handleExport("csv")}
            disabled={exporting}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <FileText size={15} />
            CSV
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="card p-4 mb-6">
        <SearchBar onSearch={handleSearch} loading={loading} />
      </div>

      {/* Job grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-slate-700 rounded w-3/4 mb-3" />
              <div className="h-3 bg-slate-700 rounded w-1/2 mb-4" />
              <div className="h-3 bg-slate-700 rounded w-full mb-2" />
              <div className="h-3 bg-slate-700 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
            <Briefcase size={28} className="text-slate-600" />
          </div>
          <h3 className="text-slate-300 font-semibold text-lg mb-1">No jobs found</h3>
          <p className="text-slate-500 text-sm max-w-sm">
            Try different keywords or location. New jobs are scraped daily.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSaveToggle={(id, saved) =>
                  setJobs((prev) =>
                    prev.map((j) => (j.id === id ? { ...j, is_saved: saved } : j))
                  )
                }
              />
            ))}
          </div>
          <Pagination page={page} pages={pages} onPage={handlePageChange} />
        </>
      )}
    </Layout>
  );
}
