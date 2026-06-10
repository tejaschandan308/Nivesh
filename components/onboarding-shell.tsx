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
    <main className="mx-auto max-w-[680px] px-[clamp(16px,4vw,32px)] py-10">
      <OnboardingProgress current={current} />
      <div className="mb-7 text-center">
        <h1 className="page-h text-[color:var(--text)]">{title}</h1>
        <p className="lead mx-auto mt-3 max-w-xl">{subtitle}</p>
      </div>
      {children}
    </main>
  );
}
