const mongoose = require("mongoose");

const SLA_TARGETS_MINUTES = {
  P1: 30,
  P2: 120,
  P3: 480,
  P4: 1440,
};

const timelineEventSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    actor: {
      type: String,
      default: "On-Call Engineer",
      trim: true,
    },
    note: {
      type: String,
      required: true,
      trim: true,
      maxlength: [1000, "Timeline note cannot exceed 1000 characters"],
    },
  },
  { timestamps: true }
);

const incidentSchema = new mongoose.Schema(
  {
    incidentCode: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [140, "Title cannot exceed 140 characters"],
    },
    service: {
      type: String,
      required: [true, "Affected cloud service is required"],
      trim: true,
      index: true,
    },
    environment: {
      type: String,
      enum: {
        values: ["Production", "Staging", "QA"],
        message: "Environment must be Production, Staging, or QA",
      },
      default: "Production",
    },
    severity: {
      type: String,
      enum: {
        values: ["P1", "P2", "P3", "P4"],
        message: "Severity must be P1, P2, P3, or P4",
      },
      required: [true, "Severity level is required"],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ["Open", "Investigating", "Mitigated", "Resolved"],
        message: "Invalid status lifecycle state",
      },
      default: "Open",
      index: true,
    },
    assignee: {
      type: String,
      default: "Unassigned",
      trim: true,
    },
    summary: {
      type: String,
      required: [true, "Impact summary is required"],
      trim: true,
      maxlength: [2000, "Summary cannot exceed 2000 characters"],
    },
    runbookSteps: {
      type: [String],
      default: [],
    },
    rootCause: {
      type: String,
      default: "",
      trim: true,
    },
    slaTargetMinutes: {
      type: Number,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    timeline: {
      type: [timelineEventSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

incidentSchema.pre("validate", function (next) {
  if (!this.incidentCode) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.incidentCode = `INC-${randomNum}`;
  }
  if (!this.slaTargetMinutes && this.severity) {
    this.slaTargetMinutes = SLA_TARGETS_MINUTES[this.severity] || 240;
  }
  next();
});

incidentSchema.virtual("durationMinutes").get(function () {
  const endTime = this.resolvedAt ? new Date(this.resolvedAt) : new Date();
  const diffMs = Math.max(0, endTime - new Date(this.createdAt));
  return Math.round(diffMs / 60000);
});

incidentSchema.virtual("slaBreached").get(function () {
  return this.durationMinutes > (this.slaTargetMinutes || 240);
});

module.exports = mongoose.model("Incident", incidentSchema);
