import Anthropic from "@anthropic-ai/sdk";
import { maybeEnv } from "@/lib/env";
import type { FinancialProfile, Profile, Recommendation, RiskProfile } from "@/lib/types";

export const recommendationSystemPrompt =
  "You are an AI investment assistant helping first-time Indian mutual fund investors. You provide clear, jargon-free portfolio recommendations based on the user's risk profile and financial situation. Return only raw JSON with no markdown formatting, no code fences, and no preamble. Start your response directly with { and end with }.";

export function buildRecommendationPrompt(args: {
  profile: Profile;
  financialProfile: FinancialProfile;
  riskProfile: RiskProfile;
  horizon: string;
}) {
  const { profile, financialProfile, riskProfile, horizon } = args;
  return `Generate a mutual fund portfolio recommendation for this user:
- Age: ${profile.age}
- Risk profile: ${riskProfile.risk_label} (score: ${riskProfile.risk_score})
- Investment horizon: ${horizon}
- Monthly surplus available: Rs.${financialProfile.monthly_surplus}
- Existing investments: ${financialProfile.existing_investments.join(", ") || "none"}
- Financial dependents: ${financialProfile.dependents}

Return a JSON object with this exact structure:
{
  allocation: [
    {
      category: string,
      percentage: number,
      rationale: string (2-3 sentences),
      example_fund: string (real Indian mutual fund name, labelled as illustrative)
    }
  ],
  suitability_summary: string (2-3 sentences),
  risk_flag: string or null
}`;
}

export async function generateRecommendation(args: {
  profile: Profile;
  financialProfile: FinancialProfile;
  riskProfile: RiskProfile;
  horizon: string;
}): Promise<Recommendation> {
  const rawPrompt = buildRecommendationPrompt(args);
  const apiKey = maybeEnv("ANTHROPIC_API_KEY");

  if (!apiKey) {
    const fallback = fallbackRecommendation(args.riskProfile.risk_label);
    return {
      ...fallback,
      raw_prompt: rawPrompt,
      raw_response: JSON.stringify(fallback)
    };
  }

  const anthropic = new Anthropic({ apiKey });
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1400,
    temperature: 0.3,
    system: recommendationSystemPrompt,
    messages: [{ role: "user", content: rawPrompt }]
  });

  const rawText = message.content[0].type === "text"
    ? message.content[0].text
    : "";

  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as Recommendation;
  return {
    allocation: parsed.allocation,
    suitability_summary: parsed.suitability_summary,
    risk_flag: parsed.risk_flag,
    raw_prompt: rawPrompt,
    raw_response: rawText
  };
}

export async function generateHorizonWhatIf(args: {
  riskLabel: string;
  currentHorizon: string;
  newHorizon: string;
}) {
  const apiKey = maybeEnv("ANTHROPIC_API_KEY");
  const prompt = `For a first-time Indian mutual fund investor with a ${args.riskLabel} risk profile, explain in 2 concise sentences how changing the investment horizon from ${args.currentHorizon} to ${args.newHorizon} may affect portfolio suitability. Return plain text only.`;

  if (!apiKey) {
    return `With a ${args.newHorizon} horizon, the recommendation can usually take a little more growth risk if the period is longer, or should become more stable if the period is shorter. Review liquidity needs before changing the plan.`;
  }

  const anthropic = new Anthropic({ apiKey });
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 240,
    temperature: 0.2,
    messages: [{ role: "user", content: prompt }]
  });

  return message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
}

function fallbackRecommendation(riskLabel: string): Recommendation {
  if (riskLabel === "conservative") {
    return {
      allocation: [
        {
          category: "Liquid / Ultra Short Duration Funds",
          percentage: 45,
          rationale: "This keeps a large part of the money in lower-volatility debt-oriented funds. It is suitable when protecting capital and maintaining liquidity are high priorities.",
          example_fund: "ICICI Prudential Liquid Fund (illustrative)"
        },
        {
          category: "Short Duration Debt Funds",
          percentage: 35,
          rationale: "Short duration funds can offer moderate income potential with lower interest-rate sensitivity than longer-duration debt funds. They may suit first-time investors who want measured risk.",
          example_fund: "HDFC Short Term Debt Fund (illustrative)"
        },
        {
          category: "Large Cap Index Funds",
          percentage: 20,
          rationale: "A small equity allocation adds long-term growth potential without dominating the portfolio. Index funds are simple and transparent for new investors.",
          example_fund: "UTI Nifty 50 Index Fund (illustrative)"
        }
      ],
      suitability_summary: "This portfolio prioritizes stability, liquidity, and a modest growth component. It may not maximize returns, but it reduces the chance that market volatility pushes you into a poor decision.",
      risk_flag: null
    };
  }

  if (riskLabel === "aggressive") {
    return {
      allocation: [
        {
          category: "Large & Mid Cap Funds",
          percentage: 45,
          rationale: "This gives exposure to established companies plus faster-growing mid-sized businesses. It can fluctuate meaningfully, so it is better suited for longer horizons.",
          example_fund: "Mirae Asset Large & Midcap Fund (illustrative)"
        },
        {
          category: "Flexi Cap Funds",
          percentage: 35,
          rationale: "Flexi cap funds allow the manager to move across company sizes depending on market conditions. This can support growth while avoiding a single narrow segment.",
          example_fund: "Parag Parikh Flexi Cap Fund (illustrative)"
        },
        {
          category: "Short Duration Debt Funds",
          percentage: 20,
          rationale: "Debt exposure helps cushion the portfolio during equity drawdowns. It also creates a source for rebalancing when markets are volatile.",
          example_fund: "Aditya Birla Sun Life Short Term Fund (illustrative)"
        }
      ],
      suitability_summary: "This portfolio is built for growth and accepts higher short-term volatility. It should be reviewed periodically and used only if you can stay invested through market declines.",
      risk_flag: null
    };
  }

  return {
    allocation: [
      {
        category: "Large Cap Index Funds",
        percentage: 40,
        rationale: "Large cap index funds offer diversified equity exposure at relatively low cost. They are simple for first-time investors and can anchor a balanced portfolio.",
        example_fund: "UTI Nifty 50 Index Fund (illustrative)"
      },
      {
        category: "Flexi Cap Funds",
        percentage: 30,
        rationale: "Flexi cap funds add professionally managed exposure across market segments. They can improve growth potential while staying diversified.",
        example_fund: "Parag Parikh Flexi Cap Fund (illustrative)"
      },
      {
        category: "Short Duration Debt Funds",
        percentage: 30,
        rationale: "Debt funds reduce overall volatility and provide a stabilizing allocation. This makes the portfolio easier to continue during weaker market periods.",
        example_fund: "HDFC Short Term Debt Fund (illustrative)"
      }
    ],
    suitability_summary: "This portfolio balances growth and stability for a first-time investor. It avoids an all-equity posture while still giving meaningful participation in long-term market growth.",
    risk_flag: null
  };
}
