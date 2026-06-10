import type { AllocationItem } from "@/lib/types";

export function AllocationCards({ allocation }: { allocation: AllocationItem[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {allocation.map((item) => (
        <article key={`${item.category}-${item.percentage}`} className="n-card">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h3 className="section-h text-[color:var(--text)]">{item.category}</h3>
            <span className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>
              {item.percentage}%
            </span>
          </div>
          <p className="text-sm leading-6 text-[color:var(--text-2)]">{item.rationale}</p>
          <p className="mt-4 rounded-[var(--radius-ctrl)] p-3 text-sm font-semibold text-[color:var(--text)]" style={{ background: "var(--accent-tint)" }}>{item.example_fund}</p>
        </article>
      ))}
    </div>
  );
}
