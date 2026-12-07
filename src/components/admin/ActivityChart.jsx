/**
 * Two-series bar chart used on the dashboard and analytics pages.
 * Pure CSS so it stays crisp without a charting dependency.
 */
export default function ActivityChart({ data, height = 132, showLegend = true }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.found || 0, d.claimed || 0]))
  const ticks = [1, 0.66, 0.33, 0]

  return (
    <div>
      {showLegend && (
        <div className="mb-3 flex items-center gap-4 text-[10px] font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary-500" /> Found
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-400" /> Claimed
          </span>
        </div>
      )}

      <div className="relative" style={{ height }}>
        {/* gridlines */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
          {ticks.map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span className="w-6 shrink-0 text-right text-[8.5px] text-slate-300">
                {Math.round(max * t)}
              </span>
              <span className="h-px flex-1 bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="relative ml-8 flex h-full items-end gap-1.5 sm:gap-2.5">
          {data.map((d, i) => (
            <div key={`${d.label}-${i}`} className="group flex h-full min-w-0 flex-1 items-end justify-center gap-[3px]">
              <span
                title={`Found: ${d.found || 0}`}
                className="w-full max-w-[12px] rounded-t-[3px] bg-primary-500 transition group-hover:bg-primary-600"
                style={{ height: `${((d.found || 0) / max) * 100}%`, minHeight: d.found ? 3 : 0 }}
              />
              <span
                title={`Claimed: ${d.claimed || 0}`}
                className="w-full max-w-[12px] rounded-t-[3px] bg-violet-400 transition group-hover:bg-violet-500"
                style={{ height: `${((d.claimed || 0) / max) * 100}%`, minHeight: d.claimed ? 3 : 0 }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="ml-8 mt-2 flex items-center justify-between gap-1 text-[8.5px] font-medium text-slate-400">
        {data.map((d, i) => (
          <span key={`${d.label}-${i}`} className="flex-1 truncate text-center">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}
