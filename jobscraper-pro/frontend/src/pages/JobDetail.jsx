import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, Briefcase, DollarSign, Calendar,
  ExternalLink, Bookmark, BookmarkCheck, Share2, Building2,
} from "lucide-react";
import Layout from "../components/Layout";
import { jobsAPI } from "../api";
import toast from "react-hot-toast";
import clsx from "clsx";
import { formatDistanceToNow } from "date-fns";

const PLATFORM_STYLES = {
  LinkedIn: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Naukri:   "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export default function JobDetail() {
  const { id }            = useParams();
  const navigate          = useNavigate();
  const [job, setJob]     = useState(null);
  const [loading, setLoad]= useState(true);
  const [saving, setSave] = useState(false);

  useEffect(() => {
    jobsAPI.get(id)
      .then((r) => setJob(r.data))
      .catch(() => toast.error("Job not found"))
      .finally(() => setLoad(false));
  }, [id]);

  const handleSave = async () => {
    setSave(true);
    try {
      const res = await jobsAPI.toggleSave(id);
      setJob((j) => ({ ...j, is_saved: res.data.saved }));
      toast.success(res.data.message);
    } catch {
      toast.error("Failed to update");
    } finally {
      setSave(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
  };

  if (loading) return (
    <Layout>
      <div className="animate-pulse space-y-4 max-w-3xl">
        <div className="h-8 bg-slate-800 rounded w-1/3" />
        <div className="card p-6 space-y-3">
          <div className="h-6 bg-slate-700 rounded w-2/3" />
          <div className="h-4 bg-slate-700 rounded w-1/2" />
          <div className="h-32 bg-slate-700 rounded" />
        </div>
      </div>
    </Layout>
  );

  if (!job) return (
    <Layout>
      <div className="text-center py-20 text-slate-500">Job not found.</div>
    </Layout>
  );

  const postedAgo = (() => {
    try {
      const d = new Date(job.posted_date || job.scraped_at);
      return isNaN(d) ? "Recently" : formatDistanceToNow(d, { addSuffix: true });
    } catch { return "Recently"; }
  })();

  return (
    <Layout>
      <div className="max-w-3xl">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 mb-5 transition-colors"
        >
          <ArrowLeft size={16} /> Back to results
        </button>

        {/* Main card */}
        <div className="card p-7 mb-4">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h1 className="text-xl font-bold text-slate-100 mb-1">{job.title}</h1>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Building2 size={14} />
                <span>{job.company}</span>
              </div>
            </div>
            <span className={clsx(
              "badge border text-xs shrink-0",
              PLATFORM_STYLES[job.platform] || "bg-slate-700 text-slate-400 border-slate-600"
            )}>
              {job.platform}
            </span>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { icon: MapPin,     label: "Location",   value: job.location },
              { icon: Briefcase,  label: "Experience", value: job.experience },
              { icon: DollarSign, label: "Salary",     value: job.salary },
              { icon: Calendar,   label: "Posted",     value: postedAgo },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-slate-900 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon size={12} className="text-slate-500" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wide">{label}</span>
                </div>
                <p className="text-sm text-slate-300 font-medium truncate">{value || "N/A"}</p>
              </div>
            ))}
          </div>

          {/* Skills */}
          {job.skills && (
            <div className="mb-6">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Skills & Tags</p>
              <div className="flex flex-wrap gap-2">
                {job.skills.split(/[,|]/).filter(Boolean).map((s, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium">
                    {s.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {job.description && (
            <div className="mb-6">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Job Description</p>
              <div className="bg-slate-900 rounded-lg p-4 text-sm text-slate-400 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
                {job.description}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-700">
            <a
              href={job.apply_link}
              target="_blank"
              rel="noreferrer"
              className="btn-green flex items-center gap-2"
            >
              <ExternalLink size={15} />
              Apply Now
            </a>
            <button
              onClick={handleSave}
              disabled={saving}
              className={clsx(
                "btn-yellow flex items-center gap-2",
                job.is_saved && "!bg-amber-400"
              )}
            >
              {job.is_saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              {job.is_saved ? "Saved" : "Save Job"}
            </button>
            <button onClick={handleShare} className="btn-secondary flex items-center gap-2">
              <Share2 size={15} />
              Share
            </button>
          </div>
        </div>

        {/* Scraped info */}
        <p className="text-xs text-slate-600 text-right">
          Scraped from {job.platform} • {new Date(job.scraped_at).toLocaleDateString()}
        </p>
      </div>
    </Layout>
  );
}
