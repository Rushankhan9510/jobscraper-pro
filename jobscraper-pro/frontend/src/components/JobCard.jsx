import { MapPin, Briefcase, DollarSign, Calendar, ExternalLink, Bookmark, BookmarkCheck, Building2 } from "lucide-react";
import { useState } from "react";
import { jobsAPI } from "../api";
import toast from "react-hot-toast";
import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

const PLATFORM_STYLES = {
  LinkedIn: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Naukri:   "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export default function JobCard({ job, onSaveToggle }) {
  const [saving, setSaving]   = useState(false);
  const [saved,  setSaved]    = useState(job.is_saved);
  const navigate              = useNavigate();

  const handleSave = async (e) => {
    e.stopPropagation();
    setSaving(true);
    try {
      const res = await jobsAPI.toggleSave(job.id);
      setSaved(res.data.saved);
      toast.success(res.data.message);
      onSaveToggle?.(job.id, res.data.saved);
    } catch {
      toast.error("Failed to update saved status");
    } finally {
      setSaving(false);
    }
  };

  const postedAgo = (() => {
    try {
      const d = new Date(job.posted_date || job.scraped_at);
      return isNaN(d) ? "Recently" : formatDistanceToNow(d, { addSuffix: true });
    } catch {
      return "Recently";
    }
  })();

  return (
    <div
      className="card p-5 hover:border-slate-600 hover:shadow-xl hover:shadow-black/30 transition-all duration-200 cursor-pointer group animate-slide-up"
      onClick={() => navigate(`/job/${job.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-100 text-sm leading-snug group-hover:text-sky-400 transition-colors line-clamp-2">
            {job.title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            <Building2 size={12} className="text-slate-500 shrink-0" />
            <span className="text-xs text-slate-400 truncate">{job.company}</span>
          </div>
        </div>

        {/* Platform badge */}
        <span className={clsx(
          "badge border shrink-0 text-[10px]",
          PLATFORM_STYLES[job.platform] || "bg-slate-700 text-slate-400 border-slate-600"
        )}>
          {job.platform}
        </span>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4">
        {job.location && (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={11} />
            <span className="truncate max-w-[140px]">{job.location}</span>
          </div>
        )}
        {job.experience && job.experience !== "N/A" && (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Briefcase size={11} />
            <span>{job.experience}</span>
          </div>
        )}
        {job.salary && job.salary !== "Not Disclosed" && (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <DollarSign size={11} />
            <span className="truncate max-w-[120px]">{job.salary}</span>
          </div>
        )}
        <div className="flex items-center gap-1 text-xs text-slate-600">
          <Calendar size={11} />
          <span>{postedAgo}</span>
        </div>
      </div>

      {/* Skills chips */}
      {job.skills && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills
            .split(/[,|]/)
            .slice(0, 4)
            .map((s, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] text-slate-400"
              >
                {s.trim()}
              </span>
            ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-700/50">
        <a
          href={job.apply_link}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="btn-green flex items-center gap-1.5 text-xs px-3 py-1.5"
        >
          <ExternalLink size={13} />
          Apply Now
        </a>

        <button
          onClick={handleSave}
          disabled={saving}
          className={clsx(
            "btn-yellow flex items-center gap-1.5 text-xs px-3 py-1.5",
            saved && "!bg-amber-400"
          )}
        >
          {saved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
}
