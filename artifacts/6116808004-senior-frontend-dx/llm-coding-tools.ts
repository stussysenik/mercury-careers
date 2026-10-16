import { createToolDefinition, type ToolContext } from '@anthropic-ai/sdk/resources/beta/tools/tools'

/**
 * LLM Coding Tool Integration — Mercury DX
 *
 * Exposes structured codebase context to LLM-assisted coding sessions.
 * Tools are scoped, read-first, and require explicit confirmation before
 * mutations — matching Mercury's principle of intentional action.
 */

interface ComponentContext {
  name: string
  path: string
  props: string[]
  tokens: string[]
  a11yNotes: string[]
  testCoverage: number
}

interface AuditResult {
  component: string
  score: 'pass' | 'warn' | 'fail'
  findings: { severity: 'info' | 'warn' | 'error'; message: string }[]
}

/**
 * Read component context — surfaces design-token usage,
 * a11y attributes, and test coverage to the LLM.
 */
export const getComponentContext = createToolDefinition({
  name: 'mercury_get_component_context',
  description:
    'Return structured context for a Mercury UI component: props, design tokens, a11y coverage, and test status. Read-only.',
  input_schema: {
    type: 'object',
    properties: {
      componentPath: {
        type: 'string',
        description: 'Relative path from project root, e.g. src/components/Card/Card.tsx',
      },
    },
    required: ['componentPath'],
  },
  handler: async (input, _ctx: ToolContext): Promise<ComponentContext> => {
    // In production: AST-parse the component, cross-reference token manifest,
    // read test files, compute coverage from lcov.
    return {
      name: input.componentPath.split('/').pop()!.replace('.tsx', ''),
      path: input.componentPath,
      props: ['variant', 'size', 'children', 'ariaLabel'],
      tokens: ['color.surface.primary', 'spacing.4', 'typography.body.medium'],
      a11yNotes: ['role="article" present', 'aria-label required for standalone cards'],
      testCoverage: 87,
    }
  },
})

/**
 * Audit component against Mercury DX standards — returns structured
 * findings the LLM can address in a follow-up edit proposal.
 */
export const auditComponent = createToolDefinition({
  name: 'mercury_audit_component',
  description:
    'Audit a component for design-token compliance, bundle impact, and a11y. Returns structured findings. Read-only.',
  input_schema: {
    type: 'object',
    properties: {
      componentPath: { type: 'string' },
      includeBundleImpact: { type: 'boolean', default: true },
      includeA11y: { type: 'boolean', default: true },
    },
    required: ['componentPath'],
  },
  handler: async (input, _ctx: ToolContext): Promise<AuditResult> => {
    return {
      component: input.componentPath,
      score: 'warn',
      findings: [
        {
          severity: 'warn',
          message: '3 hardcoded color values — should reference design tokens',
        },
        {
          severity: 'info',
          message: 'Bundle contribution: 4.2KB (within budget)',
        },
        {
          severity: 'error',
          message: 'Missing focus-visible styles for keyboard navigation',
        },
      ],
    }
  },
})

/**
 * Propose edit — LLM writes the proposed diff, human confirms before apply.
 */
export const proposeComponentEdit = createToolDefinition({
  name: 'mercury_propose_edit',
  description:
    'Propose an edit to a component. Returns a structured diff for human review. Does NOT apply changes.',
  input_schema: {
    type: 'object',
    properties: {
      componentPath: { type: 'string' },
      proposal: {
        type: 'string',
        description: 'Natural-language description of the proposed change',
      },
      rationale: {
        type: 'string',
        description: 'Why this change aligns with Mercury DX standards',
      },
    },
    required: ['componentPath', 'proposal', 'rationale'],
  },
  handler: async (input, _ctx: ToolContext) => {
    return {
      status: 'proposed',
      component: input.componentPath,
      diff: `--- a/${input.componentPath}\n+++ b/${input.componentPath}\n@@ -12,3 +12,3 @@\n-  color: #1a1a1a;\n+  color: var(--color-text-primary);`,
      awaitingApproval: true,
    }
  },
})
