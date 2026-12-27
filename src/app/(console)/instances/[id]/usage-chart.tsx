/** A plain SVG area chart for 0–100 % values; no chart library needed. */
export function UsageChart({
  label,
  points,
}: {
  label: string
  points: number[]
}) {
  const w = 400
  const h = 120
  const step = w / Math.max(1, points.length - 1)
  const line = points
    .map((p, i) => `${i * step},${h - (p / 100) * h}`)
    .join(" ")
  const latest = points.at(-1) ?? 0
  return (
    <figure>
      <figcaption className="mb-2 flex justify-between text-sm">
        <span className="text-muted-foreground">Last 24 hours</span>
        <span className="font-semibold tabular-nums">{latest}% now</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="h-32 w-full text-chart-1"
        role="img"
        aria-label={`${label}, last 24 hours, now ${latest}%`}
      >
        <polygon
          points={`0,${h} ${line} ${w},${h}`}
          className="fill-chart-1/10"
        />
        <polyline
          points={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </figure>
  )
}
