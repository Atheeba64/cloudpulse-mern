export default function IncidentCard({ incident, isSelected, onSelect }) {
  return (
    <article
      className={`incident-card ${isSelected ? "selected" : ""}`}
      onClick={() => onSelect(incident._id)}
    >
      <div className="card-top">
        <span className="code-tag">{incident.incidentCode}</span>
        <div className="badges">
          <span className={`badge sev-${incident.severity}`}>{incident.severity}</span>
          <span className={`badge status-${incident.status}`}>{incident.status}</span>
          <span className={`badge ${incident.slaBreached ? "sla-breach" : "sla-ok"}`}>
            {incident.slaBreached
              ? `SLA Breached (${incident.durationMinutes}m / ${incident.slaTargetMinutes}m)`
              : `SLA OK (${incident.durationMinutes}m / ${incident.slaTargetMinutes}m)`}
          </span>
        </div>
      </div>

      <h3 className="card-title">{incident.title}</h3>

      <div className="card-meta">
        <span>Service: <strong>{incident.service}</strong></span>
        <span>Env: {incident.environment}</span>
        <span>Owner: {incident.assignee}</span>
      </div>
    </article>
  );
}
