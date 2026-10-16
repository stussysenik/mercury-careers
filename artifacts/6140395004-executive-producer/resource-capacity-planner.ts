/**
 * Resource & Capacity Planner
 *
 * Executive Producer tool for balancing priorities, capacity, staffing, and
 * budget across a portfolio of creative projects. Prevents overcommitment
 * and surfaces tradeoff decisions early.
 */

export interface CreativeProject {
  id: string;
  name: string;
  priority: "P0-launch" | "P1-strategic" | "P2-iterative";
  stage: "briefing" | "creative-dev" | "pre-production" | "production" | "post" | "delivery";
  startDate: string;
  endDate: string;
  budgetUsd: number;
  requiredRoles: TeamRole[];
  creativeDirectorHoursPerWeek: number;
  executiveProducerHoursPerWeek: number;
}

export interface TeamRole {
  role: "creative-director" | "brand-writer" | "art-director" | "designer" | "producer" | "editor" | "motion-designer" | "developer";
  headcount: number;
  hoursPerWeek: number;
  assigned?: string; // person name or "TBD"
}

export interface CapacitySnapshot {
  totalProjects: number;
  activeProjects: number; // not in briefing or delivery
  weeklyBudgetBurnUsd: number;
  roleGaps: RoleGap[];
  overcommitments: Overcommitment[];
  tradeoffSuggestions: TradeoffSuggestion[];
  atRiskProjects: string[]; // project IDs
}

export interface RoleGap {
  role: TeamRole["role"];
  requiredHeadcount: number;
  assignedHeadcount: number;
  gap: number;
  affectedProjects: string[];
  severity: "critical" | "warning";
}

export interface Overcommitment {
  projectId: string;
  projectName: string;
  issue: string;
  suggestedAction: string;
}

export interface TradeoffSuggestion {
  type: "defer" | "descale" | "resequence" | "add-resource";
  detail: string;
  projectsAffected: string[];
  savings?: { budgetUsd?: number; weeks?: number };
}

const WEEKS_PER_MONTH = 4.33;
const MAX_EP_HOURS_PER_WEEK = 45;
const MAX_CD_HOURS_PER_WEEK = 35;

export function planCapacity(projects: CreativeProject[]): CapacitySnapshot {
  const active = projects.filter(
    (p) => p.stage !== "briefing" && p.stage !== "delivery"
  );

  // Budget burn
  const weeklyBudgetBurnUsd = active.reduce((sum, p) => {
    const totalWeeks = Math.max(
      1,
      (new Date(p.endDate).getTime() - new Date(p.startDate).getTime()) /
        (1000 * 60 * 60 * 24 * 7)
    );
    return sum + p.budgetUsd / totalWeeks;
  }, 0);

  // Role aggregation
  const roleDemand = new Map<TeamRole["role"], { headcount: number; projects: Set<string> }>();
  for (const p of active) {
    for (const r of p.requiredRoles) {
      const existing = roleDemand.get(r.role) ?? { headcount: 0, projects: new Set() };
      existing.headcount += r.headcount;
      existing.projects.add(p.id);
      roleDemand.set(r.role, existing);
    }
  }

  // Assume current team capacity (configurable in real use)
  const teamCapacity: Record<TeamRole["role"], number> = {
    "creative-director": 2,
    "brand-writer": 2,
    "art-director": 2,
    "designer": 4,
    "producer": 2,
    "editor": 2,
    "motion-designer": 2,
    "developer": 2,
  };

  const roleGaps: RoleGap[] = [];
  for (const [role, demand] of roleDemand.entries()) {
    const capacity = teamCapacity[role] ?? 0;
    if (demand.headcount > capacity) {
      roleGaps.push({
        role,
        requiredHeadcount: demand.headcount,
        assignedHeadcount: capacity,
        gap: demand.headcount - capacity,
        affectedProjects: Array.from(demand.projects),
        severity: demand.headcount > capacity + 1 ? "critical" : "warning",
      });
    }
  }

  // Overcommitments
  const overcommitments: Overcommitment[] = [];
  for (const p of active) {
    if (p.executiveProducerHoursPerWeek > MAX_EP_HOURS_PER_WEEK) {
      overcommitments.push({
        projectId: p.id,
        projectName: p.name,
        issue: `EP allocated ${p.executiveProducerHoursPerWeek}h/week — exceeds ${MAX_EP_HOURS_PER_WEEK}h sustainable ceiling.`,
        suggestedAction: "Delegate production oversight or descope project timeline.",
      });
    }
    if (p.creativeDirectorHoursPerWeek > MAX_CD_HOURS_PER_WEEK) {
      overcommitments.push({
        projectId: p.id,
        projectName: p.name,
        issue: `CD allocated ${p.creativeDirectorHoursPerWeek}h/week — exceeds ${MAX_CD_HOURS_PER_WEEK}h sustainable ceiling.`,
        suggestedAction: "Add junior creative support or defer to next quarter.",
      });
    }
    const totalRoleHours = p.requiredRoles.reduce((sum, r) => sum + r.hoursPerWeek * r.headcount, 0);
    if (totalRoleHours > 160) {
      overcommitments.push({
        projectId: p.id,
        projectName: p.name,
        issue: `Total role hours ${totalRoleHours}h/week — team is likely over capacity.`,
        suggestedAction: "Stagger workstreams or extend timeline.",
      });
    }
  }

  // At-risk projects (overlapping P0s, gaps in critical roles)
  const p0Projects = active.filter((p) => p.priority === "P0-launch");
  const p0ByWeek = new Map<string, CreativeProject[]>();
  for (const p of p0Projects) {
    const week = getWeekKey(new Date(p.startDate));
    const existing = p0ByWeek.get(week) ?? [];
    existing.push(p);
    p0ByWeek.set(week, existing);
  }
  const atRiskProjects = new Set<string>();
  for (const [, projectsInWeek] of p0ByWeek.entries()) {
    if (projectsInWeek.length > 1) {
      for (const p of projectsInWeek) atRiskProjects.add(p.id);
    }
  }
  // Projects with critical role gaps
  for (const gap of roleGaps) {
    if (gap.severity === "critical") {
      for (const pid of gap.affectedProjects) atRiskProjects.add(pid);
    }
  }

  // Tradeoff suggestions
  const tradeoffSuggestions: TradeoffSuggestion[] = [];
  if (p0Projects.length > 2) {
    const deferrable = [...p0Projects]
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .slice(2);
    if (deferrable.length > 0) {
      tradeoffSuggestions.push({
        type: "resequence",
        detail: `Only 2 P0 launches per quarter recommended. Consider sequencing ${deferrable.map((p) => p.name).join(", ")} after the first two.`,
        projectsAffected: deferrable.map((p) => p.id),
      });
    }
  }

  if (roleGaps.some((g) => g.severity === "critical")) {
    tradeoffSuggestions.push({
      type: "add-resource",
      detail: "Critical role gaps detected. Engage freelance/agency support or defer lowest-priority project.",
      projectsAffected: roleGaps.filter((g) => g.severity === "critical").flatMap((g) => g.affectedProjects),
    });
  }

  const totalBudget = active.reduce((sum, p) => sum + p.budgetUsd, 0);
  if (totalBudget > 1_500_000) {
    tradeoffSuggestions.push({
      type: "descale",
      detail: `Active portfolio budget $${(totalBudget / 1_000_000).toFixed(1)}M — consider deferring P2 projects to manage cash flow.`,
      projectsAffected: active.filter((p) => p.priority === "P2-iterative").map((p) => p.id),
      savings: { budgetUsd: active.filter((p) => p.priority === "P2-iterative").reduce((s, p) => s + p.budgetUsd, 0) },
    });
  }

  return {
    totalProjects: projects.length,
    activeProjects: active.length,
    weeklyBudgetBurnUsd: Math.round(weeklyBudgetBurnUsd),
    roleGaps,
    overcommitments,
    tradeoffSuggestions,
    atRiskProjects: Array.from(atRiskProjects),
  };
}

function getWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}
