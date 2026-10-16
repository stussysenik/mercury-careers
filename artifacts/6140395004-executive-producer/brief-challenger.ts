/**
 * Brief Challenger
 *
 * Executive Producer tool for evaluating incoming creative briefs before
 * they enter production. Embodies the EP's responsibility to "challenge
 * underdeveloped briefs" and "protect bold ideas" by ensuring briefs are
 * strategically sound, properly scoped, and worthy of the team's craft.
 */

export interface BriefInput {
  title: string;
  objective: string;
  audience: string;
  channels: string[];
  successMetric: string;
  budgetUsd: number;
  deadline: string; // ISO date
  backgroundContext: string;
  competitiveLandscape?: string;
  mandatories: string[];
  creativeTerritory?: string;
}

export interface BriefCritique {
  overallVerdict: "ready-to-produce" | "needs-development" | "reject-and-redraft";
  score: number; // 0-100
  dimensionScores: {
    strategicClarity: number;
    audiencePrecision: number;
    channelAppropriate: number;
    metricDefined: number;
    scopeRealistic: number;
    creativeOpportunity: number;
  };
  issues: BriefIssue[];
  challenges: string[]; // Direct questions the EP should ask the brief author
  suggestions: string[];
  estimatedProductionComplexity: "low" | "medium" | "high" | "very-high";
  recommendedTeamSize: number;
  recommendedTimelineDays: number;
}

export interface BriefIssue {
  dimension: string;
  severity: "blocking" | "warning" | "observation";
  detail: string;
}

const BLOCKING_THRESHOLD_SCORE = 60;
const MIN_OBJECTIVE_LENGTH = 50;
const MIN_AUDIENCE_LENGTH = 30;
const MIN_CONTEXT_LENGTH = 100;

export function challengeBrief(brief: BriefInput): BriefCritique {
  const issues: BriefIssue[] = [];
  const challenges: string[] = [];
  const suggestions: string[] = [];

  // --- Strategic clarity ---
  let strategicClarity = 0;
  if (brief.objective.length < MIN_OBJECTIVE_LENGTH) {
    issues.push({
      dimension: "strategicClarity",
      severity: "blocking",
      detail: `Objective is ${brief.objective.length} chars — under ${MIN_OBJECTIVE_LENGTH}. Too vague to produce against.`,
    });
    challenges.push("What specific behavior change are we driving? 'Awareness' is not an objective.");
    strategicClarity += 10;
  } else {
    strategicClarity += 40;
    const hasVerb =
      /increase|drive|shift|convert|reduce|grow|launch|establish/i.test(brief.objective);
    if (!hasVerb) {
      issues.push({
        dimension: "strategicClarity",
        severity: "warning",
        detail: "Objective lacks an action verb — reads like context, not a goal.",
      });
      challenges.push("Rewrite the objective starting with the action we want the audience to take.");
      strategicClarity += 10;
    } else {
      strategicClarity += 30;
    }
    const hasTimeframe = /by|within|q[1-4]|202[6-9]/i.test(brief.objective);
    if (!hasTimeframe) {
      issues.push({
        dimension: "strategicClarity",
        severity: "warning",
        detail: "No timeframe in objective — makes success metric unmoored.",
      });
      suggestions.push("Add a timeframe to the objective (e.g., 'within 90 days of launch').");
      strategicClarity += 10;
    } else {
      strategicClarity += 20;
    }
  }

  // --- Audience precision ---
  let audiencePrecision = 0;
  if (brief.audience.length < MIN_AUDIENCE_LENGTH) {
    issues.push({
      dimension: "audiencePrecision",
      severity: "blocking",
      detail: "Audience definition too brief to brief a creative team against.",
    });
    challenges.push("Who exactly? Segment, role, behavior — not just a demographic label.");
    audiencePrecision += 10;
  } else {
    audiencePrecision += 50;
    const isGeneric = /everyone|all customers|mass market|general public/i.test(brief.audience);
    if (isGeneric) {
      issues.push({
        dimension: "audiencePrecision",
        severity: "blocking",
        detail: "Audience is generic — 'everyone' is not a brief.",
      });
      challenges.push("If the audience is 'everyone,' the brief is unfocused. Who is the *first* audience that matters?");
      audiencePrecision -= 30;
    } else {
      audiencePrecision += 50;
    }
  }

  // --- Channel appropriateness ---
  let channelAppropriate = 0;
  if (brief.channels.length === 0) {
    issues.push({
      dimension: "channelAppropriate",
      severity: "blocking",
      detail: "No channels specified — production scope is undefined.",
    });
    challenges.push("Where will this live? Channel choice shapes creative form.");
    channelAppropriate += 0;
  } else {
    channelAppropriate += 60;
    if (brief.channels.length > 5) {
      issues.push({
        dimension: "channelAppropriate",
        severity: "warning",
        detail: `${brief.channels.length} channels — risk of diluted craft. Prioritize.`,
      });
      suggestions.push("Rank channels by impact. Lead with the 2-3 that matter most.");
      channelAppropriate += 10;
    } else {
      channelAppropriate += 40;
    }
  }

  // --- Success metric defined ---
  let metricDefined = 0;
  if (!brief.successMetric || brief.successMetric.length < 20) {
    issues.push({
      dimension: "metricDefined",
      severity: "blocking",
      detail: "Success metric absent or too vague.",
    });
    challenges.push("How will we measure success? What number, what tool, what timeline?");
    metricDefined += 10;
  } else {
    metricDefined += 60;
    const hasNumber = /\d+|%|bps|pp (lift|increase|growth)/i.test(brief.successMetric);
    if (!hasNumber) {
      issues.push({
        dimension: "metricDefined",
        severity: "warning",
        detail: "Metric lacks a numeric target — can't evaluate success honestly.",
      });
      suggestions.push("Add a specific numeric target (e.g., '15pp lift in application rate').");
      metricDefined += 10;
    } else {
      metricDefined += 40;
    }
  }

  // --- Scope realism ---
  const daysToDeadline = Math.max(
    0,
    (new Date(brief.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const recommendedDays = estimateProductionDays(brief.channels.length, brief.mandatories.length);
  let scopeRealistic = 100;
  if (daysToDeadline < recommendedDays * 0.5) {
    issues.push({
      dimension: "scopeRealistic",
      severity: "blocking",
      detail: `${Math.round(daysToDeadline)} days to deadline but ${recommendedDays} days recommended. Timeline is unrealistic.`,
    });
    challenges.push("This timeline forces craft compromises. What can we defer or descope?");
    scopeRealistic = 20;
  } else if (daysToDeadline < recommendedDays * 0.75) {
    issues.push({
      dimension: "scopeRealistic",
      severity: "warning",
      detail: "Timeline is tight — minimal buffer for creative iteration.",
    });
    suggestions.push("Add a 20% timeline buffer or reduce channel scope.");
    scopeRealistic = 60;
  } else {
    scopeRealistic = 100;
  }

  // --- Creative opportunity ---
  let creativeOpportunity = 50;
  if (brief.creativeTerritory && brief.creativeTerritory.length > 20) {
    creativeOpportunity += 30;
  }
  if (brief.competitiveLandscape && brief.competitiveLandscape.length > 30) {
    creativeOpportunity += 20;
  } else {
    issues.push({
      dimension: "creativeOpportunity",
      severity: "observation",
      detail: "No competitive context — harder to brief differentiation.",
    });
    suggestions.push("Add competitive landscape: what does the audience see from competitors?");
  }

  // --- Aggregate ---
  const dimensionScores = {
    strategicClarity: Math.max(0, Math.min(100, strategicClarity)),
    audiencePrecision: Math.max(0, Math.min(100, audiencePrecision)),
    channelAppropriate: Math.max(0, Math.min(100, channelAppropriate)),
    metricDefined: Math.max(0, Math.min(100, metricDefined)),
    scopeRealistic,
    creativeOpportunity: Math.max(0, Math.min(100, creativeOpportunity)),
  };

  const score = Math.round(
    Object.values(dimensionScores).reduce((sum, v) => sum + v, 0) / 6
  );

  const blockingCount = issues.filter((i) => i.severity === "blocking").length;

  let overallVerdict: BriefCritique["overallVerdict"];
  if (blockingCount > 0 || score < BLOCKING_THRESHOLD_SCORE) {
    overallVerdict = "reject-and-redraft";
  } else if (score < 80) {
    overallVerdict = "needs-development";
  } else {
    overallVerdict = "ready-to-produce";
  }

  const { complexity, teamSize, timelineDays } = deriveProductionNeeds(brief, recommendedDays);

  return {
    overallVerdict,
    score,
    dimensionScores,
    issues,
    challenges,
    suggestions,
    estimatedProductionComplexity: complexity,
    recommendedTeamSize: teamSize,
    recommendedTimelineDays: timelineDays,
  };
}

function estimateProductionDays(channelCount: number, mandatoryCount: number): number {
  let base = 35; // standard brand campaign
  base += channelCount * 5;
  base += mandatoryCount * 3;
  return base;
}

function deriveProductionNeeds(
  brief: BriefInput,
  recommendedDays: number
): { complexity: BriefCritique["estimatedProductionComplexity"]; teamSize: number; timelineDays: number } {
  const channelCount = brief.channels.length;
  let complexity: BriefCritique["estimatedProductionComplexity"] = "medium";
  let teamSize = 4;

  if (channelCount >= 5 || brief.budgetUsd > 500000) {
    complexity = "very-high";
    teamSize = 8;
  } else if (channelCount >= 3 || brief.budgetUsd > 150000) {
    complexity = "high";
    teamSize = 6;
  } else if (channelCount <= 1 && brief.budgetUsd < 50000) {
    complexity = "low";
    teamSize = 3;
  }

  return { complexity, teamSize, timelineDays: recommendedDays };
}
