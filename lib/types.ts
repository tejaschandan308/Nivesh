export type Occupation = "salaried" | "self_employed" | "student" | "other";
export type RiskLabel = "conservative" | "moderate" | "aggressive";

export type Profile = {
  id: string;
  full_name: string;
  age: number;
  city: string;
  occupation: Occupation;
  created_at?: string;
};

export type FinancialProfile = {
  id?: string;
  user_id: string;
  income_range: "under_3L" | "3L_7L" | "7L_15L" | "above_15L";
  monthly_surplus: number;
  existing_investments: string[];
  dependents: number;
  created_at?: string;
};

export type RiskResponses = {
  goal: string;
  dropReaction: string;
  horizon: string;
  familiarity: string;
  incomeStability: string;
  returnExpectation: string;
};

export type RiskProfile = {
  id?: string;
  user_id: string;
  responses: RiskResponses;
  risk_score: number;
  risk_label: RiskLabel;
  created_at?: string;
};

export type AllocationItem = {
  category: string;
  percentage: number;
  rationale: string;
  example_fund: string;
};

export type Recommendation = {
  id?: string;
  user_id?: string;
  allocation: AllocationItem[];
  suitability_summary: string;
  risk_flag: string | null;
  raw_prompt?: string;
  raw_response?: string;
  created_at?: string;
};

export type InvestmentSimulation = {
  id?: string;
  user_id: string;
  monthly_amount: number;
  horizon_years: number;
  projected_corpus: number;
  fund_category: string;
  status: "simulated" | "confirmed";
  created_at?: string;
};
