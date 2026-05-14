import type {
  ScoringResult,
  StablecoinPeg,
  WhaleTransaction,
} from "@/lib/types";
import { clamp } from "@/lib/utils/format";

export function calculateWhaleActivityScore(transactions: WhaleTransaction[]): ScoringResult {
  if (!transactions.length) {
    return {
      score: 12,
      label: "Quiet",
      explanation: "No whale transactions in the recent window.",
      level: "low",
    };
  }
  const totalUsd = transactions.reduce((acc, t) => acc + t.usdValue, 0);
  const count = transactions.length;
  const usdScore = clamp((totalUsd / 1_000_000_000) * 60);
  const countScore = clamp((count / 80) * 40);
  const score = clamp(usdScore + countScore);
  const level = scoreLevel(score);
  return {
    score,
    label: scoreLabel(level),
    explanation: `${count} whale transactions worth $${(totalUsd / 1_000_000).toFixed(1)}M in window.`,
    level,
  };
}

export function calculateExchangePressureScore(flows: {
  inflowUsd: number;
  outflowUsd: number;
}[]): ScoringResult {
  if (!flows.length) {
    return {
      score: 50,
      label: "Neutral",
      explanation: "No exchange flow data available.",
      level: "medium",
    };
  }
  let inflow = 0;
  let outflow = 0;
  for (const f of flows) {
    inflow += f.inflowUsd;
    outflow += f.outflowUsd;
  }
  const total = inflow + outflow || 1;
  const inflowShare = inflow / total;
  // Inflow > outflow ⇒ sell pressure rises ⇒ score rises
  const score = clamp(20 + inflowShare * 80);
  const level = scoreLevel(score);
  return {
    score,
    label:
      score >= 70
        ? "High Sell Pressure"
        : score >= 55
          ? "Mild Sell Pressure"
          : score >= 45
            ? "Balanced"
            : "Accumulation",
    explanation: `Inflows $${(inflow / 1e9).toFixed(2)}B vs outflows $${(outflow / 1e9).toFixed(2)}B.`,
    level,
  };
}

export function calculateStablecoinHealthScore(stablecoins: StablecoinPeg[]): ScoringResult {
  if (!stablecoins.length) {
    return {
      score: 80,
      label: "Stable",
      explanation: "No stablecoin data available, assuming nominal peg.",
      level: "low",
    };
  }
  let penalty = 0;
  let worst = 0;
  for (const s of stablecoins) {
    const dev = Math.abs(s.pegDeviation);
    penalty += dev * 1000;
    worst = Math.max(worst, dev);
  }
  const score = clamp(100 - penalty);
  const level = scoreLevel(100 - score);
  return {
    score,
    label:
      score >= 90 ? "Healthy" : score >= 70 ? "Stable" : score >= 50 ? "Watch" : "At Risk",
    explanation: `Worst peg deviation ${(worst * 100).toFixed(2)}% across ${stablecoins.length} stables.`,
    level,
  };
}

export interface MarketRiskInputs {
  btcChange24h: number;
  ethChange24h: number;
  whaleScore: number;
  exchangePressureScore: number;
  stablecoinHealthScore: number;
  volumeChange24h: number;
}

export function calculateMarketRiskScore(inputs: MarketRiskInputs): ScoringResult {
  const volatility = clamp(Math.abs(inputs.btcChange24h) * 4 + Math.abs(inputs.ethChange24h) * 4);
  const whale = clamp(inputs.whaleScore);
  const pressure = clamp(inputs.exchangePressureScore);
  const stable = clamp(100 - inputs.stablecoinHealthScore);
  const volume = clamp(Math.abs(inputs.volumeChange24h) * 2);
  const score = clamp(
    volatility * 0.25 + whale * 0.2 + pressure * 0.25 + stable * 0.2 + volume * 0.1,
  );
  const level = scoreLevel(score);
  return {
    score,
    label:
      score >= 80
        ? "Extreme Risk"
        : score >= 65
          ? "Elevated Risk"
          : score >= 45
            ? "Moderate Risk"
            : score >= 25
              ? "Low Risk"
              : "Calm",
    explanation: `Combined volatility ${volatility.toFixed(0)}, whale ${whale.toFixed(0)}, pressure ${pressure.toFixed(0)}, stable risk ${stable.toFixed(0)}.`,
    level,
  };
}

export function scoreLevel(score: number): "low" | "medium" | "high" | "critical" {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "medium";
  return "low";
}

export function scoreLabel(level: "low" | "medium" | "high" | "critical"): string {
  if (level === "critical") return "Critical";
  if (level === "high") return "Elevated";
  if (level === "medium") return "Moderate";
  return "Quiet";
}
