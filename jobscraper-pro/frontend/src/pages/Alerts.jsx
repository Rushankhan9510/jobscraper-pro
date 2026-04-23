import { useState, useEffect } from "react";
import { Bell, Plus, Trash2, ToggleLeft, ToggleRight, MapPin, Briefcase } from "lucide-react";
import Layout from "../components/Layout";
import { alertsAPI } from "../api";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";

function AlertCard({ alert, onDelete, onToggle }) {
  return (
    <div className="card p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${alert.is_active ? "bg-sky-500/10 text-sky-400" : "bg-slate-700 text-slate-500"}`}>
        <Bell size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-200 text-sm">{alert.keyword}</p>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          {alert.location && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin size={11} /> {alert.location}
            </span>
          )}
          {alert.experience && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Briefcase size={11} /> {alert.experience}
            </span>
          )}
          {alert.last_sent && (
            <span className="text-xs text-slate-600">
              Last sent {formatDistanceToNow(new Date(alert.last_sent), { addSuffix: true })}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onToggle(alert.id)}
          className="text-slate-500 hover:text-sky-400 transition-colors"
          title={alert.is_active ? "Disable alert" : "Enable alert"}
        >
          {alert.is_active ? <ToggleRight size={22} className="text-sky-400" /> : <ToggleLeft size={22} />}
        </button>
        <button
          onClick={() => onDelete(alert.id)}
          className="text-slate-500 hover:text-red-400 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

export default function Alerts() {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState({ keyword: "", location: "", experience: "" });
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchAlerts = () => {
    alertsAPI.list()
      .then((r) => setAlerts(r.data))
      .catch(() => toast.error("Failed to load alerts"))
      .finally(() => setLoading(false));
  };

  useEffect(fetchAlerts, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.keyword.trim()) { toast.error("Keyword is required"); return; }
    setCreating(true);
    try {
      await alertsAPI.create(form);
      toast.success("Alert created! You'll get daily email notifications.");
      setForm({ keyword: "", location: "", experience: "" });
      setShowForm(false);
      fetchAlerts();
    } catch {
      toast.error("Failed to create alert");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await alertsAPI.delete(id);
      setAlerts((a) => a.filter((x) => x.id !== id));
      toast.success("Alert deleted");
    } catch {
      toast.error("Failed to delete alert");
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await alertsAPI.toggle(id);
      setAlerts((a) => a.map((x) => x.id === id ? { ...x, is_active: res.data.is_active } : x));
    } catch {
      toast.error("Failed to toggle alert");
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Job Alerts</h1>
          <p className="text-sm text-slate-500 mt-0.5">Get daily email notifications for new jobs</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Alert
        </button>
      </div>

      {/* Create alert form */}
      {showForm && (
        <div className="card p-5 mb-5 animate-fade-in">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Create Job Alert</h3>
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
            <input
              type="text"
              value={form.keyword}
              onChange={(e) => setForm((f) => ({ ...f, keyword: e.target.value }))}
              placeholder="Keyword (e.g. Python Developer)"
              className="input flex-1 min-w-[200px]"
              required
            />
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="Location (optional)"
              className="input w-44"
            />
            <select
              value={form.experience}
              onChange={(e) => setForm((f) => ({ ...f, experience: e.target.value }))}
              className="input w-40"
            >
              <option value="">Any Exp.</option>
              <option value="0-1">0-1 Years</option>
              <option value="1-3">1-3 Years</option>
              <option value="3-5">3-5 Years</option>
              <option value="5+">5+ Years</option>
            </select>
            <button type="submit" disabled={creating} className="btn-primary">
              {creating ? "Creating…" : "Create Alert"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Alert list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="card p-4 h-16 animate-pulse" />)}
        </div>
      ) : alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
            <Bell size={28} className="text-slate-600" />
          </div>
          <h3 className="text-slate-300 font-semibold text-lg mb-1">No alerts yet</h3>
          <p className="text-slate-500 text-sm mb-4">Create an alert to get daily email notifications.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <Plus size={15} /> Create first alert
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => (
            <AlertCard key={a.id} alert={a} onDelete={handleDelete} onToggle={handleToggle} />
          ))}
        </div>
      )}
    </Layout>
  );
}
