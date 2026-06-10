const steps = ["Profile", "Financial", "Risk", "Recommendation", "Simulate"];

export function OnboardingProgress({ current }: { current: number }) {
  return (
    <div className="mb-8">
      <div className="mb-4 text-center">
        <p className="label">
          Step {current} of {steps.length} - {steps[current - 1]}
        </p>
      </div>
      <div className="grid grid-cols-5 gap-[6px]">
        {steps.map((step, index) => (
          <div
            key={step}
            className="h-1 rounded-full"
            style={{ background: index + 1 <= current ? "var(--primary)" : "var(--border)" }}
          />
        ))}
      </div>
    </div>
  );
}
