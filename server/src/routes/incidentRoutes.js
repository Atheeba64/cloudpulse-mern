const express = require("express");
const {
  getIncidentMetrics,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncidentStatus,
  addTimelineNote,
  deleteIncident,
} = require("../controllers/incidentController");

const router = express.Router();

router.get("/metrics", getIncidentMetrics);
router.route("/").get(getIncidents).post(createIncident);
router.route("/:id").get(getIncidentById).delete(deleteIncident);
router.patch("/:id/status", updateIncidentStatus);
router.post("/:id/notes", addTimelineNote);

module.exports = router;
