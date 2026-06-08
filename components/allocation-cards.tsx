import type { AllocationItem } from "@/lib/types";

export function AllocationCards({ allocation }: { allocation: AllocationItem[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {allocation.map((item) => (
        <article key={`${item.category}-${item.percentage}`} className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-950">{item.category}</h3>
            <span className="shrink-0 rounded-full bg-leaf-100 px-3 py-1 text-sm font-semibold text-leaf-700">
              {item.percentage}%
            </span>
          </div>
          <p className="text-sm leading-6 text-slate-600">{item.rationale}</p>
          <p className="mt-4 rounded-md bg-slate-50 p-3 text-sm font-medium text-slate-700">{item.example_fund}</p>
        </article>
      ))}
    </div>
  );
}
