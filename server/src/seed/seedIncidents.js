require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Incident = require("../models/Incident");

const sampleIncidents = [
  {
    incidentCode: "INC-1042",
    title: "Kubernetes Ingress 502 Bad Gateway on Checkout Service",
    service: "checkout-api",
    environment: "Production",
    severity: "P1",
    status: "Investigating",
    assignee: "Atheeba Parveen",
    summary:
      "Elevated 502 error rate (14.8%) observed on AWS EKS ap-south-1 ingress pods following autoscaler scale-up.",
    runbookSteps: [
      "Inspect NGINX ingress controller pod logs and upstream timeout settings",
      "Verify readiness probe latency on checkout-api deployment",
      "Roll back deployment revision if p99 latency exceeds 1200ms",
    ],
    timeline: [
      {
        action: "INCIDENT_CREATED",
        actor: "Prometheus Alertmanager",
        note: "Triggered High5xxErrorRate alert on checkout-api.",
      },
      {
        action: "STATUS_INVESTIGATING",
        actor: "Atheeba Parveen",
        note: "Isolated upstream connection resets to connection pool exhaustion.",
      },
    ],
  },
  {
    incidentCode: "INC-1041",
    title: "Redis Cluster Eviction Spike Causing Auth Session Misses",
    service: "auth-gateway",
    environment: "Production",
    severity: "P2",
    status: "Mitigated",
    assignee: "DevOps On-Call",
    summary:
      "Memory utilization hit 94% on cache-node-02, triggering volatile-lru evictions for active JWT refresh tokens.",
    runbookSteps: [
      "Check Redis INFO memory and evicted_keys counter",
      "Scale cluster shard memory tier or flush non-critical rate-limit keys",
    ],
    rootCause: "Unbounded TTL on legacy OAuth session keys introduced in v2.14.",
    timeline: [
      {
        action: "INCIDENT_CREATED",
        actor: "Datadog Monitor",
        note: "Redis evicted_keys > 500/sec for 5 minutes.",
      },
      {
        action: "STATUS_MITIGATED",
        actor: "DevOps On-Call",
        note: "Applied hotfix TTL patch and expanded shard memory; eviction rate back to 0.",
      },
    ],
  },
  {
    incidentCode: "INC-1039",
    title: "PostgreSQL Read Replica Replication Lag > 45 Seconds",
    service: "analytics-worker",
    environment: "Production",
    severity: "P3",
    status: "Resolved",
    assignee: "Atheeba Parveen",
    summary:
      "Heavy nightly warehouse export query saturated IOPS on db-replica-01, delaying reporting dashboards.",
    runbookSteps: [
      "Identify long-running queries via pg_stat_activity",
      "Throttle batch export worker concurrency",
    ],
    rootCause: "Missing composite index on audit_logs(tenant_id, created_at).",
    resolvedAt: new Date(Date.now() - 15 * 60000),
    timeline: [
      {
        action: "INCIDENT_CREATED",
        actor: "RDS CloudWatch",
        note: "ReplicaLag exceeded 30s threshold.",
      },
      {
        action: "STATUS_RESOLVED",
        actor: "Atheeba Parveen",
        note: "Created concurrent index and verified replication lag dropped below 200ms.",
      },
    ],
  },
];

const runSeed = async () => {
  await connectDB();
  await Incident.deleteMany({});
  await Incident.insertMany(sampleIncidents);
  console.log(`[Seed] Inserted ${sampleIncidents.length} DevOps incidents.`);
  await mongoose.connection.close();
};

runSeed();
