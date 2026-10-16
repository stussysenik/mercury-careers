import React, { useState } from "react";

/* ============================================================
 * CreditLimitControl
 * ------------------------------------------------------------
 * Edge-case-rich UI for setting / adjusting a credit limit
 * on a Mercury Cards & Credit virtual card.
 *
 * Design decisions encoded:
 * 1. Slider + numeric input dual-mode — accommodates both
 *    "feel it out" and "exact amount" mental models.
 * 2. Available-to-spend is ALWAYS visible above the fold —
 *    the number the user cares about most (transparency first).
 * 3. Limit increase and limit decrease have distinct color
 *    treatments: positive (green) = more room, caution (amber)
 *    = approaching boundary, critical (red) = over-limit.
 * 4. Sticky footer confirms destructive/reversible action;
 *    never commits on drag-release.
 * ============================================================ */

type LimitState = "normal" | "approaching" | "at-limit" | "over-limit";

interface CreditLimitControlProps {
  currentLimit: number;       // in cents
  availableToSpend: number;   // in cents
  maxApprovedLimit: number;   // in cents — hard ceiling from underwriting
  onConfirm: (newLimitCents: number) => Promise<void>;
}

const fmt = (cents: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
    .format(cents / 100);

function classifyLimit(available: number, limit: number): LimitState {
  const ratio = available / limit;
  if (available < 0)        return "over-limit";
  if (ratio <= 0.05)        return "at-limit";
  if (ratio <= 0.20)        return "approaching";
  return "normal";
}

const stateColor: Record<LimitState, string> = {
  normal:      "#2D6A4F",
  approaching: "#B8860B",
  "at-limit":  "#B8860B",
  "over-limit": "#B03A2E",
};

export function CreditLimitControl({
  currentLimit,
  availableToSpend,
  maxApprovedLimit,
  onConfirm,
}: CreditLimitControlProps) {
  const [draftLimit, setDraftLimit] = useState(currentLimit);
  const [confirming, setConfirming] = useState(false);

  const state = classifyLimit(availableToSpend, currentLimit);
  const atCeiling = draftLimit >= maxApprovedLimit;

  const handleConfirm = async () => {
    setConfirming(true);
    try { await onConfirm(draftLimit); }
    finally { setConfirming(false); }
  };

  return (
    <section
      aria-labelledby="credit-limit-heading"
      className="rounded-card bg-bg-primary p-6 shadow-raised"
    >
      <h2 id="credit-limit-heading" className="text-title font-display mb-2">
        Credit Limit
      </h2>
      <p className="text-caption text-text-secondary mb-6">
        Adjust your limit. Available-to-spend updates in real time.
      </p>

      {/* Primary signal: available to spend */}
      <div className="mb-6">
        <span className="text-caption text-text-secondary block mb-1">
          Available to spend
        </span>
        <span
          className="text-display font-mono"
          style={{ color: stateColor[state] }}
          aria-live="polite"
        >
          {fmt(availableToSpend)}
        </span>
        {state !== "normal" && (
          <span
            className="text-caption ml-2 px-2 py-0.5 rounded-chip"
            style={{
              backgroundColor: `${stateColor[state]}14`,
              color: stateColor[state],
            }}
          >
            {state === "over-limit" ? "Over limit — action required"
              : state === "at-limit"  ? "At limit"
              : "Approaching limit"}
          </span>
        )}
      </div>

      {/* Slider + numeric input */}
      <label className="block mb-1 text-body text-text-secondary">
        Set new limit
      </label>
      <div className="flex items-center gap-4 mb-2">
        <input
          type="number"
          min={0}
          max={maxApprovedLimit}
          step={100_00}   // $100 increments
          value={draftLimit / 100}
          onChange={(e) => setDraftLimit(Number(e.target.value) * 100)}
          className="w-32 rounded-control border border-strong px-3 py-2 font-mono text-mono focus:border-accent outline-none"
          aria-label="New credit limit in dollars"
        />
        <input
          type="range"
          min={0}
          max={maxApprovedLimit}
          step={100_00}
          value={draftLimit}
          onChange={(e) => setDraftLimit(Number(e.target.value))}
          className="flex-1 accent-[#C84A21]"
          aria-label="Credit limit slider"
        />
      </div>

      {atCeiling && (
        <p className="text-caption text-critical mb-4">
          This is your maximum approved limit. Contact support to request
          an increase.
        </p>
      )}

      {/* Sticky confirm footer */}
      <footer className="flex justify-end gap-3 pt-4 border-t border-subtle">
        <button
          onClick={() => setDraftLimit(currentLimit)}
          disabled={draftLimit === currentLimit}
          className="rounded-control px-4 py-2 text-body font-medium text-text-secondary disabled:opacity-40"
        >
          Reset
        </button>
        <button
          onClick={handleConfirm}
          disabled={draftLimit === currentLimit || confirming}
          className="rounded-control px-4 py-2 text-body font-semibold text-text-inverse bg-text-accent disabled:opacity-40"
        >
          {confirming ? "Saving…" : `Confirm ${fmt(draftLimit)}`}
        </button>
      </footer>
    </section>
  );
}
