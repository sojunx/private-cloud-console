"use client"

import { ChevronDown, KeyRound } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { type Column, DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { KeyPairWithUsage } from "@/lib/data/types"
import { deleteKeyPairsAction } from "./actions"
import { ImportDialog } from "./import-dialog"

export type KeyPairRow = KeyPairWithUsage & { created: string }

const COLUMNS: Column<KeyPairRow>[] = [
  {
    header: "Name",
    cell: (k) => <span className="font-medium">{k.name}</span>,
  },
  { header: "Type", cell: (k) => k.type },
  {
    header: "Fingerprint",
    cell: (k) => (
      <span className="block max-w-72 truncate font-mono" title={k.fingerprint}>
        {k.fingerprint}
      </span>
    ),
  },
  {
    header: "Used by",
    cell: (k) => (k.usedBy.length > 0 ? k.usedBy.join(", ") : "—"),
  },
  {
    header: "Created",
    cell: (k) => <span className="text-muted-foreground">{k.created}</span>,
  },
]

function ActionsMenu({
  selected,
  clear,
}: {
  selected: KeyPairRow[]
  clear: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)
  const names = selected.map((k) => k.name).join(", ")

  function remove() {
    startTransition(async () => {
      const r = await deleteKeyPairsAction(selected.map((k) => k.id))
      setConfirming(false)
      if (r) {
        toast.error(r.errors.form?.join(" ") ?? "Could not delete key pairs")
        return
      }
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
        title={`Delete ${selected.length === 1 ? "key pair" : `${selected.length} key pairs`}?`}
        description={`${names} will be deleted. This can't be undone.`}
        confirmLabel="Delete"
        pending={pending}
        onConfirm={remove}
      />
    </>
  )
}

export function KeyPairTable({ rows }: { rows: KeyPairRow[] }) {
  return (
    <DataTable
      title="Key pairs"
      description="SSH public keys you can add to instances."
      primaryAction={<ImportDialog />}
      rows={rows}
      columns={COLUMNS}
      filterText={(k) => `${k.name} ${k.type} ${k.fingerprint}`}
      filterPlaceholder="Filter key pairs"
      actions={(selected, clear) => (
        <ActionsMenu selected={selected} clear={clear} />
      )}
      empty={
        <EmptyState
          icon={KeyRound}
          title="No key pairs"
          description="Import an SSH public key to log in to your instances."
          action={<ImportDialog />}
        />
      }
    />
  )
}
