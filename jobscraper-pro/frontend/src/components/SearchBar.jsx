import { useState } from "react";
import { Search, MapPin, Briefcase, SlidersHorizontal, X } from "lucide-react";

const EXPERIENCE_OPTIONS = [
  { value: "",    label: "Any Experience" },
  { value: "0-1", label: "0-1 Years" },
  { value: "1-3", label: "1-3 Years" },
  { value: "3-5", label: "3-5 Years" },
  { value: "5+",  label: "5+ Years" },
];

const JOB_TYPE_OPTIONS = [
  { value: "",         label: "Any Type" },
  { value: "Full-time",label: "Full-time" },
  { value: "Remote",   label: "Remote" },
  { value: "Hybrid",   label: "Hybrid" },
  { value: "Internship",label: "Internship" },
];

const PLATFORM_OPTIONS = [
  { value: "",         label: "All Platforms" },
  { value: "LinkedIn", label: "LinkedIn" },
  { value: "Naukri",   label: "Naukri" },
];

export default function SearchBar({ onSearch, loading }) {
  const [filters, setFilters]     = useState({
    keyword: "", location: "", experience: "", job_type: "", platform: "",
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const set = (key, val) => setFilters((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleClear = () => {
    const cleared = { keyword: "", location: "", experience: "", job_type: "", platform: "" };
    setFilters(cleared);
    onSearch(cleared);
  };

  const hasActive = Object.values(filters).some(Boolean);

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Main search row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => set("keyword", e.target.value)}
            placeholder="Job title, company, or keyword..."
            className="input pl-9"
          />
        </div>
        <div className="relative w-48">
          <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            type="text"
            value={filters.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Location"
            className="input pl-9"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary px-6">
          {loading ? (
            <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            "Search"
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`btn-secondary flex items-center gap-1.5 px-3 ${showAdvanced ? "border-sky-500 text-sky-400" : ""}`}
        >
          <SlidersHorizontal size={15} />
          Filters
        </button>
        {hasActive && (
          <button type="button" onClick={handleClear} className="text-slate-500 hover:text-red-400 transition-colors px-1">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="flex gap-3 flex-wrap animate-fade-in">
          <select
            value={filters.experience}
            onChange={(e) => set("experience", e.target.value)}
            className="input w-auto min-w-[160px]"
          >
            {EXPERIENCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={filters.job_type}
            onChange={(e) => set("job_type", e.target.value)}
            className="input w-auto min-w-[160px]"
          >
            {JOB_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={filters.platform}
            onChange={(e) => set("platform", e.target.value)}
            className="input w-auto min-w-[160px]"
          >
            {PLATFORM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      )}
    </form>
  );
}
