import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function Widget({
  title,
  zone,
  className,
  children,
}: {
  title: string
  zone?: string
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={cn("flex flex-col rounded-md border bg-background", className)}
    >
      <header className="flex items-center gap-2 border-b px-4 py-2.5">
        <h2 className="text-sm font-semibold">{title}</h2>
        {zone && (
          <Badge variant="secondary" className="font-mono">
            {zone}
          </Badge>
        )}
      </header>
      <div className="flex-1 p-4">{children}</div>
    </section>
  )
}

export function WidgetSkeleton({ title }: { title: string }) {
  return (
    <Widget title={title}>
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </Widget>
  )
}
