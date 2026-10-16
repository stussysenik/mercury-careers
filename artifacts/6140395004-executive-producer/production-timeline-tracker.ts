/**
 * Production Timeline Tracker
 *
 * Executive Producer tool for tracking schedule adherence across creative
 * projects. Surfaces variance early, tracks buffer consumption, and
 * flags when the EP needs to make timeline tradeoffs.
 */

export interface Milestone {
  id: string;
  name: string;
  projectId: string;
  startDate: string; // ISO
  endDate: string; // ISO
  status: "not-started" | "in-progress" | "at-risk" | "blocked" | "complete";
  owner: string;
  dependencies: string[]; // milestone IDs
  bufferDays: number;
}

export interface ProjectTimeline {
  projectId: string;
  projectName: string;
  startDate: string;
  endDate: string;
  milestones: Milestone[];
  totalBufferDays: number;
  consumedBufferDays: number;
}

export interface TimelineHealth {
  projectId: string;
  projectName: string;
  scheduleVarianceDays: number; // negative = ahead, positive = behind
  bufferRemainingDays: number;
  onTrackPercentage: number; // milestones on track
  criticalPathBlocked: boolean;
  flags: TimelineFlag[];
  recommendedActions: string[];
}

export interface TimelineFlag {
  severity: "info" | "warning" | "critical";
  milestoneId: string;
  milestoneName: string;
  detail: string;
}

export function trackTimeline(project: ProjectTimeline, asOf: Date = new Date()): TimelineHealth {
  const flags: TimelineFlag[] = [];
  const recommendedActions: string[] = [];

  const totalMilestones = project.milestones.length;
  const completed = project.milestones.filter((m) => m.status === "complete").length;
  const atRisk = project.milestones.filter((m) => m.status === "at-risk");
  const blocked = project.milestones.filter((m) => m.status === "blocked");

  // Schedule variance: compare planned vs actual progress
  const totalDuration =
    (new Date(project.endDate).getTime() - new Date(project.startDate).getTime()) /
    (1000 * 60 * 60 * 24);
  const elapsedDays =
    Math.max(0, (asOf.getTime() - new Date(project.startDate).getTime()) / (1000 * 60 * 60 * 24));
  const expectedProgressPercent = totalDuration > 0 ? (elapsedDays / totalDuration) * 100 : 100;
  const actualProgressPercent = totalMilestones > 0 ? (completed / totalMilestones) * 100 : 0;
  const scheduleVarianceDays = Math.round(
    ((expectedProgressPercent - actualProgressPercent) / 100) * totalDuration
  );

  // Buffer
  const consumedBufferDays = project.consumedBufferDays;
  const bufferRemainingDays = Math.max(0, project.totalBufferDays - consumedBufferDays);

  // On-track percentage
  const onTrackCount = project.milestones.filter(
    (m) => m.status === "complete" || m.status === "in-progress" || m.status === "not-started"
  ).length;
  const onTrackPercentage = Math.round((onTrackCount / totalMilestones) * 100);

  // Critical path: blocked milestones with dependents
  const blockedIds = new Set(blocked.map((m) => m.id));
  const criticalPathBlocked = project.milestones.some(
    (m) => m.dependencies.some((d) => blockedIds.has(d)) && m.status !== "complete"
  );

  // Flag generation
  for (const m of atRisk) {
    flags.push({
      severity: "warning",
      milestoneId: m.id,
      milestoneName: m.name,
      detail: `"${m.name}" is at risk — owner: ${m.owner}.`,
    });
  }
  for (const m of blocked) {
    flags.push({
      severity: "critical",
      milestoneId: m.id,
      milestoneName: m.name,
      detail: `"${m.name}" is blocked — owner: ${m.owner}. Dependencies downstream may slip.`,
    });
  }

  if (scheduleVarianceDays > 3) {
    flags.push({
      severity: scheduleVarianceDays > 7 ? "critical" : "warning",
      milestoneId: "project-schedule",
      milestoneName: "Project Schedule",
      detail: `${scheduleVarianceDays} days behind planned progress (${actualProgressPercent.toFixed(0)}% vs ${expectedProgressPercent.toFixed(0)}% expected).`,
    });
  }

  if (bufferRemainingDays < 3 && bufferRemainingDays > 0) {
    flags.push({
      severity: "warning",
      milestoneId: "buffer",
      milestoneName: "Schedule Buffer",
      detail: `Only ${bufferRemainingDays} days of buffer remaining of ${project.totalBufferDays} total.`,
    });
  } else if (bufferRemainingDays === 0) {
    flags.push({
      severity: "critical",
      milestoneId: "buffer",
      milestoneName: "Schedule Buffer",
      detail: "All schedule buffer consumed — any further slippage delays launch.",
    });
  }

  // Recommended actions
  if (blocked.length > 0) {
    recommendedActions.push(
      `Unblock: ${blocked.map((m) => `"${m.name}" (${m.owner})`).join(", ")}. EP to meet with owners today.`
    );
  }
  if (criticalPathBlocked) {
    recommendedActions.push(
      "Critical path blocked — resequence non-critical work or add resources to unblock."
    );
  }
  if (scheduleVarianceDays > 5) {
    recommendedActions.push(
      `${scheduleVarianceDays} days behind — consider descoping non-essential deliverables or extending timeline.`
    );
  }
  if (bufferRemainingDays === 0 && scheduleVarianceDays > 0) {
    recommendedActions.push(
      "No buffer remaining and behind schedule — EP decision required: extend timeline or reduce scope."
    );
  }

  return {
    projectId: project.projectId,
    projectName: project.projectName,
    scheduleVarianceDays,
    bufferRemainingDays,
    onTrackPercentage,
    criticalPathBlocked,
    flags,
    recommendedActions,
  };
}

export function generateWeeklyStatusDigest(
  timelines: ProjectTimeline[],
  asOf: Date = new Date()
): string {
  const lines: string[] = [];
  lines.push(`# Production Weekly Status — Week of ${asOf.toISOString().slice(0, 10)}`);
  lines.push("");

  for (const tl of timelines) {
    const health = trackTimeline(tl, asOf);
    const statusEmoji = health.criticalPathBlocked
      ? "🔴"
      : health.flags.some((f) => f.severity === "critical")
        ? "🟠"
        : health.flags.some((f) => f.severity === "warning")
          ? "🟡"
          : "🟢";

    lines.push(`## ${statusEmoji} ${tl.projectName}`);
    lines.push(
      `- Schedule: ${health.scheduleVarianceDays >= 0 ? "+" : ""}${health.scheduleVarianceDays}d variance`
    );
    lines.push(`- Buffer: ${health.bufferRemainingDays}d remaining`);
    lines.push(`- On track: ${health.onTrackPercentage}% milestones`);

    if (health.flags.length > 0) {
      lines.push("- **Flags:**");
      for (const f of health.flags) {
        lines.push(`  - ${f.severity === "critical" ? "🔴" : "🟡"} ${f.detail}`);
      }
    }

    if (health.recommendedActions.length > 0) {
      lines.push("- **EP Actions:**");
      for (const a of health.recommendedActions) {
        lines.push(`  - ${a}`);
      }
    }
    lines.push("");
  }

  return lines.join("\n");
}
