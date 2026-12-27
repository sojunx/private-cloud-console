"use client"

import { ChevronDown, Users } from "lucide-react"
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
import type { User } from "@/lib/data/types"
import { removeUsersAction } from "./actions"
import { InviteDialog } from "./invite-dialog"

export type UserRow = User & { lastSignIn: string }

const COLUMNS: Column<UserRow>[] = [
  {
    header: "Name",
    cell: (u) => <span className="font-medium">{u.name}</span>,
  },
  { header: "Email", cell: (u) => u.email },
  { header: "Role", cell: (u) => (u.role === "admin" ? "Admin" : "Member") },
  {
    header: "Status",
    cell: (u) =>
      u.status === "active" ? (
        <Badge className="bg-success-subtle text-success">Active</Badge>
      ) : (
        <Badge className="bg-warning-subtle text-warning">Invited</Badge>
      ),
  },
  {
    header: "Last sign-in",
    cell: (u) => <span className="text-muted-foreground">{u.lastSignIn}</span>,
  },
]

function ActionsMenu({
  selected,
  clear,
}: {
  selected: UserRow[]
  clear: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)
  const names = selected.map((u) => u.name).join(", ")

  function remove() {
    startTransition(async () => {
      const r = await removeUsersAction(selected.map((u) => u.id))
      setConfirming(false)
      if (!r.ok) {
        toast.error(r.message)
        return
      }
      clear()
      toast.success(`Removed ${names}`)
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
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Remove ${selected.length === 1 ? "user" : `${selected.length} users`}?`}
        description={`${names} will no longer be able to sign in.`}
        confirmLabel="Remove"
        pending={pending}
        onConfirm={remove}
      />
    </>
  )
}

export function UserTable({ rows }: { rows: UserRow[] }) {
  return (
    <DataTable
      title="Users"
      description="People who can sign in to this console."
      primaryAction={<InviteDialog />}
      rows={rows}
      columns={COLUMNS}
      filterText={(u) => `${u.name} ${u.email} ${u.role} ${u.status}`}
      filterPlaceholder="Filter users"
      actions={(selected, clear) => (
        <ActionsMenu selected={selected} clear={clear} />
      )}
      empty={
        <EmptyState
          icon={Users}
          title="No users"
          description="Invite someone to give them access."
          action={<InviteDialog />}
        />
      }
    />
  )
}
