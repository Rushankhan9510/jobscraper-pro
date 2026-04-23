// AdminLogs.jsx
import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import Layout from "../components/Layout";
import { adminAPI } from "../api";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";

export function AdminLogs() {
  const [logs, setLogs]   = useState([]);
  const [loading, setLoad]= useState(true);

  useEffect(() => {
    adminAPI.logs(100)
      .then((r) => setLogs(r.data))
      .catch(() => toast.error("Failed to load logs"))
      .finally(() => setLoad(false));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Scraping Logs</h1>
      {loading ? (
        <div className="card p-5 animate-pulse h-64" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-left">
                {["Source","Keyword","Found","Added","Status","Started","Duration"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs text-slate-500 uppercase tracking-wider font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const duration = log.finished_at
                  ? `${((new Date(log.finished_at) - new Date(log.started_at)) / 1000).toFixed(1)}s`
                  : "—";
                return (
                  <tr key={log.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-medium text-slate-300">{log.source}</td>
                    <td className="px-4 py-3 text-slate-400">{log.keyword}</td>
                    <td className="px-4 py-3 text-slate-400">{log.jobs_found}</td>
                    <td className="px-4 py-3 text-slate-400">{log.jobs_added}</td>
                    <td className="px-4 py-3">
                      <span className={clsx(
                        "flex items-center gap-1.5 w-fit text-xs font-medium",
                        log.status === "success" ? "text-emerald-400" : "text-red-400"
                      )}>
                        {log.status === "success"
                          ? <CheckCircle size={13} />
                          : <XCircle size={13} />
                        }
                        {log.status}
                      </span>
                      {log.error_msg && (
                        <p className="text-xs text-red-400/70 mt-0.5 truncate max-w-[200px]" title={log.error_msg}>
                          {log.error_msg}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {formatDistanceToNow(new Date(log.started_at), { addSuffix: true })}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{duration}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {logs.length === 0 && (
            <div className="text-center py-12 text-slate-500">No logs yet.</div>
          )}
        </div>
      )}
    </Layout>
  );
}

// AdminJobs.jsx
export function AdminJobs() {
  const [data, setData]   = useState({ jobs: [], total: 0, page: 1 });
  const [loading, setLoad]= useState(true);

  const fetchJobs = (page = 1) => {
    setLoad(true);
    adminAPI.jobs(page)
      .then((r) => setData({ ...r.data, page }))
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoad(false));
  };

  useEffect(() => fetchJobs(), []);

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">All Jobs</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data.total.toLocaleString()} total</p>
        </div>
      </div>
      {loading ? (
        <div className="card p-5 animate-pulse h-64" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-left">
                {["#","Title","Company","Platform","Location","Scraped"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs text-slate-500 uppercase tracking-wider font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.jobs.map((job) => (
                <tr key={job.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                  <td className="px-4 py-2.5 text-slate-600 text-xs">{job.id}</td>
                  <td className="px-4 py-2.5 text-slate-300 max-w-[220px] truncate">{job.title}</td>
                  <td className="px-4 py-2.5 text-slate-400 max-w-[160px] truncate">{job.company}</td>
                  <td className="px-4 py-2.5">
                    <span className={clsx(
                      "badge border text-[10px]",
                      job.platform === "LinkedIn"
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    )}>
                      {job.platform}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 text-xs">{job.location}</td>
                  <td className="px-4 py-2.5 text-slate-600 text-xs">
                    {job.scraped_at ? new Date(job.scraped_at).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
