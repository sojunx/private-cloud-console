import type { InstanceState } from "@/lib/data/types"
import { cn } from "@/lib/utils"

const STYLES: Record<InstanceState, { label: string; dot: string }> = {
  running: { label: "Running", dot: "bg-success" },
  pending: { label: "Pending", dot: "bg-warning animate-pulse" },
  stopping: { label: "Stopping", dot: "bg-warning animate-pulse" },
  stopped: { label: "Stopped", dot: "bg-muted-foreground/40" },
}

export function StateBadge({ state }: { state: InstanceState }) {
  const { label, dot } = STYLES[state]
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("size-2 rounded-full", dot)} />
      {label}
    </span>
  )
}
