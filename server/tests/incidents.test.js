jest.setTimeout(60000);
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const Incident = require("../src/models/Incident");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Incident.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("CloudPulse Incident API Integration Tests", () => {
  test("GET /api/health returns healthy status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("POST /api/incidents creates incident with SLA target & initial timeline", async () => {
    const res = await request(app).post("/api/incidents").send({
      title: "API Gateway Latency Degradation",
      service: "edge-proxy",
      environment: "Production",
      severity: "P1",
      assignee: "Atheeba",
      summary: "p95 latency spiked above 2.5s across EU-West endpoints.",
      runbookSteps: ["Check upstream health", "Drain unhealthy AZ"],
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slaTargetMinutes).toBe(30);
    expect(res.body.data.timeline).toHaveLength(1);
    expect(res.body.data.incidentCode).toMatch(/^INC-\d{4}$/);
  });

  test("POST /api/incidents rejects invalid severity with 400 validation error", async () => {
    const res = await request(app).post("/api/incidents").send({
      title: "Invalid Severity Test",
      service: "billing-api",
      severity: "P9",
      summary: "Should fail Mongoose enum validation.",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("PATCH /api/incidents/:id/status transitions lifecycle and sets resolvedAt", async () => {
    const created = await Incident.create({
      title: "Worker Queue Backlog",
      service: "email-worker",
      severity: "P2",
      summary: "RabbitMQ consumer queue exceeded 10k messages.",
    });

    const res = await request(app)
      .patch(`/api/incidents/${created._id}/status`)
      .send({
        status: "Resolved",
        rootCause: "Restarted stalled consumer pods.",
        actor: "Atheeba",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe("Resolved");
    expect(res.body.data.resolvedAt).toBeTruthy();
    expect(res.body.data.timeline).toHaveLength(1);
  });

  test("GET /api/incidents/metrics aggregates active, P1, and SLA compliance stats", async () => {
    await Incident.create({
      title: "Critical DB Failover",
      service: "core-db",
      severity: "P1",
      status: "Open",
      summary: "Primary node failover in progress.",
    });

    const res = await request(app).get("/api/incidents/metrics");
    expect(res.statusCode).toBe(200);
    expect(res.body.data.total).toBe(1);
    expect(res.body.data.p1Active).toBe(1);
    expect(res.body.data.slaComplianceRate).toBe(100);
  });
});
