const steps = ["Profile", "Financial", "Risk", "Recommendation", "Simulate"];

export function OnboardingProgress({ current }: { current: number }) {
  return (
    <div className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">
          Step {current} of {steps.length}
        </p>
        <p className="text-sm text-slate-500">{steps[current - 1]}</p>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {steps.map((step, index) => (
          <div key={step} className={`h-2 rounded-full ${index + 1 <= current ? "bg-leaf-600" : "bg-slate-200"}`} />
        ))}
      </div>
    </div>
  );
}
