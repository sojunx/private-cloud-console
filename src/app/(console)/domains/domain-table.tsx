"use client"

import { ChevronDown, Globe } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { type Column, DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { deleteDomainsAction } from "./actions"
import { AddDomainDialog } from "./add-dialog"
import { TraefikLabels } from "./traefik-labels"

export type DomainRow = {
  id: string
  hostname: string
  instanceName: string
  status: "active" | "pending"
  created: string
  labels: string[]
}

const COLUMNS: Column<DomainRow>[] = [
  {
    header: "Hostname",
    cell: (d) => <span className="font-medium">{d.hostname}</span>,
  },
  { header: "Instance", cell: (d) => d.instanceName },
  {
    header: "Status",
    cell: (d) =>
      d.status === "active" ? (
        <Badge className="bg-success-subtle text-success">Active</Badge>
      ) : (
        <Badge className="bg-warning-subtle text-warning">Pending</Badge>
      ),
  },
  {
    header: "Created",
    cell: (d) => <span className="text-muted-foreground">{d.created}</span>,
  },
]

function ActionsMenu({
  selected,
  clear,
}: {
  selected: DomainRow[]
  clear: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)
  const names = selected.map((d) => d.hostname).join(", ")

  function remove() {
    startTransition(async () => {
      await deleteDomainsAction(selected.map((d) => d.id))
      setConfirming(false)
      clear()
      toast.success(`Deleted ${names}`)
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              disabled={selected.length === 0 || pending}
            />
          }
        >
          Actions <ChevronDown />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirming(true)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${selected.length === 1 ? "domain" : `${selected.length} domains`}?`}
        description={`${names} will stop routing to your instance. This can't be undone.`}
        confirmLabel="Delete"
        pending={pending}
        onConfirm={remove}
      />
    </>
  )
}

export function DomainTable({
  rows,
  instances,
}: {
  rows: DomainRow[]
  instances: { id: string; name: string }[]
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const active = rows.find((r) => r.id === selectedId) ?? rows[0]
  const add = <AddDomainDialog instances={instances} />

  return (
    <>
      <DataTable
        title="Domains"
        description="Public hostnames that route to an app on one of your instances."
        primaryAction={add}
        rows={rows}
        columns={COLUMNS}
        filterText={(d) => `${d.hostname} ${d.instanceName} ${d.status}`}
        filterPlaceholder="Filter domains"
        activeId={active?.id}
        onRowClick={(d) => setSelectedId(d.id)}
        actions={(selected, clear) => (
          <ActionsMenu selected={selected} clear={clear} />
        )}
        empty={
          <EmptyState
            icon={Globe}
            title="No domains"
            description="Add a hostname to route traffic to an app on your instance."
            action={add}
          />
        }
      />
      {active && (
        <TraefikLabels hostname={active.hostname} labels={active.labels} />
      )}
    </>
  )
}
