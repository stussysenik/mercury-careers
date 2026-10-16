import type { Config } from "tailwindcss";

/**
 * Mercury Cards & Credit — Tailwind preset
 * Design tokens sourced from design-tokens.json (tokens-studio compatible).
 * Tokens encode Mercury's editorial-institutional ethos: transparency, restraint,
 * moments of warmth (accent red) against a disciplined neutral palette.
 */
const mercuryCardsPreset: Config = {
  theme: {
    colors: {
      transparent: "transparent",
      bg: {
        primary:    "#FFFFFF",
        secondary:  "#F7F6F3",
        tertiary:   "#EEEDE8",
        inverse:    "#1A1A1A",
      },
      text: {
        primary:    "#1A1A1A",
        secondary:  "#6B6A66",
        tertiary:   "#9B9A96",
        inverse:    "#FFFFFF",
        accent:     "#C84A21",
        critical:   "#B03A2E",
        positive:   "#2D6A4F",
        caution:    "#B8860B",
      },
      border: {
        subtle:     "#E0DFDA",
        strong:     "#C8C7C2",
        accent:     "#C84A21",
      },
      card: {
        physical:   "#2C3E50",
        virtual:    "#E8D5B7",
        metal:      "#C0C0C0",
      },
    },
    fontFamily: {
      display: ["Mercury Display", "Georgia", "serif"],
      body:    ["Inter", "-apple-system", "sans-serif"],
      mono:    ["SF Mono", "Fira Code", "monospace"],
    },
    fontSize: {
      display:  ["48px", { lineHeight: "52px",  letterSpacing: "-0.02em" }],
      title:    ["24px", { lineHeight: "30px",  letterSpacing: "-0.01em" }],
      subtitle: ["18px", { lineHeight: "24px",  letterSpacing: "-0.005em" }],
      body:     ["14px", { lineHeight: "20px",  letterSpacing: "0" }],
      caption:  ["12px", { lineHeight: "16px",  letterSpacing: "0.01em" }],
      mono:     ["16px", { lineHeight: "24px",  letterSpacing: "0", fontVariantNumeric: "tabular-nums" }],
    },
    fontWeight: {
      regular:  400,
      medium:   500,
      semibold: 600,
      bold:     700,
    },
    borderRadius: {
      card:    "12px",
      control: "8px",
      chip:    "16px",
      none:    "0",
    },
    boxShadow: {
      flat:    "none",
      raised:  "0 1px 3px rgba(26,26,26,0.08)",
      overlay: "0 8px 24px rgba(26,26,26,0.12)",
    },
    transitionDuration: {
      fast:   "100ms",
      normal: "200ms",
      slow:   "350ms",
    },
    transitionTimingFunction: {
      default: "cubic-bezier(0.4, 0, 0.2, 1)",
      enter:   "cubic-bezier(0, 0, 0.2, 1)",
      exit:    "cubic-bezier(0.4, 0, 1, 1)",
    },
    screens: {
      mobile:  "375px",
      tablet:  "768px",
      desktop: "1024px",
      wide:    "1440px",
    },
  },
};

export default mercuryCardsPreset;
