const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    const detailMsg = Array.isArray(payload.details)
      ? payload.details.join(" • ")
      : "";
    throw new Error(detailMsg || payload.message || `Request failed (${res.status})`);
  }
  return payload;
}

export const incidentApi = {
  getMetrics: () => request("/incidents/metrics"),
  getIncidents: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== "ALL") params.set(k, v);
    });
    const qs = params.toString();
    return request(`/incidents${qs ? `?${qs}` : ""}`);
  },
  createIncident: (data) =>
    request("/incidents", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateStatus: (id, data) =>
    request(`/incidents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  addTimelineNote: (id, data) =>
    request(`/incidents/${id}/notes`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteIncident: (id) =>
    request(`/incidents/${id}`, {
      method: "DELETE",
    }),
};
