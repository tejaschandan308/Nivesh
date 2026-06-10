export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-12">
      <h1 className="page-h text-[color:var(--text)]">Investment Disclaimer</h1>
      <div className="n-card mt-6 space-y-4 text-sm leading-7 text-[color:var(--text-2)]">
        <p>
          Nivesh provides educational onboarding, portfolio simulations, and AI-assisted explanations. It does not provide personalized investment advice, legal advice, tax advice, or a guarantee of returns.
        </p>
        <p>
          Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully before investing. Past performance is not indicative of future returns.
        </p>
        <p>
          Example mutual fund names shown in the product are illustrative only and are not endorsements or buy recommendations. Consult a SEBI-registered investment adviser before making investment decisions.
        </p>
      </div>
    </main>
  );
}
