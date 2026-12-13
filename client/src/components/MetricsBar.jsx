export default function MetricsBar({ metrics }) {
  const {
    total = 0,
    active = 0,
    p1Active = 0,
    avgMttrMinutes = 0,
    slaComplianceRate = 100,
  } = metrics || {};

  return (
    <section className="kpi-grid" aria-label="Operational Telemetry">
      <div className="kpi-card">
        <div className="kpi-label">Active Incidents</div>
        <div className="kpi-value" style={{ color: active > 0 ? "#38bdf8" : "#10b981" }}>
          {active}
        </div>
        <div className="kpi-sub">{total} total logged incidents</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">Critical P1 Alerts</div>
        <div className="kpi-value" style={{ color: p1Active > 0 ? "#ef4444" : "#10b981" }}>
          {p1Active}
        </div>
        <div className="kpi-sub">30-minute SLA response target</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">Mean Time To Resolve</div>
        <div className="kpi-value">{avgMttrMinutes}m</div>
        <div className="kpi-sub">Calculated across resolved tickets</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">SLA Compliance</div>
        <div
          className="kpi-value"
          style={{ color: slaComplianceRate >= 90 ? "#10b981" : "#f97316" }}
        >
          {slaComplianceRate}%
        </div>
        <div className="kpi-sub">Target threshold &ge; 95.0%</div>
      </div>
    </section>
  );
}
