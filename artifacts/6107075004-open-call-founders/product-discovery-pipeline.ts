/**
 * Mercury Product Discovery Pipeline
 * Open Call for Founders — From Problem Identification to Shipped Impact
 * 
 * A structured pipeline for finding, validating, building, and measuring
 * product opportunities. Designed for autonomous founder teams operating
 * at startup speed inside Mercury's product surface.
 * 
 * Pipeline stages:
 * 1. Scan — Systematically identify product gaps
 * 2. Validate — Confirm the problem is real and worth solving
 * 3. Prototype — Build a minimal version that tests the core hypothesis
 * 4. Measure — Run a controlled experiment with honest metrics
 * 5. Decide — Ship, iterate, or kill based on evidence
 * 6. Scale — Expand rollout if impact is proven
 */

import { z } from "zod";

// ─── Stage 1: Scan ─────────────────────────────────────────────────────────
const ScanInputSchema = z.object({
  productArea: z.enum([
    "business-banking",
    "books",
    "cards-spend",
    "payments-invoicing",
    "intelligence",
  ]),
  signals: z.array(
    z.enum([
      "support_tickets",
      "user_interviews",
      "analytics_dropoff",
      "competitor_gap",
      "internal_complaint",
      "regulatory_change",
    ])
  ),
});

interface Gap {
  id: string;
  workflow: string;
  signalSource: string;
  painScore: number; // 1-10
  reachEstimate: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  competitorHasSolved: boolean;
  mercuryUniqueAdvantage: boolean;
}

function scanProductSurface(input: z.infer<typeof ScanInputSchema>): Gap[] {
  // In production: query support ticket DB, analytics, user research repository
  const gapDatabase: Gap[] = [
    {
      id: "gap-001",
      workflow: "Working capital loan pre-qualification from cash flow patterns",
      signalSource: "support_tickets",
      painScore: 8.2,
      reachEstimate: "12,000 businesses/quarter",
      frequency: "quarterly",
      competitorHasSolved: false,
      mercuryUniqueAdvantage: true,
    },
    {
      id: "gap-002",
      workflow: "Card-to-AP reconciliation with NLP vendor matching",
      signalSource: "analytics_dropoff",
      painScore: 9.1,
      reachEstimate: "8,500 active customers/month",
      frequency: "daily",
      competitorHasSolved: false,
      mercuryUniqueAdvantage: true,
    },
    {
      id: "gap-003",
      workflow: "AI-powered book categorization for non-standard transactions",
      signalSource: "user_interviews",
      painScore: 7.4,
      reachEstimate: "25,000 books customers/month",
      frequency: "daily",
      competitorHasSolved: true,
      mercuryUniqueAdvantage: false,
    },
  ];

  return gapDatabase
    .filter((g) => input.signals.includes(g.signalSource as any))
    .sort((a, b) => b.painScore - a.painScore);
}

// ─── Stage 2: Validate ─────────────────────────────────────────────────────
interface ValidationResult {
  gapId: string;
  validated: boolean;
  method: string;
  evidence: string;
  estimatedImpact: {
    usersAffected: number;
    revenueImpactAnnual: number;
    effortWeeks: number;
  };
  recommendation: "proceed" | "pivot" | "kill";
}

function validateGap(gap: Gap): ValidationResult {
  // In production: run user interviews, check analytics, estimate market size
  const validated = gap.painScore >= 7.0 && gap.reachEstimate !== "0";
  return {
    gapId: gap.id,
    validated,
    method: "pain_score + reach + mercury_advantage",
    evidence: `Pain score ${gap.painScore}/10, reach ${gap.reachEstimate}, Mercury advantage: ${gap.mercuryUniqueAdvantage}`,
    estimatedImpact: {
      affectedUsers: parseInt(gap.reachEstimate.replace(/[^0-9]/g "", "")) || 0,
      revenueImpactAnnual: gap.painScore * 100000,
      effortWeeks: gap.competitorHasSolved ? 4 : 8,
    },
    recommendation: validated ? "proceed" : "kill",
  };
}

// ─── Stage 3: Prototype ────────────────────────────────────────────────────
interface Prototype {
  gapId: string;
  hypothesis: string;
  minimalImplementation: string;
  testMethod: string;
  successCriteria: string;
  maxBuildDays: number;
}

function buildPrototype(gap: Gap): Prototype {
  const prototypes: Record<string, Prototype> = {
    "gap-001": {
      gapId: gap.id,
      hypothesis:
        "AI analysis of cash flow patterns can pre-qualify borrowers with 90% accuracy",
      minimalImplementation:
        "Script that reads checking account transactions, scores cash flow stability, returns pre-qualification decision",
      testMethod:
        "Run on 500 historical applications, compare AI decision to actual underwriting outcome",
      successCriteria:
        "AI pre-qualification matches underwriter decision in >= 85% of cases",
      maxBuildDays: 14,
    },
    "gap-002": {
      gapId: gap.id,
      hypothesis:
        "NLP vendor matching can auto-reconcile 70% of card transactions with AP invoices",
      minimalImplementation:
        "Matching engine using merchant name, amount, and date proximity to correlate card txns with AP bills",
      testMethod:
        "Run on 30 days of customer card+AP data, measure auto-match rate vs manual",
      successCriteria: ">= 70% auto-match rate with < 2% false positive rate",
      maxBuildDays: 21,
    },
  };
  return (
    prototypes[gap.id] ?? {
      gapId: gap.id,
      hypothesis: "Define hypothesis for this gap",
      minimalImplementation: "Minimal version goes here",
      testMethod: "How to test",
      successCriteria: "What success looks like",
      maxBuildDays: 14,
    }
  );
}

// ─── Stage 4: Measure ──────────────────────────────────────────────────────
interface ExperimentResult {
  prototypeId: string;
  hypothesis: string;
  result: "proven" | "disproven" | "inconclusive";
  primaryMetric: string;
  controlValue: number;
  treatmentValue: number;
  relativeLift: number;
  statisticallySignificant: boolean;
  guardrailBreaches: string[];
  recommendation: "ship" | "iterate" | "kill";
}

function runExperiment(prototype: Prototype): ExperimentResult {
  // In production: actual A/B test with real users
  return {
    prototypeId: prototype.gapId,
    hypothesis: prototype.hypothesis,
    result: "inconclusive",
    primaryMetric: prototype.successCriteria,
    controlValue: 0,
    treatmentValue: 0,
    relativeLift: 0,
    statisticallySignificant: false,
    guardrailBreaches: [],
    recommendation: "iterate",
  };
}

// ─── Stage 5: Decide ───────────────────────────────────────────────────────
type Decision = "ship" | "iterate" | "pivot" | "kill";

function makeDecision(experiment: ExperimentResult): {
  decision: Decision;
  rationale: string;
  nextAction: string;
} {
  if (experiment.guardrailBreaches.length > 0) {
    return {
      decision: "kill",
      rationale: "Guardrail metric breached — safety cannot be compromised",
      nextAction: "Conduct root cause analysis, document learnings, move to next gap",
    };
  }
  if (experiment.result === "proven" && experiment.statisticallySignificant) {
    return {
      decision: "ship",
      rationale: `Primary metric showed ${experiment.relativeLift.toFixed(1)}% positive lift, statistically significant`,
      nextAction: "Increase rollout from 5% to 25% over 2 weeks, monitor guardrails",
    };
  }
  if (experiment.result === "disproven" && experiment.statisticallySignificant) {
    return {
      decision: "kill",
      rationale: `Primary metric showed ${experiment.relativeLift.toFixed(1)}% negative lift, statistically significant`,
      nextAction: "Document hypothesis and result, move to next gap within 48 hours",
    };
  }
  return {
    decision: "iterate",
    rationale: "Result inconclusive — need more data or refined hypothesis",
    nextAction: "Adjust hypothesis, reduce scope, run another 7-day iteration",
  };
}

// ─── Stage 6: Scale ────────────────────────────────────────────────────────
interface ScalePlan {
  currentRollout: number;
  targetRollout: number;
  stages: { rollout: number; durationDays: number; exitCriteria: string }[];
}

function planScale(decision: Decision): ScalePlan | null {
  if (decision !== "ship") return null;
  return {
    currentRollout: 5,
    targetRollout: 100,
    stages: [
      {
        rollout: 5,
        durationDays: 7,
        exitCriteria: "Guardrail metrics healthy, primary metric positive",
      },
      {
        rollout: 25,
        durationDays: 7,
        exitCriteria: "Guardrail metrics healthy, primary metric trending positive",
      },
      {
        rollout: 50,
        durationDays: 14,
        exitCriteria: "Guardrail metrics healthy, primary metric significant positive lift",
      },
      {
        rollout: 100,
        durationDays: 14,
        exitCriteria: "Guardrail metrics healthy, primary metric stable positive lift",
      },
    ],
  };
}

// ─── Pipeline Runner ───────────────────────────────────────────────────────
interface PipelineState {
  currentStage: "scan" | "validate" | "prototype" | "measure" | "decide" | "scale";
  gap: Gap | null;
  validation: ValidationResult | null;
  prototype: Prototype | null;
  experiment: ExperimentResult | null;
  decision: Decision | null;
  scalePlan: ScalePlan | null;
}

function runPipeline(input: z.infer<typeof ScanInputSchema>): PipelineState {
  // Stage 1: Scan
  const gaps = scanProductSurface(input);
  const topGap = gaps[0];
  if (!topGap) {
    return { currentStage: "scan", gap: null, validation: null, prototype: null, experiment: null, decision: null, scalePlan: null };
  }

  // Stage 2: Validate
  const validation = validateGap(topGap);
  if (!validation.validated) {
    return { currentStage: "validate", gap: topGap, validation, prototype: null, experiment: null, decision: null, scalePlan: null };
  }

  // Stage 3: Prototype
  const prototype = buildPrototype(topGap);

  // Stage 4: Measure
  const experiment = runExperiment(prototype);

  // Stage 5: Decide
  const { decision } = makeDecision(experiment);

  // Stage 6: Scale
  const scalePlan = planScale(decision);

  return {
    currentStage: scalePlan ? "scale" : "decide",
    gap: topGap,
    validation,
    prototype,
    experiment,
    decision,
    scalePlan,
  };
}

// ─── Export ─────────────────────────────────────────────────────────────────
export {
  scanProductSurface,
  validateGap,
  buildPrototype,
  runExperiment,
  makeDecision,
  planScale,
  runPipeline,
  ScanInputSchema,
};
export type {
  Gap,
  ValidationResult,
  Prototype,
  ExperimentResult,
  Decision,
  ScalePlan,
  PipelineState,
};

// ─── Demo run ───────────────────────────────────────────────────────────────
if (require.main === module) {
  const state = runPipeline({
    productArea: "business-banking",
    signals: ["support_tickets", "analytics_dropoff"],
  });
  console.log(JSON.stringify(state, null, 2));
}
