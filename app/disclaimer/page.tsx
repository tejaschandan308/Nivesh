export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-slate-950">Investment Disclaimer</h1>
      <div className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-700">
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
