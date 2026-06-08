import { OnboardingProgress } from "@/components/onboarding-progress";

export function OnboardingShell({
  current,
  title,
  subtitle,
  children
}: {
  current: number;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <OnboardingProgress current={current} />
      <div className="mb-7">
        <h1 className="text-3xl font-semibold text-slate-950">{title}</h1>
        <p className="mt-2 text-slate-600">{subtitle}</p>
      </div>
      {children}
    </main>
  );
}
