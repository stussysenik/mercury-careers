import type { Meta, StoryObj } from "@storybook/react";

/**
 * Mercury Cards & Credit — Storybook config
 *
 * Viewports cover the four breakpoints from design-tokens.json.
 * All stories include an "edge-case" viewport variant so designers
 * review the failure states, overflow, and wrapping behaviour that
 * Mercury's editorial-grid system demands.
 */
import { CreditLimitControl } from "./CreditLimitControl";

const meta: Meta<typeof CreditLimitControl> = {
  title: "Cards & Credit / CreditLimitControl",
  component: CreditLimitControl,
  parameters: {
    viewport: {
      viewports: {
        mobile:  { name: "Mobile (375px)",  styles: { width: "375px",  height: "667px" } },
        tablet:  { name: "Tablet (768px)",  styles: { width: "768px",  height: "1024px" } },
        desktop: { name: "Desktop (1024px)", styles: { width: "1024px", height: "768px" } },
        wide:    { name: "Wide (1440px)",   styles: { width: "1440px", height: "900px" } },
      },
      defaultViewport: "desktop",
    },
    a11y: { config: { rules: [{ id: "color-contrast", enabled: true }] } },
  },
};

export default meta;
type Story = StoryObj<typeof CreditLimitControl>;

export const NormalState: Story = {
  args: {
    currentLimit: 10_00_00,        // $10,000
    availableToSpend: 6_50_00,     // $6,500
    maxApprovedLimit: 25_00_00,    // $25,000
  },
};

export const ApproachingLimit: Story = {
  args: {
    currentLimit: 10_00_00,
    availableToSpend: 1_20_00,     // 12% remaining
    maxApprovedLimit: 25_00_00,
  },
};

export const AtLimit: Story = {
  args: {
    currentLimit: 10_00_00,
    availableToSpend: 20_00,       // $200 left — 2%
    maxApprovedLimit: 25_00_00,
  },
};

export const OverLimit: Story = {
  args: {
    currentLimit: 10_00_00,
    availableToSpend: -35_00,      // negative — overspent
    maxApprovedLimit: 25_00_00,
  },
};

export const MaximumCeilingReached: Story = {
  args: {
    currentLimit: 25_00_00,
    availableToSpend: 18_00_00,
    maxApprovedLimit: 25_00_00,    // slider pinned, ceiling message visible
  },
};
