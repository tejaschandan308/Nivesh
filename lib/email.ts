import { Resend } from "resend";
import { maybeEnv } from "@/lib/env";
import { formatInr } from "@/lib/sip";
import type { InvestmentSimulation, Recommendation, RiskProfile } from "@/lib/types";

export async function sendSummaryEmail(args: {
  to: string;
  riskProfile: RiskProfile;
  recommendation: Recommendation;
  simulation: InvestmentSimulation;
}) {
  const apiKey = maybeEnv("RESEND_API_KEY");
  if (!apiKey) {
    return { skipped: true, reason: "RESEND_API_KEY is not configured" };
  }

  const resend = new Resend(apiKey);
  const allocationLines = args.recommendation.allocation
    .map((item) => `<li><strong>${item.category}</strong>: ${item.percentage}%</li>`)
    .join("");

  const result = await resend.emails.send({
    from: maybeEnv("RESEND_FROM_EMAIL") || "Nivesh <onboarding@resend.dev>",
    to: args.to,
    subject: "Your Nivesh mutual fund onboarding summary",
    html: `
      <div style="font-family:Arial,sans-serif;color:#111827;line-height:1.5">
        <h1>Your Nivesh Summary</h1>
        <p><strong>Risk profile:</strong> ${args.riskProfile.risk_label} (${args.riskProfile.risk_score}/100)</p>
        <h2>Allocation</h2>
        <ul>${allocationLines}</ul>
        <h2>SIP Simulation</h2>
        <p>Monthly SIP: ${formatInr(args.simulation.monthly_amount)}</p>
        <p>Horizon: ${args.simulation.horizon_years} years</p>
        <p>Projected corpus: ${formatInr(args.simulation.projected_corpus)}</p>
        <p style="font-size:12px;color:#4b5563">This is a simulation only. Not investment advice. Past performance is not indicative of future returns.</p>
      </div>
    `
  });

  return { skipped: false, result };
}
