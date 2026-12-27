import { cn } from "@/lib/utils"

/** A small server rack: three units, a green status light on the top one. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-6", className)}
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="4" className="fill-primary" />
      {[5, 10.5, 16].map((y) => (
        <g key={y}>
          <rect x="5" y={y} width="14" height="3.5" rx="0.75" fill="white" />
          <circle
            cx="16.75"
            cy={y + 1.75}
            r="0.9"
            className={y === 5 ? "fill-success" : "fill-primary"}
          />
        </g>
      ))}
    </svg>
  )
}
