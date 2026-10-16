/**
 * Mercury Impact Measurement Framework
 * Open Call for Founders — Honest Metrics Dashboard Config
 * 
 * Principles:
 * - No vanity metrics. Measure what matters to the business and the user.
 * - Statistical rigor: confidence intervals, minimum sample size, holdout groups.
 * - Honest reporting: flag inconclusive results, survivorship bias, regression to mean.
 * - Actionable: every metric has an owner, a threshold, and a next action.
 */

import { z } from "zod";

// ─── Schema ─────────────────────────────────────────────────────────────────
const MetricSchema = z.object({
  name: z.string().describe("Human-readable metric name"),
  type: z.enum([
    "north_star",
    "guardrail",
    "health",
    "process",
    "counter",
  ]),
  definition: z.string().describe("Precise mathematical definition"),
  sql: z.string().describe("SQL query or data source reference"),
  owner: z.string().describe("Team member accountable for this metric"),
  target: z.number().describe("Target value"),
  warningThreshold: z.number().describe("Value that triggers investigation"),
  criticalThreshold: z.number().describe("Value that triggers immediate action"),
  minSampleSize: z.number().int().describe("Minimum sample before trusting result"),
  minObservationDays: z.number().int().describe("Minimum days before declaring success"),
  vanityFlag: z.boolean().default(false),
  survivorshipCheck: z.boolean().default(false),
});

const DashboardSchema = z.object({
  name: z.string(),
  productArea: z.string(),
  refreshIntervalMinutes: z.number().int(),
  metrics: z.array(MetricSchema),
  experiments: z.array(
    z.object({
      name: z.string(),
      hypothesis: z.string(),
      controlGroup: z.string(),
      treatmentGroup: z.string(),
      primaryMetric: z.string(),
      guardrailMetrics: z.array(z.string()),
      startDate: z.string(),
      minEndDate: z.string(),
      autoRollbackOnGuardrailBreach: z.boolean(),
    })
  ),
});

type Metric = z.infer<typeof MetricSchema>;
type Dashboard = z.infer<typeof DashboardSchema>;

// ─── Dashboard config ───────────────────────────────────────────────────────
const impactDashboard: Dashboard = {
  name: "Mercury AI Product Impact Dashboard",
  productArea: "AI Products (Command, CLI, MCP)",
  refreshIntervalMinutes: 60,
  metrics: [
    {
      name: "ai_task_completion_rate",
      type: "north_star",
      definition:
        "Percentage of AI-initiated tasks that complete successfully without human intervention",
      sql: "SELECT COUNT(*) FILTER (WHERE outcome = 'success') / COUNT(*) FROM ai_task_log",
      owner: "founder-pm",
      target: 0.92,
      warningThreshold: 0.85,
      criticalThreshold: 0.75,
      minSampleSize: 500,
      minObservationDays: 14,
      vanityFlag: false,
      survivorshipCheck: true,
    },
    {
      name: "time_to_value_minutes",
      type: "north_star",
      definition:
        "Median time from user first interaction to successful task completion",
      sql: "SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY duration_seconds / 60.0) FROM ai_task_log WHERE outcome = 'success'",
      owner: "founder-eng",
      target: 3.0,
      warningThreshold: 5.0,
      criticalThreshold: 10.0,
      minSampleSize: 200,
      minObservationDays: 14,
      vanityFlag: false,
      survivorshipCheck: false,
    },
    {
      name: "human_escalation_rate",
      type: "guardrail",
      definition:
        "Percentage of AI tasks that require human escalation — must not increase",
      sql: "SELECT COUNT(*) FILTER (WHERE escalated = true) / COUNT(*) FROM ai_task_log",
      owner: "founder-eng",
      target: 0.08,
      warningThreshold: 0.12,
      criticalThreshold: 0.20,
      minSampleSize: 500,
      minObservationDays: 14,
      vanityFlag: false,
      survivorshipCheck: false,
    },
    {
      name: "false_positive_rate",
      type: "guardrail",
      definition:
        "Percentage of AI actions that were incorrect and required reversal",
      sql: "SELECT COUNT(*) FILTER (WHERE reversed = true) / COUNT(*) FROM ai_action_log",
      owner: "founder-eng",
      target: 0.01,
      warningThreshold: 0.03,
      criticalThreshold: 0.05,
      minSampleSize: 1000,
      minObservationDays: 21,
      vanityFlag: false,
      survivorshipCheck: false,
    },
    {
      name: "daily_active_users",
      type: "health",
      definition: "Unique users who complete at least one AI-assisted task per day",
      sql: "SELECT COUNT(DISTINCT user_id) FROM ai_task_log WHERE created_at >= NOW() - INTERVAL '1 day'",
      owner: "founder-pm",
      target: 10000,
      warningThreshold: 8000,
      criticalThreshold: 5000,
      minSampleSize: 1,
      minObservationDays: 1,
      vanityFlag: true,
      survivorshipCheck: false,
    },
  ],
  experiments: [
    {
      name: "cash_flow_pre_qualification_ai",
      hypothesis:
        "Using AI to analyze checking account cash flow patterns will increase working capital loan application completion rate by 20% without increasing default risk.",
      controlGroup: "manual_review_queue",
      treatmentGroup: "ai_pre_qualified_queue",
      primaryMetric: "loan_application_completion_rate",
      guardrailMetrics: [
        "default_rate_90d",
        "time_to_decision_hours",
        "customer_satisfaction_score",
      ],
      startDate: "2026-05-01",
      minEndDate: "2026-06-15",
      autoRollbackOnGuardrailBreach: true,
    },
    {
      name: "card_ap_reconciliation_matching",
      hypothesis:
        "NLP-based vendor matching will reduce manual reconciliation time by 40% for card customers with AP integration.",
      controlGroup: "manual_reconciliation",
      treatmentGroup: "ai_matched_reconciliation",
      primaryMetric: "reconciliation_time_minutes",
      guardrailMetrics: [
        "matching_accuracy_rate",
        "unmatched_transaction_rate",
        "user_override_rate",
      ],
      startDate: "2026-05-15",
      minEndDate: "2026-07-01",
      autoRollbackOnGuardrailBreach: true,
    },
  ],
};

// ─── Validation ─────────────────────────────────────────────────────────────
function validateDashboard(dashboard: Dashboard): string[] {
  const issues: string[] = [];

  for (const metric of dashboard.metrics) {
    if (metric.vanityFlag && metric.type === "north_star") {
      issues.push(
        `WARNING: Metric "${metric.name}" is flagged as vanity but set as north_star. Demote to health or counter.`
      );
    }
    if (metric.minSampleSize < 100) {
      issues.push(
        `WARNING: Metric "${metric.name}" minSampleSize (${metric.minSampleSize}) is below 100. Increase to reduce false positives.`
      );
    }
    if (metric.minObservationDays < 14) {
      issues.push(
        `WARNING: Metric "${metric.name}" minObservationDays (${metric.minObservationDays}) is below 14. Short windows invite regression-to-mean noise.`
      );
    }
  }

  for (const experiment of dashboard.experiments) {
    const primaryMetricExists = dashboard.metrics.some(
      (m) => m.name === experiment.primaryMetric
    );
    if (!primaryMetricExists) {
      issues.push(
        `ERROR: Experiment "${experiment.primaryMetric}" primary metric not found in dashboard metrics.`
      );
    }
    for (const guardrail of experiment.guardrailMetrics) {
      const guardrailExists = dashboard.metrics.some((m) => m.name === guardrail);
      if (!guardrailExists) {
        issues.push(
          `WARNING: Experiment "${experiment.name}" guardrail "${guardrail}" not in dashboard metrics.`
        );
      }
    }
  }

  return issues;
}

// ─── Honest report generator ────────────────────────────────────────────────
function generateHonestReport(
  dashboard: Dashboard,
  rawData: Record<string, number>
): string {
  const lines: string[] = [];
  lines.push(`# Impact Report: ${dashboard.name}`);
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push("");

  for (const metric of dashboard.metrics) {
    const value = rawData[metric.name];
    if (value == null) {
      lines.push(`## ${metric.name}`);
      lines.push(`Status: NO DATA`);
      lines.push("");
      continue;
    }

    let status: string;
    if (metric.type === "guardrail") {
      if (value >= metric.criticalThreshold) status = "🔴 CRITICAL";
      else if (value >= metric.warningThreshold) status = "🟡 WARNING";
      else status = "🟢 HEALTHY";
    } else {
      if (value >= metric.target) status = "🟢 ON TARGET";
      else if (value >= metric.warningThreshold) status = "🟡 BELOW TARGET";
      else status = "🔴 CRITICAL";
    }

    lines.push(`## ${metric.name}`);
    lines.push(`Value: ${value} | Target: ${metric.target} | Status: ${status}`);
    if (metric.vanityFlag) {
      lines.push(
        `⚠️ VANITY METRIC — Do not use to make product decisions. Use as directional signal only.`
      );
    }
    lines.push(`Owner: ${metric.owner}`);
    lines.push("");
  }

  return lines.join("\n");
}

// ─── Export ─────────────────────────────────────────────────────────────────
export { impactDashboard, validateDashboard, generateHonestReport, MetricSchema, DashboardSchema };
export type { Metric, Dashboard };

// ─── Dev-time sanity check ──────────────────────────────────────────────────
if (require.main === module) {
  const issues = validateDashboard(impactDashboard);
  if (issues.length > 0) {
    console.warn("Dashboard validation issues found:");
    for (const issue of issues) console.warn(`  ${issue}`);
  } else {
    console.log("Dashboard config valid.");
  }
  console.log(
    `\nHonest report preview:\n${generateHonestReport(impactDashboard, {
      ai_task_completion_rate: 0.89,
      time_to_value_minutes: 4.2,
      human_escalation_rate: 0.07,
      false_positive_rate: 0.008,
      daily_active_users: 9200,
    })}`
  );
}
