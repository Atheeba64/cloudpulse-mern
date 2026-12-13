const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const incidentRoutes = require("./routes/incidentRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
  })
);
app.use(express.json());

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    service: "CloudPulse Incident API",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/incidents", incidentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
