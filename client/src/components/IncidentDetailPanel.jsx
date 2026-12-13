import { useState, useEffect } from "react";

const STATUS_OPTIONS = ["Open", "Investigating", "Mitigated", "Resolved"];

export default function IncidentDetailPanel({
  incident,
  onUpdateStatus,
  onAddNote,
  onDelete,
  busy,
}) {
  const [nextStatus, setNextStatus] = useState("Investigating");
  const [rootCause, setRootCause] = useState("");
  const [noteText, setNoteText] = useState("");
  const [actor, setActor] = useState("Atheeba Parveen");

  useEffect(() => {
    if (incident) {
      setNextStatus(incident.status);
      setRootCause(incident.rootCause || "");
    }
  }, [incident]);

  if (!incident) {
    return (
      <aside className="panel">
        <div className="panel-title">Incident Command Inspector</div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Select an incident from the feed to inspect runbook steps, transition lifecycle state, or append live triage logs.
        </p>
      </aside>
    );
  }

  const handleLifecycleSubmit = (e) => {
    e.preventDefault();
    onUpdateStatus(incident._id, {
      status: nextStatus,
      rootCause,
      actor,
    });
  };

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(incident._id, { actor, note: noteText });
    setNoteText("");
  };

  return (
    <aside className="panel">
      <div className="panel-title">
        <span>{incident.incidentCode} &bull; Command Inspector</span>
        <button
          type="button"
          className="btn btn-danger"
          disabled={busy}
          onClick={() => onDelete(incident._id)}
        >
          Delete
        </button>
      </div>

      <h2 style={{ fontSize: "1.12rem", marginBottom: "0.5rem" }}>{incident.title}</h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>{incident.summary}</p>

      {incident.runbookSteps?.length > 0 && (
        <div className="detail-section">
          <h4>Standard Operating Runbook</h4>
          <ol className="runbook-list">
            {incident.runbookSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      <form className="detail-section form-grid" onSubmit={handleLifecycleSubmit}>
        <h4>Lifecycle &amp; Root Cause Transition</h4>
        <div className="form-row">
          <div>
            <label className="field-label">Lifecycle Status</label>
            <select
              className="select"
              style={{ width: "100%" }}
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Engineer / Actor</label>
            <input
              className="input"
              style={{ width: "100%" }}
              value={actor}
              onChange={(e) => setActor(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="field-label">Root Cause Analysis (RCA)</label>
          <input
            className="input"
            style={{ width: "100%" }}
            placeholder="Document root cause before closing..."
            value={rootCause}
            onChange={(e) => setRootCause(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={busy}>
          Update Lifecycle State
        </button>
      </form>

      <form className="detail-section form-grid" onSubmit={handleNoteSubmit}>
        <h4>Append Investigation Log</h4>
        <textarea
          className="textarea"
          rows={2}
          placeholder="Add kubectl output, rollback status, or mitigation update..."
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
        />
        <button type="submit" className="btn" disabled={busy}>
          Post Timeline Entry
        </button>
      </form>

      <div className="detail-section">
        <h4>Audit Timeline ({incident.timeline?.length || 0})</h4>
        <div className="timeline-list">
          {[...(incident.timeline || [])].reverse().map((item, idx) => (
            <div key={item._id || idx} className="timeline-item">
              <div className="timeline-head">
                <strong>{item.action}</strong>
                <span>{item.actor}</span>
              </div>
              <div>{item.note}</div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
