import { useState, useEffect, useCallback } from "react";
import { incidentApi } from "./api/incidentApi";
import MetricsBar from "./components/MetricsBar";
import IncidentCard from "./components/IncidentCard";
import IncidentDetailPanel from "./components/IncidentDetailPanel";
import CreateIncidentModal from "./components/CreateIncidentModal";

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState({
    status: "ALL",
    severity: "ALL",
    search: "",
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadWorkspace = useCallback(async () => {
    try {
      setError("");
      const [listRes, metricsRes] = await Promise.all([
        incidentApi.getIncidents(filters),
        incidentApi.getMetrics(),
      ]);
      setIncidents(listRes.data || []);
      setMetrics(metricsRes.data || null);
      if (listRes.data?.length > 0) {
        setSelectedId((prev) =>
          listRes.data.some((item) => item._id === prev) ? prev : listRes.data[0]._id
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(err.message || "Unable to connect to CloudPulse API");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleCreate = async (payload) => {
    try {
      setBusy(true);
      setError("");
      const res = await incidentApi.createIncident(payload);
      setIsModalOpen(false);
      await loadWorkspace();
      if (res.data?._id) setSelectedId(res.data._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateStatus = async (id, payload) => {
    try {
      setBusy(true);
      setError("");
      await incidentApi.updateStatus(id, payload);
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (id, payload) => {
    try {
      setBusy(true);
      setError("");
      await incidentApi.addTimelineNote(id, payload);
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setBusy(true);
      setError("");
      await incidentApi.deleteIncident(id);
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const selectedIncident = incidents.find((i) => i._id === selectedId) || null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          <h1>CloudPulse</h1>
          <span>Frigga Cloud Labs &bull; SRE Incident &amp; SLA Command Center</span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIsModalOpen(true)}
        >
          + Declare Incident
        </button>
      </header>

      {error && <div className="alert-banner">{error}</div>}

      <MetricsBar metrics={metrics} />

      <div className="filter-bar">
        <input
          className="input search-input"
          placeholder="Search by INC code, service, title, or owner..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />

        <select
          className="select"
          value={filters.severity}
          onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
        >
          <option value="ALL">All Severities</option>
          <option value="P1">P1 (Critical)</option>
          <option value="P2">P2 (High)</option>
          <option value="P3">P3 (Moderate)</option>
          <option value="P4">P4 (Low)</option>
        </select>

        <select
          className="select"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="ALL">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Mitigated">Mitigated</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <main className="workspace-grid">
        <section className="panel">
          <div className="panel-title">
            <span>Live Incident Queue</span>
            <span>{incidents.length} showing</span>
          </div>

          {loading ? (
            <p style={{ color: "var(--text-secondary)" }}>Loading telemetry feed...</p>
          ) : incidents.length === 0 ? (
            <p style={{ color: "var(--text-secondary)" }}>
              No incidents match current filters. Declare a new incident or run the database seed script.
            </p>
          ) : (
            <div className="incident-list">
              {incidents.map((incident) => (
                <IncidentCard
                  key={incident._id}
                  incident={incident}
                  isSelected={incident._id === selectedId}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          )}
        </section>

        <IncidentDetailPanel
          incident={selectedIncident}
          onUpdateStatus={handleUpdateStatus}
          onAddNote={handleAddNote}
          onDelete={handleDelete}
          busy={busy}
        />
      </main>

      <CreateIncidentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreate}
        busy={busy}
      />
    </div>
  );
}
