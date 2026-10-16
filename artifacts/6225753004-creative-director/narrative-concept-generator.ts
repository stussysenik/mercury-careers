// Narrative Concept Generator
// Transforms strategy, product truth, customer insight, and cultural observation
// into original narrative concepts aligned with Mercury's brand voice.

export interface NarrativeSeed {
  readonly companyStrategy: string;
  readonly productTruth: string;
  readonly customerInsight: string;
  readonly culturalObservation: string;
}

export interface NarrativeConcept {
  readonly title: string;
  readonly logline: string;
  readonly territory: string;
  readonly audienceResonance: string;
  readonly brandVoiceAlignment: ReadonlyArray<string>;
  readonly filmPrinciple: string;
  readonly diaghilevDisciplines: ReadonlyArray<string>;
  readonly deliverables: ReadonlyArray<string>;
}

const FILM_PRINCIPLES: readonly string[] = [
  'show-don-t-tell',
  'momentum-over-explanation',
  'specificity-creates-universality',
  'constraint-drives-creativity',
  'sound-design-as-storytelling',
  'pacing-as-emotional-architecture',
];

const DISCIPLINE_POOL: readonly string[] = [
  'brand-narrative',
  'brand-design',
  'copywriting',
  'cinematography',
  'sound-design',
  'motion-graphics',
  'color-grading',
  'production-design',
];

function pickPrinciple(seed: NarrativeSeed): string {
  const idx = Math.abs(seed.productTruth.length + seed.culturalObservation.length) % FILM_PRINCIPLES.length;
  return FILM_PRINCIPLES[idx];
}

function pickDisciplines(seed: NarrativeSeed): readonly string[] {
  const base = ['brand-narrative', 'brand-design'];
  const seedLen = seed.companyStrategy.length + seed.customerInsight.length;
  const extras = DISCIPLINE_POOL.filter((_, i) => (seedLen + i) % 3 === 0).slice(0, 3);
  return [...base, ...extras];
}

function deriveTerritory(seed: NarrativeSeed): string {
  const words = seed.productTruth.split(' ').slice(0, 3).join(' ');
  return `Where ${words.toLowerCase()} meets ${seed.culturalObservation.split(' ').slice(0, 2).join(' ').toLowerCase()}`;
}

export function generateNarrativeConcept(seed: NarrativeSeed): NarrativeConcept {
  const principle = pickPrinciple(seed);
  const disciplines = pickDisciplines(seed);
  const territory = deriveTerritory(seed);

  return {
    title: `${seed.customerInsight.split(' ').slice(0, 2).join(' ')} / ${seed.productTruth.split(' ').slice(0, 2).join(' ')}`,
    logline: `${seed.companyStrategy}. ${seed.productTruth}. For those who ${seed.customerInsight.toLowerCase()}.`,
    territory,
    audienceResonance: `Speaks to ${seed.customerInsight.toLowerCase()} — grounded in ${seed.culturalObservation.toLowerCase()}`,
    brandVoiceAlignment: ['confident-calm', 'craft-forward', 'culturally-literate'],
    filmPrinciple: principle,
    diaghilevDisciplines: disciplines,
    deliverables: [
      'narrative-essay',
      'storyboard-treatment',
      'art-direction-framework',
      'production-spec',
      'distribution-plan',
    ],
  };
}

export function validateConceptAgainstBrief(
  concept: NarrativeConcept,
  brief: NarrativeSeed
): { readonly aligned: boolean; readonly gaps: readonly string[] } {
  const gaps: string[] = [];
  if (!concept.territory.includes(brief.productTruth.split(' ')[0].toLowerCase())) {
    gaps.push('Territory does not reflect product truth');
  }
  if (!concept.audienceResonance.includes(brief.customerInsight.split(' ')[0].toLowerCase())) {
    gaps.push('Missing customer insight resonance');
  }
  if (concept.diaghilevDisciplines.length < 3) {
    gaps.push('Insufficient cross-discipline collaboration (Diaghilev minimum: 3)');
  }
  return { aligned: gaps.length === 0, gaps };
}
