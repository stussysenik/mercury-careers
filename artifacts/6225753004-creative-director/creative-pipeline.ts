/**
 * Creative Automation Pipeline Scaffold
 *
 * Automates coordination of creative assets across Brand Narrative, Design, and Writing.
 * Tracks handoffs, validates brand contract compliance, and manages production timelines.
 *
 * Grounded in Mercury's brand ethos:
 * - Saarinen's transparency: every decision visible and accountable
 * - Eames' Powers of Ten: every detail matters at every scale
 * - Diaghilev's cross-discipline collaboration: crafts working in concert
 */

export interface CreativeAsset {
  id: string
  type: 'storyboard' | 'script' | 'design' | 'copy' | 'film' | 'sound' | 'photography'
  status: 'draft' | 'in-review' | 'approved' | 'in-production' | 'delivered' | 'archived'
  owner: string
  discipline: 'brand-narrative' | 'brand-design' | 'writing' | 'production' | 'film' | 'photography'
  briefId: string
  version: number
  createdAt: string
  updatedAt: string
  handoffReady: boolean
  brandComplianceScore: number | null
  nextReviewers: string[]
  productionDeadline: string | null
}

export interface CreativeBrief {
  id: string
  title: string
  objective: string
  audience: string
  keyMessage: string
  deliverables: CreativeAsset[]
  timeline: ProductionTimeline
  status: 'concept' | 'briefing' | 'production' | 'delivery' | 'complete'
  createdAt: string
}

export interface ProductionTimeline {
  concept: string
  scripting: string
  preProduction: string
  production: string
  postProduction: string
  delivery: string
}

export interface DisciplineHandoff {
  from: CreativeAsset['discipline']
  to: CreativeAsset['discipline']
  requiredReviews: number
  autoAdvance: boolean
  notifyChannels: string[]
}

// Brand contract validation rules (mirrors brand-guidelines.yaml)
export const brandContractRules = {
  voiceAttributes: ['clarity', 'precision', 'warmth', 'confidence', 'craft'],
  antiPatterns: ['jargon', 'hedging', 'hype', 'generic-banking-voice', 'exclamation-points'],
  tonalShifts: {
    'customer-onboarding': { warmth: 0.8, confidence: 0.6, clarity: 0.9 },
    'product-launch': { confidence: 0.8, clarity: 0.9, warmth: 0.7 },
    'error-states': { clarity: 1.0, warmth: 0.9, confidence: 0.4 },
    'thought-leadership': { confidence: 0.7, clarity: 0.8, warmth: 0.5 },
  },
} as const

export const disciplineHandoffMap: DisciplineHandoff[] = [
  {
    from: 'brand-narrative',
    to: 'writing',
    requiredReviews: 2,
    autoAdvance: false,
    notifyChannels: ['#brand-narrative', '#writing'],
  },
  {
    from: 'writing',
    to: 'brand-design',
    requiredReviews: 2,
    autoAdvance: false,
    notifyChannels: ['#writing', '#brand-design'],
  },
  {
    from: 'brand-design',
    to: 'production',
    requiredReviews: 3,
    autoAdvance: false,
    notifyChannels: ['#brand-design', '#production'],
  },
  {
    from: 'production',
    to: 'brand-narrative',
    requiredReviews: 1,
    autoAdvance: true,
    notifyChannels: ['#production', '#brand-narrative'],
  },
]

/**
 * Validates if an asset is ready for handoff to the next discipline.
 */
export function validateHandoffReadiness(asset: CreativeAsset): {
  ready: boolean
  blockers: string[]
} {
  const blockers: string[] = []

  if (asset.status !== 'approved') {
    blockers.push(`Asset status is '${asset.status}', must be 'approved'`)
  }

  if (asset.brandComplianceScore === null) {
    blockers.push('Brand compliance score not yet calculated')
  } else if (asset.brandComplianceScore < 0.85) {
    blockers.push(`Brand compliance score ${asset.brandComplianceScore} below threshold (0.85)`)
  }

  if (asset.nextReviewers.length === 0) {
    blockers.push('No reviewers assigned for next stage')
  }

  return { ready: blockers.length === 0, blockers }
}

/**
 * Triggers the handoff workflow when an asset is approved.
 */
export function initiateHandoff(asset: CreativeAsset): {
  success: boolean
  message: string
  notifications: string[]
} {
  const { ready, blockers } = validateHandoffReadiness(asset)

  if (!ready) {
    return {
      success: false,
      message: `Handoff blocked: ${blockers.join('; ')}`,
      notifications: [],
    }
  }

  const handoff = disciplineHandoffMap.find((h) => h.from === asset.discipline)
  if (!handoff) {
    return {
      success: false,
      message: `No handoff defined for discipline '${asset.discipline}'`,
      notifications: [],
    }
  }

  return {
    success: true,
    message: `Handoff initiated from ${asset.discipline} to ${handoff.to}`,
    notifications: handoff.notifyChannels.map(
      (ch) => `${ch}: Asset ${asset.id} ready for ${handoff.to} review (${handoff.requiredReviews} reviews required)`,
    ),
  }
}

/**
 * Tracks production timeline adherence and flags delays.
 */
export function checkTimelineAdherence(brief: CreativeBrief): {
  onTrack: boolean
  atRisk: string[]
  overdue: string[]
} {
  const now = new Date().toISOString()
  const atRisk: string[] = []
  const overdue: string[] = []

  const stages = Object.entries(brief.timeline) as [string, string][]
  for (const [, deadline] of stages) {
    if (!deadline) continue
    const deadlineDate = new Date(deadline)
    const diffHours = (deadlineDate.getTime() - new Date(now).getTime()) / (1000 * 60 * 60)

    if (diffHours < 0) {
      overdue.push(deadline)
    } else if (diffHours < 48) {
      atRisk.push(deadline)
    }
  }

  return { onTrack: overdue.length === 0, atRisk, overdue }
}
