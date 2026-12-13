import { useState } from "react";

export default function CreateIncidentModal({ isOpen, onClose, onCreate, busy }) {
  const [form, setForm] = useState({
    title: "",
    service: "",
    environment: "Production",
    severity: "P2",
    assignee: "Atheeba Parveen",
    summary: "",
    runbookRaw: "",
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const runbookSteps = form.runbookRaw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    onCreate({
      title: form.title,
      service: form.service,
      environment: form.environment,
      severity: form.severity,
      assignee: form.assignee,
      summary: form.summary,
      runbookSteps,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="panel-title">
          <span>Declare New Cloud Incident</span>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div>
            <label className="field-label">Incident Title *</label>
            <input
              className="input"
              style={{ width: "100%" }}
              required
              minLength={5}
              placeholder="e.g., EKS Ingress 502 Spike on Payment Gateway"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div>
              <label className="field-label">Affected Microservice *</label>
              <input
                className="input"
                style={{ width: "100%" }}
                required
                placeholder="e.g., payment-service"
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Severity Level *</label>
              <select
                className="select"
                style={{ width: "100%" }}
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="P1">P1 &mdash; Critical (30m SLA)</option>
                <option value="P2">P2 &mdash; High (2h SLA)</option>
                <option value="P3">P3 &mdash; Moderate (8h SLA)</option>
                <option value="P4">P4 &mdash; Low (24h SLA)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label className="field-label">Environment</label>
              <select
                className="select"
                style={{ width: "100%" }}
                value={form.environment}
                onChange={(e) => setForm({ ...form, environment: e.target.value })}
              >
                <option value="Production">Production</option>
                <option value="Staging">Staging</option>
                <option value="QA">QA</option>
              </select>
            </div>
            <div>
              <label className="field-label">Incident Commander</label>
              <input
                className="input"
                style={{ width: "100%" }}
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Impact Summary *</label>
            <textarea
              className="textarea"
              style={{ width: "100%" }}
              rows={2}
              required
              placeholder="Describe customer impact, error rates, and affected region..."
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>

          <div>
            <label className="field-label">Runbook Mitigation Steps (one per line)</label>
            <textarea
              className="textarea"
              style={{ width: "100%" }}
              rows={3}
              placeholder={"Check pod logs in namespace prod\nVerify upstream DB connection pool"}
              value={form.runbookRaw}
              onChange={(e) => setForm({ ...form, runbookRaw: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Dispatching..." : "Declare Incident"}
          </button>
        </form>
      </div>
    </div>
  );
}
