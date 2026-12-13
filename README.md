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

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check endpoint |
| `GET` | `/api/incidents/metrics` | Real-time KPI telemetry (`active`, `p1Active`, `avgMttrMinutes`, `slaComplianceRate`) |
| `GET` | `/api/incidents` | Filterable & searchable incident queue (`status`, `severity`, `service`, `search`) |
| `POST` | `/api/incidents` | Declare a new incident with auto-generated `INC-XXXX` code & SLA target |
| `GET` | `/api/incidents/:id` | Retrieve single incident with runbook steps and full audit timeline |
| `PATCH` | `/api/incidents/:id/status` | Transition incident lifecycle state, record RCA, and set `resolvedAt` |
| `POST` | `/api/incidents/:id/notes` | Append an engineering investigation log entry to the audit timeline |
| `DELETE` | `/api/incidents/:id` | Remove an incident record |

---

## 3. AI-Assisted Development Workflow & Code0 Usage (15%)

This project was engineered using a structured, step-by-step **AI-assisted development workflow** integrated with **VS Code** and the **Code0 extension**:
- **Schema-First Design:** Designed the Mongoose schema (`Incident.js`) with embedded subdocuments (`timelineEventSchema`), `pre("validate")` hooks for deterministic `INC-XXXX` ticket IDs, and virtual properties (`durationMinutes`, `slaBreached`) so SLA state never drifts out of sync.
- **Iterative Verification & Debugging:** Each architectural layer (Database -> Model -> Middleware -> Controller -> Integration Tests -> React UI) was scaffolded, inspected in VS Code with Code0, and verified before moving to the next milestone.
- **Guardrail Enforcement:** Enforced strict input validation (`enum` checks for `P1-P4` and `Production/Staging/QA`), centralized error handling (`CastError`, `ValidationError`), and environment variable isolation (`.env.example`).

---

## 4. Application Functionality & Testing (10%)

### Automated Integration Test Suite (Jest + Supertest + MongoDB Memory Server)
The backend includes an isolated integration test suite (`server/tests/incidents.test.js`) using an in-memory MongoDB instance (`mongodb-memory-server`) so tests run deterministically with zero external database dependencies:
- **Health Check Verification:** Confirms `200 OK` service readiness.
- **Incident Creation & SLA Hook Verification:** Validates `INC-XXXX` code generation, automatic `30m` P1 SLA assignment, and initial timeline creation.
- **Schema Validation Guardrails:** Confirms invalid severity enums (`P9`) are rejected with `400 Bad Request`.
- **Lifecycle Transition & MTTR Timestamping:** Verifies `PATCH /api/incidents/:id/status` transitions status to `Resolved` and populates `resolvedAt`.
- **Telemetry Aggregation:** Verifies `/api/incidents/metrics` accurately calculates active counts, P1 counts, and SLA compliance percentages.

### Bugs Identified & Resolved During Testing
1. **Jest Async Hook Timeout on Initial MongoDB Binary Download:** During the first `npm test` execution, `MongoMemoryServer.create()` exceeded Jest's default `5000ms` `beforeAll` hook timeout while downloading the MongoDB binary. Resolved by configuring `jest.setTimeout(60000)` in `incidents.test.js`.
2. **Mongoose v9 / MongoDB Memory Server Handshake Mismatch:** Resolved a `MongooseServerSelectionError: Missing required sub-document 'driver' in the client metadata document` by pinning `mongoose@^8.9.5` LTS for seamless compatibility with `mongodb-memory-server`.

### Live SRE Command Center Dashboard
![CloudPulse Dashboard Overview](docs/screenshots/dashboard_overview.png)

### Automated Jest & Supertest Suite Passing (5/5)
![Jest and Supertest Suite Passing](docs/screenshots/test_suite_passing.png)

---

## 5. Setup & Local Execution Instructions (10%)

### Prerequisites
- **Node.js** `v18+` and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/cloudpulse_db`) or a MongoDB Atlas connection string

### 1. Clone & Configure Backend
```bash
git clone https://github.com/Atheeba64/cloudpulse-mern.git
cd cloudpulse-mern/server
npm install
cp .env.example .env
```

### 2. Run Automated Backend Tests
```bash
npm test
```

### 3. Seed DevOps Sample Data & Start Express API
```bash
npm run seed
npm run dev
# API runs on http://localhost:5001
```

### 4. Configure & Start React Frontend
```bash
cd ../client
npm install
cp .env.example .env
npm run dev
# Frontend runs on http://localhost:5173
```

---

### Known Limitations & Future Roadmap
- **Authentication & RBAC:** Currently operates as a single-tenant SRE command center; adding JWT authentication and role-based access control (`On-Call Engineer` vs. `Incident Commander`) is planned for multi-team production deployments.
- **Live Alert Ingestion:** Incidents are currently declared via the REST API/UI or seeded locally (`npm run seed`); future iterations would expose an authenticated webhook receiver for Prometheus Alertmanager and PagerDuty payloads.
- **Real-Time Push Updates:** The dashboard currently syncs state via REST API requests; integrating WebSockets (`Socket.io`) or Server-Sent Events (SSE) would enable sub-second live SLA countdown updates across multiple concurrent operators.
