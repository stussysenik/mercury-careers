// Brand Voice Alignment Scorer
// Evaluates copy/assets against Mercury's brand voice contract.

export interface VoiceAttribute {
  readonly name: string;
  readonly weight: number;
  readonly signals: readonly string[];
}

export interface VoiceAntiPattern {
  readonly label: string;
  readonly penalty: number;
  readonly matches: readonly RegExp[];
}

export interface VoiceScoreResult {
  readonly overallScore: number;
  readonly attributeScores: ReadonlyArray<{ attribute: string; score: number }>;
  readonly antiPatternHits: ReadonlyArray<{ label: string; count: number }>;
  readonly verdict: 'strong' | 'pass' | 'revise';
  readonly suggestions: readonly string[];
}

const MERCURY_VOICE_ATTRIBUTES: readonly VoiceAttribute[] = [
  {
    name: 'confident-calm',
    weight: 0.25,
    signals: ['clear', 'precise', 'unmistakable', 'assured', 'composed'],
  },
  {
    name: 'craft-forward',
    weight: 0.2,
    signals: ['deliberate', 'intentional', 'considered', 'designed'],
  },
  {
    name: 'warmly-authoritative',
    weight: 0.2,
    signals: ['grounded', 'human', 'direct', 'honest'],
  },
  {
    name: 'culturally-literate',
    weight: 0.2,
    signals: ['referential', 'informed', 'nuanced', 'contextual'],
  },
  {
    name: 'economically-precise',
    weight: 0.15,
    signals: ['efficient', 'measured', 'concise', 'unadorned'],
  },
];

const MERCURY_ANTI_PATTERNS: readonly VoiceAntiPattern[] = [
  {
    label: 'buzzword-speak',
    penalty: 15,
    matches: [/\bsynergy\b/gi, /\bleverage\b/gi, /\bdisrupt(ive)?\b/gi, /\binnovative\b/gi],
  },
  {
    label: 'marketing-hyperbole',
    penalty: 12,
    matches: [/\bamazing\b/gi, /\bincredible\b/gi, /\brevolutionary\b/gi, /\bworld-class\b/gi],
  },
  {
    label: 'corporate-passive-voice',
    penalty: 10,
    matches: [/\bit has been (determined|decided)\b/gi, /\bgoing forward\b/gi, /\bin order to\b/gi],
  },
  {
    label: 'over-explanation',
    penalty: 8,
    matches: [/\bneedless to say\b/gi, /\bit goes without saying\b/gi, /\bas I mentioned\b/gi],
  },
];

function scoreAttributes(text: string): ReadonlyArray<{ attribute: string; score: number }> {
  return MERCURY_VOICE_ATTRIBUTES.map((attr) => {
    const found = attr.signals.filter((s) => text.toLowerCase().includes(s));
    const score = Math.min((found.length / attr.signals.length) * 100, 100);
    return { attribute: attr.name, score: Math.round(score) };
  });
}

function detectAntiPatterns(text: string): ReadonlyArray<{ label: string; count: number }> {
  return MERCURY_ANTI_PATTERNS.map((ap) => {
    const matches = ap.matches.reduce((count, re) => {
      const m = text.match(re);
      return count + (m ? m.length : 0);
    }, 0);
    return { label: ap.label, count: matches };
  }).filter((r) => r.count > 0);
}

function generateSuggestions(
  attributeScores: ReadonlyArray<{ attribute: string; score: number }>,
  antiPatternHits: ReadonlyArray<{ label: string; count: number }>
): readonly string[] {
  const suggestions: string[] = [];
  const weakAttrs = attributeScores.filter((a) => a.score < 40);
  for (const a of weakAttrs) {
    suggestions.push(`Strengthen "${a.attribute}" voice signals`);
  }
  for (const ap of antiPatternHits) {
    suggestions.push(`Remove ${ap.count} instance(s) of "${ap.label}"`);
  }
  return suggestions;
}

export function scoreBrandVoiceAlignment(text: string): VoiceScoreResult {
  const attributeScores = scoreAttributes(text);
  const antiPatternHits = detectAntiPatterns(text);

  const weightedScore = attributeScores.reduce((sum, a) => {
    const weight = MERCURY_VOICE_ATTRIBUTES.find(
      (va) => va.name === a.attribute
    )?.weight ?? 0;
    return sum + a.score * weight;
  }, 0);

  const penalty = antiPatternHits.reduce((sum, ap) => {
    const penaltyVal = MERCURY_ANTI_PATTERNS.find(
      (a) => a.label === ap.label
    )?.penalty ?? 0;
    return sum + ap.count * penaltyVal;
  }, 0);

  const overallScore = Math.max(0, Math.round(weightedScore - penalty));
  const verdict: VoiceScoreResult['verdict'] =
    overallScore >= 75 ? 'strong' : overallScore >= 55 ? 'pass' : 'revise';

  return {
    overallScore,
    attributeScores,
    antiPatternHits,
    verdict,
    suggestions: generateSuggestions(attributeScores, antiPatternHits),
  };
}
