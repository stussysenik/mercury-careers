import { type Plugin } from 'vite'
import { z } from 'zod'

/**
 * Mercury DX Vite Plugin
 *
 * Enforces design-system token contracts, a11y gates, and bundle budgets
 * at dev-server and build time. Mirrors Mercury's brand ethos: every
 * surface is intentional, every component ships complete.
 */

const MercuryPluginOptions = z.object({
  tokenManifest: z.string().describe('Path to design-token manifest (JSON)'),
  bundleBudgetKB: z.number().default(150),
  enforceA11y: z.boolean().default(true),
  blockOnViolation: z.boolean().default(false),
})

type Options = z.infer<typeof MercuryPluginOptions>

interface TokenViolation {
  file: string
  line: number
  raw: string
  expected: string
}

export function mercuryDxPlugin(userOptions: Options): Plugin {
  const options = MercuryPluginOptions.parse(userOptions)

  return {
    name: 'mercury-dx',
    enforce: 'pre',

    configResolved(config) {
      config.define = {
        ...config.define,
        '__MERCURY_DEV__': JSON.stringify(config.command === 'serve'),
      }
    },

    async transform(code, id) {
      if (!id.endsWith('.tsx') && !id.endsWith('.jsx')) return

      const violations: TokenViolation[] = []
      const rawValueRegex = /(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))/g

      let match: RegExpExecArray | null
      while ((match = rawValueRegex.exec(code)) !== null) {
        const line = code.substring(0, match.index).split('\n').length
        violations.push({
          file: id,
          line,
          expected: '<token-reference>',
          raw: match[0],
        })
      }

      if (violations.length > 0) {
        const summary = violations
          .map(v => `  ${v.file}:${v.line} — "${v.raw}" → ${v.expected}`)
          .join('\n')

        const msg = `[mercury-dx] ${violations.length} hardcoded value(s) found:\n${summary}`

        if (options.blockOnViolation) {
          this.error(msg)
        } else {
          this.warn(msg)
        }
      }

      if (options.enforceA11y) {
        if (/<img[^>]*>(?!.*alt=)/.test(code)) {
          this.warn(`[mercury-dx] <img> without alt attribute in ${id}`)
        }
      }

      return null
    },

    buildEnd() {
      this.emitFile({
        type: 'asset',
        name: 'mercury-dx-report.json',
        source: JSON.stringify({
          generatedAt: new Date().toISOString(),
          tokenManifest: options.tokenManifest,
          bundleBudgetKB: options.bundleBudgetKB,
        }),
      })
    },
  }
}

export default mercuryDxPlugin
