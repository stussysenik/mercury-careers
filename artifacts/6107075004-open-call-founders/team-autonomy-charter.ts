/**
 * Mercury Autonomous Team Charter
 * Open Call for Founders — Decision Protocols & Operating Agreements
 * 
 * Founders operate as autonomous teams. This charter defines:
 * - Decision rights: who decides what, at what speed
 * - Escalation paths: when and how to escalate
 * - Alignment mechanisms: how autonomy coexists with company direction
 * - Accountability: how decisions are reviewed without being second-guessed
 */

interface DecisionRight {
  category: string;
  owner: string;
  maxDollarImpact: number;
  maxDaysAutonomous: number;
  requiresConsult: string[];
  requiresApproval: string[];
}

interface EscalationRule {
  trigger: string;
  escalateTo: string;
  timeBudget: string;
  fallbackDecision: string;
}

interface AlignmentCadence {
  event: string;
  frequency: string;
  participants: string[];
  purpose: string;
  outputs: string[];
}

interface AccountabilityReview {
  metric: string;
  reviewFrequency: string;
  reviewer: string;
  consequences: {
    positive: string;
    negative: string;
  };
}

// ─── Decision Rights Matrix ─────────────────────────────────────────────────
const decisionRights: DecisionRight[] = [
  {
    category: "Product direction",
    owner: "founder-pm",
    maxDollarImpact: 100000,
    maxDaysAutonomous: 30,
    requiresConsult: ["founder-eng"],
    requiresApproval: [],
  },
  {
    category: "Technical architecture",
    owner: "founder-eng",
    maxDollarImpact: 150000,
    maxDaysAutonomous: 14,
    requiresConsult: ["founder-pm"],
    requiresApproval: [],
  },
  {
    category: "Hiring",
    owner: "founder-pm",
    maxDollarImpact: 500000,
    maxDaysAutonomous: 60,
    requiresConsult: ["founder-eng", "mercury-hr"],
    requiresApproval: ["mercury-leadership"],
  },
  {
    category: "Vendor / tooling spend",
    owner: "founder-eng",
    maxDollarImpact: 50000,
    maxDaysAutonomous: 7,
    requiresConsult: ["founder-pm"],
    requiresApproval: [],
  },
  {
    category: "Customer-facing launch",
    owner: "founder-pm",
    maxDollarImpact: 200000,
    maxDaysAutonomous: 7,
    requiresConsult: ["founder-eng", "mercury-legal", "mercury-compliance"],
    requiresApproval: ["mercury-leadership"],
  },
  {
    category: "Pivot / major strategy change",
    owner: "founder-pm",
    maxDollarImpact: Infinity,
    maxDaysAutonomous: 3,
    requiresConsult: ["founder-eng", "mercury-leadership"],
    requiresApproval: ["mercury-leadership"],
  },
];

// ─── Escalation Rules ──────────────────────────────────────────────────────
const escalationRules: EscalationRule[] = [
  {
    trigger: "Decision blocked for more than 2 days without resolution",
    escalateTo: "mercury-leadership",
    timeBudget: "48 hours to unblock or decide",
    fallbackDecision: "Founder PM makes the call with written rationale",
  },
  {
    trigger: "Guardrail metric breached in production",
    escalateTo: "founder-eng immediately",
    timeBudget: "Immediate rollback, 24-hour postmortem",
    fallbackDecision: "Auto-rollback enabled; no debate during incident",
  },
  {
    trigger: "Conflict between PM and Eng founders on priority",
    escalateTo: "mercury-leadership",
    timeBudget: "72 hours to resolve",
    fallbackDecision: "Founder PM decides after hearing Eng concerns in writing",
  },
  {
    trigger: "Customer complaint escalates to social media or press",
    escalateTo: "mercury-comms + mercury-leadership",
    timeBudget: "4 hours to draft response",
    fallbackDecision: "No public response until Comms reviews",
  },
];

// ─── Alignment Cadence ─────────────────────────────────────────────────────
const alignmentCadence: AlignmentCadence[] = [
  {
    event: "Weekly ship review",
    frequency: "Every Monday",
    participants: ["founder-pm", "founder-eng", "mercury-leadership (optional)"],
    purpose: "Review what shipped, what didn't, why, and what changed",
    outputs: [
      "Ship log entry",
      "Updated week-ahead plan",
      "Blocker escalation if needed",
    ],
  },
  {
    event: "Monthly impact review",
    frequency: "First Friday of month",
    participants: ["founder-pm", "founder-eng", "mercury-leadership"],
    purpose: "Honest assessment of progress against north-star metrics",
    outputs: [
      "Impact report",
      "Metric trend analysis",
      "Resource reallocation decision if needed",
      "Kill/continue/pivot recommendation",
  },
  },
  {
    event: "Quarterly strategy sync",
    frequency: "First week of quarter",
    participants: ["founder-pm", "founder-eng", "mercury-leadership", "mercury-product"],
    purpose: "Align team autonomy with company-wide priorities",
    outputs: [
      "Quarter goals",
      "Updated decision rights if scope changed",
      "Charter amendments if needed",
    ],
  },
];

// ─── Accountability Reviews ─────────────────────────────────────────────────
const accountabilityReviews: AccountabilityReview[] = [
  {
    metric: "ai_task_completion_rate",
    reviewFrequency: "Monthly",
    reviewer: "founder-pm + mercury-leadership",
    consequences: {
      positive: "Expanded decision rights, increased autonomy budget",
      negative: "Structured support plan, leadership check-ins increase",
    },
  },
  {
    metric: "time_to_value_minutes",
    reviewFrequency: "Monthly",
    reviewer: "founder-eng + mercury-leadership",
    consequences: {
      positive: "Expanded decision rights, increased autonomy budget",
      negative: "Structured support plan, leadership check-ins increase",
    },
  },
  {
    metric: "false_positive_rate",
    reviewFrequency: "Weekly",
    reviewer: "founder-eng + founder-pm",
    consequences: {
      positive: "Maintain current ship cadence",
      negative: "Pause new launches, focus on safety improvements",
    },
  },
];

// ─── Operating Principles ──────────────────────────────────────────────────
const operatingPrinciples: string[] = [
  "Ship fast, measure honestly, iterate. Speed without measurement is recklessness. Measurement without shipping is paralysis.",
  "Default to action over consensus. If you have enough information to make a reasonable decision, make it. Document it. Review it later.",
  "Autonomy is earned through demonstrated judgment, not assumed. The charter expands as trust builds.",
  "Escalation is a tool, not a failure. Escalate early when you're stuck, not after you've burned two weeks.",
  "Guardrails are non-negotiable. No amount of north-star progress excuses a guardrail breach.",
  "Write it down. Decisions, rationale, learnings. If it isn't written, it didn't happen.",
  "Kill quickly. If the data says the idea isn't working, kill it within 48 hours. Sunk cost is not a reason to continue.",
  "Customers over process. If serving the customer requires bending a process, bend the process and update the charter later.",
];

// ─── Charter Validation ────────────────────────────────────────────────────
function validateCharter(): string[] {
  const issues: string[] = [];
  const categories = decisionRights.map((d) => d.category);
  if (new Set(categories).size !== categories.length) {
    issues.push("Duplicate decision categories detected");
  }
  for (const right of decisionRights) {
    if (right.requiresApproval.length === 0 && right.maxDollarImpact > 200000) {
      issues.push(
        `WARNING: "${right.category}" has no approval requirement but $${right.maxDollarImpact} autonomous limit`
      );
    }
  }
  return issues;
}

// ─── Export ─────────────────────────────────────────────────────────────────
export {
  decisionRights,
  escalationRules,
  alignmentCadence,
  accountabilityReviews,
  operatingPrinciples,
  validateCharter,
};
export type {
  DecisionRight,
  EscalationRule,
  AlignmentCadence,
  AccountabilityReview,
};
