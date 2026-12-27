"use client"

import { Lock } from "lucide-react"
import { useActionState, useEffect } from "react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { errorsFor } from "@/lib/form"
import { initials } from "@/lib/format"
import { updateProfileAction } from "./actions"

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, null)

  useEffect(() => {
    if (state?.saved) toast.success("Profile updated")
  }, [state])

  return (
    <div className="grid grid-cols-[1fr_9rem] gap-8">
      <form action={action} className="space-y-5">
        <Field data-invalid={!!state?.errors.name}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            name="name"
            defaultValue={name}
            autoComplete="off"
            aria-invalid={!!state?.errors.name}
          />
          <FieldDescription>
            Shown to other people in this console.
          </FieldDescription>
          <FieldError errors={errorsFor(state, "name")} />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <div className="relative">
            <Input
              id="email"
              value={email}
              readOnly
              disabled
              className="pr-9"
            />
            <Lock className="absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>
          <FieldDescription>
            Only an admin can change your email.
          </FieldDescription>
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Updating..." : "Update profile"}
        </Button>
      </form>
      <div className="space-y-2">
        <p className="text-sm font-medium">Profile picture</p>
        <div className="relative w-fit">
          <Avatar className="size-32">
            <AvatarFallback className="text-2xl font-semibold">
              {initials(name)}
            </AvatarFallback>
          </Avatar>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="absolute bottom-3 left-1 shadow-xs"
          >
            Edit
          </Button>
        </div>
      </div>
    </div>
  )
}
