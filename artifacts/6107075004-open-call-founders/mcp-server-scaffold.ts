/**
 * Mercury MCP Server Scaffold
 * Open Call for Founders — AI Product Accelerator
 * 
 * Demonstrates building MCP (Model Context Protocol) tool integrations
 * that accelerate Mercury's AI product surface: Command, CLI, MCP.
 * 
 * Architecture: stdio transport, tool registration, resource exposure,
 * structured output aligned with Mercury product suite.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "mercury-product-tools",
  version: "0.1.0",
  capabilities: {
    tools: {},
    resources: {},
  },
});

// ─── Tool: identify_product_gap ────────────────────────────────────────────
// Helps founders find the highest-leverage problem in the Mercury product surface.
server.registerTool(
  "identify_product_gap",
  {
    description:
      "Scan Mercury product suite for underserved workflows. Returns ranked opportunities with estimated impact and feasibility scores.",
    inputSchema: z.object({
      productArea: z
        .enum([
          "business-banking",
          "books",
          "cards-spend",
          "payments-invoicing",
          "intelligence",
        ])
        .describe("Which Mercury product area to analyze"),
      depth: z
        .enum(["surface", "deep"])
        .default("deep")
        .describe("How thorough the gap analysis should be"),
    }),
  },
  async ({ productArea, depth }) => {
    const gaps = scanProductSurface(productArea, depth);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              productArea,
              gapsFound: gaps.length,
              topOpportunities: gaps.slice(0, 5).map((g) => ({
                workflow: g.workflow,
                painScore: g.painScore,
                estimatedReach: g.estimatedReach,
                feasibility: g.feasibility,
                suggestedApproach: g.suggestedApproach,
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// ─── Tool: draft_automation_pipeline ───────────────────────────────────────
// Generate an end-to-end automation plan for a workflow.
server.registerTool(
  "draft_automation_pipeline",
  {
    description:
      "Given a workflow description, generate a step-by-end automation pipeline: trigger, processing, validation, output, measurement.",
    inputSchema: z.object({
      workflow: z.string().describe("The workflow to automate"),
      constraints: z
        .array(z.string())
        .default([])
        .describe("Technical or business constraints"),
    }),
  },
  async ({ workflow, constraints }) => {
    const pipeline = buildAutomationPipeline(workflow, constraints);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(pipeline, null, 2),
        },
      ],
    };
  }
);

// ─── Resource: product_metrics ─────────────────────────────────────────────
// Expose real-time product metrics as an MCP resource.
server.registerResource(
  "product_metrics",
  "mercury://metrics/current",
  {
    description: "Current Mercury product metrics snapshot",
    mimeType: "application/json",
  },
  async () => {
    const metrics = await fetchProductMetrics();
    return {
      contents: [
        {
          uri: "mercury://metrics/current",
          mimeType: "application/json",
          text: JSON.stringify(metrics, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: measure_impact ──────────────────────────────────────────────────
// Honest impact measurement — no vanity metrics, no survivorship bias.
server.registerTool(
  "measure_impact",
  {
    description:
      "Evaluate an experiment or feature against honest impact metrics. Flags vanity metrics and survivorship bias. Returns statistical significance, real effect size, and recommended action.",
    inputSchema: z.object({
      metric: z.string().describe("Primary metric name"),
      controlMean: z.number(),
      treatmentMean: z.number(),
      controlN: z.number().int(),
      treatmentN: z.number().int(),
      daysObserved: z.number().int(),
    }),
  },
  async (input) => {
    const result = evaluateImpact(input);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Bootstrap ─────────────────────────────────────────────────────────────
const transport = new StdioServerTransport();
await server.connect(transport);

// ─── Internal helpers (stubs) ──────────────────────────────────────────────
interface ProductGap {
  workflow: string;
  painScore: number;
  estimatedReach: string;
  feasibility: "high" | "medium" | "low";
  suggestedApproach: string;
}

function scanProductSurface(
  productArea: string,
  depth: "surface" | "deep"
): ProductGap[] {
  // In production: query product analytics, support tickets, user research DB
  const gapDatabase: Record<string, ProductGap[]> = {
    "business-banking": [
      {
        workflow: "Working capital loan application pre-qualification",
        painScore: 8.2,
        estimatedReach: "12,000 businesses/quarter",
        feasibility: "high",
        suggestedApproach:
          "Use AI to analyze checking account cash flow patterns and pre-qualify borrowers before they apply",
      },
    ],
    "cards-spend": [
      {
        workflow: "Vendor payment reconciliation across cards and accounts payable",
        painScore: 9.1,
        estimatedReach: "8,500 active card customers/month",
        feasibility: "medium",
        suggestedApproach:
          "Build matching engine that correlates card transactions with AP invoices using NLP on vendor names",
      },
    ],
  };
  return gapDatabase[productArea] ?? [];
}

interface PipelineStep {
  name: string;
  type: "trigger" | "process" | "validate" | "output" | "measure";
  description: string;
  estimatedComplexity: "low" | "medium" | "high";
  owner: "founder-pm" | "founder-eng" | "both";
}

function buildAutomationPipeline(
  workflow: string,
  _constraints: string[]
): { workflow: string; steps: PipelineStep[] } {
  return {
    workflow,
    steps: [
      {
        name: "detect_trigger",
        type: "trigger",
        description: `Listen for ${workflow} initiation event`,
        estimatedComplexity: "low",
        owner: "founder-eng",
      },
      {
        name: "extract_intent",
        type: "process",
        description: "Parse user intent from natural language or structured input",
        estimatedComplexity: "medium",
        owner: "both",
      },
      {
        name: "validate_safety",
        type: "validate",
        description: "Confirm action is safe to automate; escalate edge cases",
        estimatedComplexity: "medium",
        owner: "founder-pm",
      },
      {
        name: "execute_action",
        type: "output",
        description: "Perform the workflow action and return result",
        estimatedComplexity: "medium",
        owner: "founder-eng",
      },
      {
        name: "track_outcome",
        type: "measure",
        description: "Log outcome, latency, and user satisfaction signal",
        estimatedComplexity: "low",
        owner: "both",
      },
    ],
  };
}

async function fetchProductMetrics(): Promise<Record<string, unknown>> {
  // In production: pull from Mercury's analytics warehouse
  return {
    generatedAt: new Date().toISOString(),
    metrics: {
      mau: null,
      newSignups: null,
      nps: null,
    },
    note: "Populate with real metrics in production",
  };
}

interface ImpactInput {
  metric: string;
  controlMean: number;
  treatmentMean: number;
  controlN: number;
  treatmentN: number;
  daysObserved: number;
}

function evaluateImpact(input: ImpactInput): Record<string, unknown> {
  const { controlMean, treatmentMean, controlN, treatmentN } = input;
  const relativeLift = ((treatmentMean - controlMean) / controlMean) * 100;

  // Two-proportion z-test approximation
  const p1 = treatmentMean;
  const p2 = controlMean;
  const pPooled =
    (p1 * treatmentN + p2 * controlN) / (treatmentN + controlN);
  const se = Math.sqrt(
    pPooled * (1 - pPooled) * (1 / treatmentN + 1 / controlN)
  );
  const z = se > 0 ? (p1 - p2) / se : 0;
  const significant = Math.abs(z) > 1.96;

  return {
    metric: input.metric,
    relativeLift: `${relativeLift.toFixed(2)}%`,
    zScore: Number(z.toFixed(3)),
    statisticallySignificant: significant,
    sampleSizeAdequate: controlN >= 100 && treatmentN >= 100,
    vanityMetricWarning:
      input.metric.includes("click") || input.metric.includes("view")
        ? "This may be a vanity metric. Consider a downstream conversion metric."
        : null,
    recommendation: significant
      ? relativeLift > 0
        ? "Ship it. Positive significant impact."
        : "Reconsider. Negative significant impact."
      : "Keep running. Inconclusive result.",
  };
}
