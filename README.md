# CloudPulse — SRE Incident & SLA Command Center

**Candidate:** Atheeba Parveen  
**Submission Role:** Full-Stack MERN Developer Assignment — **Frigga Cloud Labs**  
**Repository:** `cloudpulse-mern`

---

## 1. Problem Understanding & DevOps Relevance (40%)

### The Operational Pain Point
In modern cloud-native infrastructure (Kubernetes clusters, multi-AZ microservices, managed databases, and distributed caches), production outages rarely fail because engineers lack raw metrics—they fail because **incident triage, SLA tracking, runbook execution, and post-incident Root Cause Analysis (RCA) are fragmented** across chat threads, static wikis, and spreadsheets.

When a **P1 outage** hits (e.g., an EKS ingress 502 spike on a checkout API), on-call Site Reliability Engineers (SREs) need immediate answers to four critical questions:
1. **Severity & SLA Countdown:** How many minutes remain before we breach our contractual SLA (`30m` for P1, `120m` for P2, `480m` for P3, `1440m` for P4)?
2. **Standard Operating Runbook:** What exact mitigation steps should the on-call engineer run right now?
3. **Lifecycle & Audit Trail:** Who moved the ticket from `Open -> Investigating -> Mitigated -> Resolved`, and what actions were taken at each timestamp?
4. **Operational Telemetry (MTTR & SLA Compliance):** Are we meeting our `>= 95%` SLA compliance target, and what is our real-time Mean Time To Resolve (MTTR)?

### How CloudPulse Solves It
**CloudPulse** is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** DevOps Incident & SLA Command Center built specifically for cloud infrastructure teams:
- **Automated SLA Policy Engine:** Automatically assigns SLA response/resolution targets upon incident declaration and computes live elapsed duration and SLA breach flags via Mongoose virtuals.
- **State-Machine Lifecycle Enforcement:** Enforces valid SRE incident transitions (`Open -> Investigating -> Mitigated -> Resolved`) and automatically timestamps `resolvedAt` for accurate MTTR calculations.
- **Immutable Audit Timeline:** Every incident creation, status transition, and engineering investigation note is appended to a chronological audit log.
- **Real-Time SRE Telemetry Dashboard:** Aggregates active incidents, active P1 alerts, average MTTR (in minutes), and overall SLA compliance percentage in real time.

---

## 2. System Architecture & Code Quality (25%)

CloudPulse follows a clean **decoupled client-server architecture** with strict separation of concerns (`MVC` on the backend, modular component-driven architecture on the frontend):

```text
cloudpulse-mern/
├── server/                         # Node.js + Express + MongoDB REST API
│   ├── src/
│   │   ├── config/db.js            # Resilient MongoDB connection handler
│   │   ├── models/Incident.js      # Mongoose schema, pre-validate hooks & SLA virtuals
│   │   ├── controllers/            # Business logic, state transitions & metrics aggregation
│   │   ├── routes/                 # RESTful Express route definitions
│   │   ├── middleware/             # Centralized 404 & Mongoose error formatting
│   │   ├── seed/seedIncidents.js   # Realistic cloud infrastructure seed data
│   │   ├── app.js                  # Express app configuration (CORS, JSON, routes)
│   │   └── server.js               # HTTP server bootstrap
│   └── tests/incidents.test.js     # Automated Jest + Supertest integration suite
│
└── client/                         # React + Vite Command Center UI
    └── src/
        ├── api/incidentApi.js      # Centralized Fetch API client with error normalization
        ├── components/             # Modular UI (MetricsBar, IncidentCard, Inspector, Modal)
        ├── styles/app.css          # Custom dark-mode SRE observability theme
        └── App.jsx                 # Workspace state orchestration & live filtering