"use client"

import { ChevronDown, Plus, Server } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { type Column, DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/empty-state"
import { StateBadge } from "@/components/state-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Instance, InstanceAction } from "@/lib/data/types"
import { deleteInstancesAction, instanceAction } from "./actions"

export type InstanceRow = Instance & { created: string }

const COLUMNS: Column<InstanceRow>[] = [
  {
    header: "Name",
    cell: (i) => (
      <Link href={`/instances/${i.id}`} className="font-medium hover:underline">
        {i.name}
      </Link>
    ),
  },
  { header: "State", cell: (i) => <StateBadge state={i.state} /> },
  {
    header: "Size",
    cell: (i) => (
      <>
        {i.size}{" "}
        <span className="text-muted-foreground">
          ({i.vcpu} vCPU / {i.memoryGb} GB)
        </span>
      </>
    ),
  },
  {
    header: "Private IP",
    cell: (i) => <span className="font-mono">{i.privateIp}</span>,
  },
  { header: "Zone", cell: (i) => i.zone },
  {
    header: "Created",
    cell: (i) => <span className="text-muted-foreground">{i.created}</span>,
  },
]

const VERBS: Record<InstanceAction, string> = {
  start: "Starting",
  stop: "Stopping",
  reboot: "Rebooting",
}

function LaunchButton() {
  return (
    <Button nativeButton={false} render={<Link href="/instances/new" />}>
      <Plus /> Launch instance
    </Button>
  )
}

function ActionsMenu({
  selected,
  clear,
}: {
  selected: InstanceRow[]
  clear: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)
  const ids = selected.map((i) => i.id)
  const names = selected.map((i) => i.name).join(", ")

  function run(action: InstanceAction) {
    startTransition(async () => {
      await instanceAction(ids, action)
      toast.success(`${VERBS[action]} ${names}`)
    })
  }

  function remove() {
    startTransition(async () => {
      await deleteInstancesAction(ids)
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
          <DropdownMenuItem onClick={() => run("start")}>
            Start
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => run("stop")}>Stop</DropdownMenuItem>
          <DropdownMenuItem onClick={() => run("reboot")}>
            Reboot
          </DropdownMenuItem>
          <DropdownMenuSeparator />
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
        title={`Delete ${selected.length === 1 ? "instance" : `${selected.length} instances`}?`}
        description={`${names} and their domains will be deleted. This can't be undone.`}
        confirmLabel="Delete"
        pending={pending}
        onConfirm={remove}
      />
    </>
  )
}

export function InstanceTable({ rows }: { rows: InstanceRow[] }) {
  return (
    <DataTable
      title="Instances"
      description="Virtual machines running on your Proxmox zones."
      primaryAction={<LaunchButton />}
      rows={rows}
      columns={COLUMNS}
      filterText={(i) => `${i.name} ${i.privateIp} ${i.state} ${i.size}`}
      filterPlaceholder="Filter instances"
      actions={(selected, clear) => (
        <ActionsMenu selected={selected} clear={clear} />
      )}
      empty={
        <EmptyState
          icon={Server}
          title="No instances"
          description="Launch a virtual machine to get started."
          action={<LaunchButton />}
        />
      }
    />
  )
}
