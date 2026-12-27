"use client"

import { Plus } from "lucide-react"
import { useActionState, useState } from "react"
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
import { ROOT_DOMAINS } from "@/lib/data/types"
import { errorsFor } from "@/lib/form"
import { type AddDomainState, addDomainAction } from "./actions"

type InstanceOption = { id: string; name: string }

function AddForm({
  instances,
  onDone,
}: {
  instances: InstanceOption[]
  onDone: () => void
}) {
  const [state, action, pending] = useActionState<AddDomainState, FormData>(
    async (prev, formData) => {
      const next = await addDomainAction(prev, formData)
      if (next && "done" in next) {
        toast.success(`Added ${next.done}`)
        onDone()
      }
      return next
    },
    null,
  )
  const errors = state && "errors" in state ? state : null
  const [root, setRoot] = useState<string>(ROOT_DOMAINS[0])
  const [instanceId, setInstanceId] = useState(instances[0]?.id ?? "")

  if (instances.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You have no instances yet. Launch an instance first, then add a domain
        for it.
      </p>
    )
  }

  return (
    <form action={action} className="space-y-4">
      <Field data-invalid={!!errors?.errors.label}>
        <FieldLabel htmlFor="label">Hostname</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="label"
            name="label"
            placeholder="app"
            autoComplete="off"
            aria-invalid={!!errors?.errors.label}
          />
          <Select
            name="root"
            value={root}
            onValueChange={(v) => setRoot(v ?? ROOT_DOMAINS[0])}
            items={ROOT_DOMAINS.map((r) => ({ value: r, label: `.${r}` }))}
          >
            <SelectTrigger className="w-44 shrink-0" aria-label="Root domain">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROOT_DOMAINS.map((r) => (
                <SelectItem key={r} value={r}>
                  .{r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <FieldError errors={errorsFor(errors, "label")} />
      </Field>
      <Field data-invalid={!!errors?.errors.instanceId}>
        <FieldLabel htmlFor="instanceId">Instance</FieldLabel>
        <Select
          name="instanceId"
          value={instanceId}
          onValueChange={(v) => setInstanceId(v ?? "")}
          items={instances.map((i) => ({ value: i.id, label: i.name }))}
        >
          <SelectTrigger id="instanceId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {instances.map((i) => (
              <SelectItem key={i.id} value={i.id}>
                {i.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError errors={errorsFor(errors, "instanceId")} />
      </Field>
      <FieldError errors={errorsFor(errors, "form")} />
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add domain"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function AddDomainDialog({
  instances,
}: {
  instances: InstanceOption[]
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus /> Add domain
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add domain</DialogTitle>
          <DialogDescription>
            Map a public hostname to one of your instances.
          </DialogDescription>
        </DialogHeader>
        <AddForm instances={instances} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
