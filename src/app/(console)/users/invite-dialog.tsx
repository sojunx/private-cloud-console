"use client"

import { Plus } from "lucide-react"
import { useActionState, useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { errorsFor } from "@/lib/form"
import { inviteUserAction } from "./actions"

const ROLES = [
  { value: "member", label: "Member" },
  { value: "admin", label: "Admin" },
]

function InviteForm({ onDone }: { onDone: () => void }) {
  const [state, action, pending] = useActionState(inviteUserAction, null)
  const [role, setRole] = useState("member")
  const done = state !== null && Object.keys(state.errors).length === 0

  useEffect(() => {
    if (done) {
      toast.success("Invitation sent")
      onDone()
    }
  }, [done, onDone])

  return (
    <form action={action} className="space-y-4">
      <Field data-invalid={!!state?.errors.email}>
        <FieldLabel htmlFor="invite-email">Email</FieldLabel>
        <Input
          id="invite-email"
          name="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="off"
          aria-invalid={!!state?.errors.email}
        />
        <FieldError errors={errorsFor(state, "email")} />
      </Field>
      <Field data-invalid={!!state?.errors.role}>
        <FieldLabel htmlFor="invite-role">Role</FieldLabel>
        <Select
          name="role"
          value={role}
          onValueChange={(v) => setRole(v ?? "member")}
          items={ROLES}
        >
          <SelectTrigger id="invite-role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError errors={errorsFor(state, "role")} />
      </Field>
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          Invite user
        </Button>
      </DialogFooter>
    </form>
  )
}

export function InviteDialog() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus /> Invite user
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite user</DialogTitle>
          <DialogDescription>
            They can sign in to this console once they accept.
          </DialogDescription>
        </DialogHeader>
        {open && <InviteForm onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  )
}
