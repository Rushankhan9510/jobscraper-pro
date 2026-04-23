import api from "./client";

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login:    (data) => api.post("/auth/login", data),
  me:       ()     => api.get("/auth/me"),
};

// ── Jobs ──────────────────────────────────────────────────────────────────────
export const jobsAPI = {
  list:      (params) => api.get("/jobs", { params }),
  get:       (id)     => api.get(`/jobs/${id}`),
  saved:     ()       => api.get("/jobs/saved"),
  toggleSave:(id)     => api.post(`/jobs/save/${id}`),
};

// ── Alerts ────────────────────────────────────────────────────────────────────
export const alertsAPI = {
  list:   ()       => api.get("/alerts"),
  create: (data)   => api.post("/alerts", data),
  delete: (id)     => api.delete(`/alerts/${id}`),
  toggle: (id)     => api.patch(`/alerts/${id}/toggle`),
};

// ── Export ────────────────────────────────────────────────────────────────────
export const exportAPI = {
  excel: (params) => api.post("/export/excel", null, {
    params,
    responseType: "blob",
  }),
  csv: (params) => api.post("/export/csv", null, {
    params,
    responseType: "blob",
  }),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  stats:        ()        => api.get("/admin/stats"),
  logs:         (limit)   => api.get("/admin/logs", { params: { limit } }),
  users:        ()        => api.get("/admin/users"),
  jobs:         (page)    => api.get("/admin/jobs", { params: { page } }),
  runScraper:   (data)    => api.post("/admin/run-scraper", data),
  toggleSource: (data)    => api.post("/admin/source/toggle", data),
};

// Helper: trigger file download from blob response
export function downloadBlob(response, filename) {
  const url  = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href  = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
