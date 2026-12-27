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
import { Textarea } from "@/components/ui/textarea"
import { errorsFor } from "@/lib/form"
import { importKeyPairAction } from "./actions"

function ImportForm({ onDone }: { onDone: () => void }) {
  const [state, action, pending] = useActionState(importKeyPairAction, null)
  const done = !!state && Object.keys(state.errors).length === 0

  useEffect(() => {
    if (done) {
      toast.success("Key pair imported")
      onDone()
    }
  }, [done, onDone])

  return (
    <form action={action} className="space-y-4">
      <Field data-invalid={!!state?.errors.name}>
        <FieldLabel htmlFor="kp-name">Name</FieldLabel>
        <Input
          id="kp-name"
          name="name"
          placeholder="laptop"
          autoComplete="off"
          aria-invalid={!!state?.errors.name}
        />
        <FieldError errors={errorsFor(state, "name")} />
      </Field>
      <Field data-invalid={!!state?.errors.publicKey}>
        <FieldLabel htmlFor="kp-key">Public key</FieldLabel>
        <Textarea
          id="kp-key"
          name="publicKey"
          rows={5}
          className="font-mono"
          placeholder="Paste the contents of ~/.ssh/id_ed25519.pub"
          aria-invalid={!!state?.errors.publicKey}
        />
        <FieldError errors={errorsFor(state, "publicKey")} />
      </Field>
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          Import
        </Button>
      </DialogFooter>
    </form>
  )
}

export function ImportDialog() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus /> Import key pair
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import key pair</DialogTitle>
          <DialogDescription>
            Add an SSH public key you can attach to instances.
          </DialogDescription>
        </DialogHeader>
        <ImportForm onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
