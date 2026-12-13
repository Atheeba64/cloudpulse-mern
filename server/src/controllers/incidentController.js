const Incident = require("../models/Incident");

const VALID_STATUS_TRANSITIONS = {
  Open: ["Investigating", "Mitigated", "Resolved"],
  Investigating: ["Mitigated", "Resolved", "Open"],
  Mitigated: ["Resolved", "Investigating"],
  Resolved: ["Investigating"],
};

const getIncidentMetrics = async (_req, res, next) => {
  try {
    const incidents = await Incident.find().lean({ virtuals: true });

    const total = incidents.length;
    const active = incidents.filter((i) => i.status !== "Resolved").length;
    const p1Active = incidents.filter(
      (i) => i.status !== "Resolved" && i.severity === "P1"
    ).length;

    const resolvedList = incidents.filter(
      (i) => i.status === "Resolved" && i.resolvedAt
    );

    const avgMttrMinutes =
      resolvedList.length > 0
        ? Math.round(
            resolvedList.reduce((acc, item) => {
              const mins = Math.max(
                1,
                Math.round(
                  (new Date(item.resolvedAt) - new Date(item.createdAt)) / 60000
                )
              );
              return acc + mins;
            }, 0) / resolvedList.length
          )
        : 0;

    const slaCompliantCount = incidents.filter((i) => {
      const end = i.resolvedAt ? new Date(i.resolvedAt) : new Date();
      const elapsed = Math.round((end - new Date(i.createdAt)) / 60000);
      return elapsed <= (i.slaTargetMinutes || 240);
    }).length;

    const slaComplianceRate =
      total > 0 ? Math.round((slaCompliantCount / total) * 100) : 100;

    res.json({
      success: true,
      data: {
        total,
        active,
        resolved: resolvedList.length,
        p1Active,
        avgMttrMinutes,
        slaComplianceRate,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, service, search } = req.query;
    const query = {};

    if (status && status !== "ALL") query.status = status;
    if (severity && severity !== "ALL") query.severity = severity;
    if (service && service !== "ALL") query.service = service;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: regex },
        { incidentCode: regex },
        { service: regex },
        { assignee: regex },
      ];
    }

    const incidents = await Incident.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    next(error);
  }
};

const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      res.status(404);
      throw new Error("Incident not found");
    }
    res.json({ success: true, data: incident });
  } catch (error) {
    next(error);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const {
      title,
      service,
      environment,
      severity,
      assignee,
      summary,
      runbookSteps,
    } = req.body;

    const cleanedSteps = Array.isArray(runbookSteps)
      ? runbookSteps.map((s) => String(s).trim()).filter(Boolean)
      : [];

    const incident = await Incident.create({
      title,
      service,
      environment,
      severity,
      assignee: assignee?.trim() || "Unassigned",
      summary,
      runbookSteps: cleanedSteps,
      timeline: [
        {
          action: "INCIDENT_CREATED",
          actor: assignee?.trim() || "System Alert",
          note: `Incident opened with severity ${severity || "P3"} on ${service}.`,
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

const updateIncidentStatus = async (req, res, next) => {
  try {
    const { status, rootCause, actor, note } = req.body;
    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      res.status(404);
      throw new Error("Incident not found");
    }

    if (!status) {
      res.status(400);
      throw new Error("Target status is required");
    }

    const allowedNext = VALID_STATUS_TRANSITIONS[incident.status] || [];
    if (status !== incident.status && !allowedNext.includes(status)) {
      res.status(400);
      throw new Error(
        `Invalid transition from ${incident.status} to ${status}`
      );
    }

    const previousStatus = incident.status;
    incident.status = status;

    if (rootCause !== undefined) {
      incident.rootCause = rootCause.trim();
    }

    if (status === "Resolved" && !incident.resolvedAt) {
      incident.resolvedAt = new Date();
    } else if (status !== "Resolved") {
      incident.resolvedAt = null;
    }

    incident.timeline.push({
      action: `STATUS_${status.toUpperCase()}`,
      actor: actor?.trim() || incident.assignee || "On-Call Engineer",
      note:
        note?.trim() ||
        `Transitioned status from ${previousStatus} to ${status}.`,
    });

    await incident.save();

    res.json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

const addTimelineNote = async (req, res, next) => {
  try {
    const { actor, note } = req.body;
    if (!note || !note.trim()) {
      res.status(400);
      throw new Error("Timeline note text is required");
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      res.status(404);
      throw new Error("Incident not found");
    }

    incident.timeline.push({
      action: "INVESTIGATION_NOTE",
      actor: actor?.trim() || incident.assignee || "On-Call Engineer",
      note: note.trim(),
    });

    await incident.save();

    res.status(201).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      res.status(404);
      throw new Error("Incident not found");
    }
    res.json({
      success: true,
      message: `Deleted ${incident.incidentCode}`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidentMetrics,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncidentStatus,
  addTimelineNote,
  deleteIncident,
};
