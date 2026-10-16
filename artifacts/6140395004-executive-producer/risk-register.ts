/**
 * Risk Register & Stakeholder Management
 *
 * Executive Producer tool for identifying, assessing, and mitigating
# Production risks across the creative portfolio.
 */

export type RiskCategory =
  | "creative"
  | "schedule"
  | "budget"
  | "vendor"
  | "staffing"
  | "stakeholder"
  | "compliance"
  | "external";

export type RiskSeverity = "low" | "medium" | "high" | "critical";
export type RiskStatus = "identified" | "mitigating" | "resolved" | "accepted" | "escalated";

export interface Risk {
  id: string;
  projectId: string;
  projectName: string;
  category: RiskCategory;
  description: string;
  probability: number; // 0-1
  impact: RiskSeverity;
  severityScore: number; // computed: probability * impact_weight
  status: RiskStatus;
  owner: string;
  identifiedDate: string;
  mitigationPlan: string;
  contingencyPlan: string;
  triggerEvent?: string; // what would make this risk materialize
  escalationPath?: string[];
  relatedStakeholders: string[];
}

export interface StakeholderAction {
  stakeholder: string;
  role: "decision-maker" | "approver" | "informed" | "contributor";
  projectId: string;
  action: string;
  dueDate: string;
  status: "pending" | "in-progress" | "complete" | "overdue";
}

export interface RegisterSummary {
  totalRisks: number;
  byStatus: Record<RiskStatus, number>;
  byCategory: Record<RiskCategory, number>;
  criticalOpen: Risk[];
  highOpen: Risk[];
  overdueActions: StakeholderAction[];
  escalatedRisks: Risk[];
  portfolioExposureScore: number; // 0-1000
}

const IMPACT_WEIGHTS: Record<RiskSeverity, number> = {
  low: 1,
  medium: 3,
  high: 6,
  critical: 10,
};

export function computeSeverityScore(probability: number, impact: RiskSeverity): number {
  return Math.round(probability * IMPACT_WEIGHTS[impact] * 100) / 100;
}

export function summarizeRegister(
  risks: Risk[],
  actions: StakeholderAction[],
  asOf: Date = new Date()
): RegisterSummary {
  const byStatus: Record<RiskStatus, number> = {
    identified: 0,
    mitigating: 0,
    resolved: 0,
    accepted: 0,
    escalated: 0,
  };
  const byCategory: Record<RiskCategory, number> = {
    creative: 0,
    schedule: 0,
    budget: 0,
    vendor: 0,
    staffing: 0,
    stakeholder: 0,
    compliance: 0,
    external: 0,
  };

  for (const r of risks) {
    byStatus[r.status]++;
    byCategory[r.category]++;
  }

  const open = risks.filter((r) => r.status !== "resolved" && r.status !== "accepted");
  const criticalOpen = open
    .filter((r) => r.impact === "critical")
    .sort((a, b) => b.severityScore - a.severityScore);
  const highOpen = open
    .filter((r) => r.impact === "high")
    .sort((a, b) => b.severityScore - a.severityScore);
  const escalatedRisks = risks.filter((r) => r.status === "escalated");

  const overdueActions = actions.filter(
    (a) => a.status !== "complete" && new Date(a.dueDate) < asOf
  );

  // Portfolio exposure: sum of severity scores for open risks, scaled
  const portfolioExposureScore = Math.min(
    1000,
    Math.round(open.reduce((sum, r) => sum + r.severityScore * 10, 0))
  );

  return {
    totalRisks: risks.length,
    byStatus,
    byCategory,
    criticalOpen,
    highOpen,
    overdueActions,
    escalatedRisks,
    portfolioExposureScore,
  };
}

export function generateRiskReport(summary: RegisterSummary): string {
  const lines: string[] = [];
  lines.push(`# Risk Register Summary`);
  lines.push("");
  lines.push(`**Portfolio Exposure Score:** ${summary.portfolioExposureScore}/1000`);
  lines.push(`**Total Risks:** ${summary.totalRisks}`);
  lines.push("");

  lines.push("## Open Critical Risks");
  if (summary.criticalOpen.length === 0) {
    lines.push("None.");
  } else {
    for (const r of summary.criticalOpen.slice(0, 10)) {
      lines.push(
        `- **${r.projectName}** | ${r.category} | Score ${r.severityScore} | Owner: ${r.owner}`
      );
      lines.push(`  - ${r.description}`);
      lines.push(`  - Mitigation: ${r.mitigationPlan}`);
    }
  }
  lines.push("");

  lines.push("## Open High Risks");
  if (summary.highOpen.length === 0) {
    lines.push("None.");
  } else {
    for (const r of summary.highOpen.slice(0, 10)) {
      lines.push(
        `- **${r.projectName}** | ${r.category} | Score ${r.severityScore} | Owner: ${r.owner}`
      );
      lines.push(`  - ${r.description}`);
    }
  }
  lines.push("");

  lines.push("## Overdue Stakeholder Actions");
  if (summary.overdueActions.length === 0) {
    lines.push("None.");
  } else {
    for (const a of summary.overdueActions) {
      lines.push(
        `- ${a.stakeholder} (${a.role}) — ${a.action} [${a.projectId}] due ${a.dueDate}`
      );
    }
  }
  lines.push("");

  lines.push("## Status Breakdown");
  lines.push(`| Status | Count |`);
  lines.push(`| --- | --- |`);
  for (const [status, count] of Object.entries(summary.byStatus)) {
    lines.push(`| ${status} | ${count} |`);
  }
  lines.push("");

  return lines.join("\n");
}

export function shouldEscalateToVP(risk: Risk, summary: RegisterSummary): { escalate: boolean; reason: string } {
  if (risk.impact === "critical" && risk.probability > 0.6) {
    return {
      escalate: true,
      reason: `Critical risk with ${(risk.probability * 100).toFixed(0)}% probability requires VP awareness.`,
    };
  }
  if (summary.portfolioExposureScore > 700) {
    return {
      escalate: true,
      reason: `Portfolio exposure ${summary.portfolioExposureScore}/1000 exceeds threshold — VP should review resource allocation.`,
    };
  }
  if (risk.status === "escalated") {
    return {
      escalate: true,
      reason: "Risk already in escalated status.",
    };
  }
  return { escalate: false, reason: "Within EP authority to manage." };
}
