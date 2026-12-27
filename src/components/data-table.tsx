"use client"

import { ChevronLeft, ChevronRight, RotateCw, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { type ReactNode, useState, useTransition } from "react"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { paginate } from "@/lib/data/paginate"
import { cn } from "@/lib/utils"

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

/**
 * The list page pattern: header with count, Refresh and Actions, then a table
 * with a filter box, pagination and row checkboxes.
 */
export function DataTable<T extends { id: string }>({
  title,
  description,
  primaryAction,
  rows,
  columns,
  filterText,
  filterPlaceholder,
  actions,
  empty,
  activeId,
  onRowClick,
}: {
  title: string
  description: string
  primaryAction?: ReactNode
  rows: T[]
  columns: Column<T>[]
  /** Text the filter box matches against, case-insensitive. */
  filterText: (row: T) => string
  filterPlaceholder: string
  /** The Actions menu; gets the selected rows and a way to clear them. */
  actions?: (selected: T[], clear: () => void) => ReactNode
  /** Shown instead of the table when there are no rows at all. */
  empty: ReactNode
  activeId?: string
  onRowClick?: (row: T) => void
}) {
  const router = useRouter()
  const [refreshing, startRefresh] = useTransition()
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const term = query.trim().toLowerCase()
  const filtered = term
    ? rows.filter((r) => filterText(r).toLowerCase().includes(term))
    : rows
  const view = paginate(filtered, page)
  const selected = rows.filter((r) => selectedIds.has(r.id))
  const allOnPage =
    view.rows.length > 0 && view.rows.every((r) => selectedIds.has(r.id))

  function toggle(ids: string[], on: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const id of ids) on ? next.add(id) : next.delete(id)
      return next
    })
  }

  return (
    <>
      <PageHeader
        title={
          <>
            {title}{" "}
            <span className="font-normal text-muted-foreground">
              ({rows.length})
            </span>
          </>
        }
        description={description}
        actions={
          <>
            <Button
              variant="outline"
              size="icon"
              aria-label="Refresh"
              onClick={() => startRefresh(() => router.refresh())}
            >
              <RotateCw className={cn(refreshing && "animate-spin")} />
            </Button>
            {actions?.(selected, () => setSelectedIds(new Set()))}
            {primaryAction}
          </>
        }
      />
      <div className="overflow-hidden rounded-md border bg-background">
        {rows.length === 0 ? (
          empty
        ) : (
          <>
            <div className="flex items-center justify-between gap-4 border-b p-3">
              <div className="relative w-72">
                <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setPage(1)
                  }}
                  placeholder={filterPlaceholder}
                  aria-label={filterPlaceholder}
                  className="pl-8"
                />
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Previous page"
                  disabled={view.page <= 1}
                  onClick={() => setPage(view.page - 1)}
                >
                  <ChevronLeft />
                </Button>
                <span className="tabular-nums">
                  {view.page} / {view.pageCount}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Next page"
                  disabled={view.page >= view.pageCount}
                  onClick={() => setPage(view.page + 1)}
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-10 pl-4">
                    <Checkbox
                      aria-label="Select all on this page"
                      checked={allOnPage}
                      onCheckedChange={(on) =>
                        toggle(
                          view.rows.map((r) => r.id),
                          on,
                        )
                      }
                    />
                  </TableHead>
                  {columns.map((c) => (
                    <TableHead
                      key={c.header}
                      className={cn(
                        "font-semibold text-foreground",
                        c.className,
                      )}
                    >
                      {c.header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {view.rows.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length + 1}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No matches for “{query.trim()}”.
                    </TableCell>
                  </TableRow>
                )}
                {view.rows.map((row) => {
                  const isSelected =
                    selectedIds.has(row.id) || row.id === activeId
                  return (
                    <TableRow
                      key={row.id}
                      data-state={isSelected ? "selected" : undefined}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={cn(
                        "data-[state=selected]:bg-accent",
                        onRowClick && "cursor-pointer",
                      )}
                    >
                      <TableCell
                        className="pl-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          aria-label="Select row"
                          checked={selectedIds.has(row.id)}
                          onCheckedChange={(on) => toggle([row.id], on)}
                        />
                      </TableCell>
                      {columns.map((c) => (
                        <TableCell key={c.header} className={c.className}>
                          {c.cell(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </>
        )}
      </div>
    </>
  )
}
