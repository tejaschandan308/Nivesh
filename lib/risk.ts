import type { RiskLabel, RiskResponses } from "@/lib/types";

type RiskOption = {
  label: string;
  value: string;
  signal: "conservative" | "moderate" | "aggressive" | "reduce" | "neutral" | "increase";
  points: number;
};

export type RiskQuestion = {
  id: keyof RiskResponses;
  prompt: string;
  options: RiskOption[];
};

export const riskQuestions: RiskQuestion[] = [
  {
    id: "goal",
    prompt: "What is your primary investment goal?",
    options: [
      { label: "Preserve capital", value: "preserve_capital", signal: "conservative", points: 8 },
      { label: "Generate regular income", value: "regular_income", signal: "moderate", points: 15 },
      { label: "Grow wealth over time", value: "grow_wealth", signal: "aggressive", points: 22 }
    ]
  },
  {
    id: "dropReaction",
    prompt: "How would you react if your portfolio dropped 20% in 3 months?",
    options: [
      { label: "Sell everything", value: "sell_everything", signal: "conservative", points: 5 },
      { label: "Hold and wait", value: "hold_wait", signal: "moderate", points: 16 },
      { label: "Invest more", value: "invest_more", signal: "aggressive", points: 24 }
    ]
  },
  {
    id: "horizon",
    prompt: "When do you expect to need this money?",
    options: [
      { label: "Within 1 year", value: "within_1_year", signal: "conservative", points: 6 },
      { label: "1-3 years", value: "1_3_years", signal: "moderate", points: 14 },
      { label: "5+ years", value: "5_plus_years", signal: "aggressive", points: 22 }
    ]
  },
  {
    id: "familiarity",
    prompt: "How familiar are you with mutual funds?",
    options: [
      { label: "Never invested", value: "never_invested", signal: "reduce", points: 6 },
      { label: "Aware but never invested", value: "aware_never_invested", signal: "neutral", points: 14 },
      { label: "Have invested before", value: "invested_before", signal: "increase", points: 21 }
    ]
  },
  {
    id: "incomeStability",
    prompt: "What best describes your income stability?",
    options: [
      { label: "Irregular / freelance", value: "irregular_freelance", signal: "conservative", points: 7 },
      { label: "Stable salaried", value: "stable_salaried", signal: "neutral", points: 15 },
      { label: "Multiple income sources", value: "multiple_sources", signal: "aggressive", points: 22 }
    ]
  },
  {
    id: "returnExpectation",
    prompt: "What return expectation do you have?",
    options: [
      { label: "I want to protect my money (6-7%)", value: "protect_money", signal: "conservative", points: 8 },
      { label: "Moderate growth (9-11%)", value: "moderate_growth", signal: "moderate", points: 16 },
      { label: "Maximum growth, okay with risk (12%+)", value: "maximum_growth", signal: "aggressive", points: 24 }
    ]
  }
];

export function scoreRisk(responses: RiskResponses) {
  const maxPoints = riskQuestions.reduce((sum, question) => {
    return sum + Math.max(...question.options.map((option) => option.points));
  }, 0);

  const rawPoints = riskQuestions.reduce((sum, question) => {
    const selected = question.options.find((option) => option.value === responses[question.id]);
    return sum + (selected?.points || 0);
  }, 0);

  const riskScore = Math.min(100, Math.max(1, Math.round((rawPoints / maxPoints) * 100)));
  const riskLabel = labelFromScore(riskScore);

  return {
    risk_score: riskScore,
    risk_label: riskLabel,
    explanation: riskExplanation(riskLabel, riskScore),
    mismatch: riskLabel === "conservative" && responses.horizon === "5_plus_years"
  };
}

export function labelFromScore(score: number): RiskLabel {
  if (score <= 40) return "conservative";
  if (score <= 70) return "moderate";
  return "aggressive";
}

export function riskExplanation(label: RiskLabel, score: number) {
  const base = {
    conservative: "Your answers suggest you prefer stability and may be uncomfortable with large short-term swings.",
    moderate: "Your answers suggest you can accept some ups and downs if the plan remains balanced.",
    aggressive: "Your answers suggest you are comfortable taking more market risk for long-term growth potential."
  }[label];

  return `${base} Your risk score is ${score}/100, so Nivesh will keep recommendations aligned with a ${label} profile.`;
}

export function horizonYearsFromResponse(horizon: string) {
  if (horizon === "within_1_year") return 1;
  if (horizon === "1_3_years") return 3;
  return 5;
}

export function humanizeRiskValue(value: string) {
  for (const question of riskQuestions) {
    const option = question.options.find((item) => item.value === value);
    if (option) return option.label;
  }
  return value.replace(/_/g, " ");
}
