// Storyboard-to-Production Workflow Tracker
// Maps creative assets through production stages with discipline handoffs and gates.

export type ProductionStage =
  | 'narrative-concept'
  | 'storyboard'
  | 'art-direction'
  | 'pre-production'
  | 'production'
  | 'post-production'
  | 'delivery';

export type Discipline =
  | 'brand-narrative'
  | 'brand-design'
  | 'writing'
  | 'production'
  | 'creative-director';

export interface GateCheck {
  readonly id: string;
  readonly label: string;
  readonly discipline: Discipline;
  readonly validator: (asset: CreativeAsset) => boolean;
}

export interface CreativeAsset {
  readonly id: string;
  readonly title: string;
  readonly stage: ProductionStage;
  readonly disciplines: readonly Discipline[];
  readonly approvedBy: Partial<Record<Discipline, boolean>>;
  readonly gates: readonly GateCheck[];
  readonly metadata: Record<string, unknown>;
}

export interface StageTransition {
  readonly from: ProductionStage;
  readonly to: ProductionStage;
  readonly requiredApprovals: readonly Discipline[];
  readonly gates: readonly string[];
}

const PRODUCTION_PIPELINE: readonly StageTransition[] = [
  {
    from: 'narrative-concept',
    to: 'storyboard',
    requiredApprovals: ['brand-narrative', 'creative-director'],
    gates: ['idea-crystallized', 'strategy-aligned'],
  },
  {
    from: 'storyboard',
    to: 'art-direction',
    requiredApprovals: ['brand-design', 'creative-director'],
    gates: ['visual-language-defined', 'film-principles-applied'],
  },
  {
    from: 'art-direction',
    to: 'pre-production',
    requiredApprovals: ['production', 'creative-director'],
    gates: ['budget-approved', 'timeline-set', 'talent-locked'],
  },
  {
    from: 'pre-production',
    to: 'production',
    requiredApprovals: ['production', 'brand-narrative'],
    gates: ['shoots-scheduled', 'script-located'],
  },
  {
    from: 'production',
    to: 'post-production',
    requiredApprovals: ['production'],
    gates: ['principal-photography-complete', 'daily-reviewed'],
  },
  {
    from: 'post-production',
    to: 'delivery',
    requiredApprovals: ['brand-design', 'brand-narrative', 'creative-director'],
    gates: ['color-approved', 'sound-mixed', 'final-cut-locked'],
  },
  {
    from: 'delivery',
    to: 'delivery',
    requiredApproviews: [],
    gates: [],
  },
] as const;

export function canAdvance(asset: CreativeAsset): {
  readonly canAdvance: boolean;
  readonly missingApprovals: readonly Discipline[];
  readonly failedGates: readonly string[];
} {
  const transition = PRODUCTION_PIPELINE.find((t) => t.from === asset.stage);
  if (!transition) return { canAdvance: false, missingApprovals: [], failedGates: [] };

  const missingApprovals = transition.requiredApprovals.filter(
    (d) => !asset.approvedBy[d]
  );
  const failedGates = asset.gates.filter((g) => !g.validator(asset)).map((g) => g.id);

  return {
    canAdvance: missingApprovals.length === 0 && failedGates.length === 0,
    missingApprovals,
    failedGates,
  };
}

export function getRequiredDisciplines(stage: ProductionStage): readonly Discipline[] {
  const transition = PRODUCTION_PIPELINE.find((t) => t.to === stage);
  return transition?.requiredApprovals ?? [];
}

export function validateProductionReadiness(asset: CreativeAsset): {
  readonly ready: boolean;
  readonly blockers: readonly string[];
} {
  const blockers: string[] = [];
  const { missingApprovals, failedGates } = canAdvance(asset);

  if (missingApprovals.length > 0) {
    blockers.push(`Missing approvals: ${missingApprovals.join(', ')}`);
  }
  if (failedGates.length > 0) {
    blockers.push(`Failed gates: ${failedGates.join(', ')}`);
  }

  return { ready: blockers.length === 0, blockers };
}
