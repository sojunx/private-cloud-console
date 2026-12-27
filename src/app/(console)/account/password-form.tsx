"use client"

import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { errorsFor } from "@/lib/form"
import { updatePasswordAction } from "./actions"

export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.saved) {
      toast.success("Password updated")
      formRef.current?.reset()
    }
  }, [state])

  return (
    <form ref={formRef} action={action} className="max-w-md space-y-5">
      <Field data-invalid={!!state?.errors.oldPassword}>
        <FieldLabel htmlFor="oldPassword">Old password</FieldLabel>
        <Input
          id="oldPassword"
          name="oldPassword"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!state?.errors.oldPassword}
        />
        <FieldError errors={errorsFor(state, "oldPassword")} />
      </Field>
      <Field data-invalid={!!state?.errors.newPassword}>
        <FieldLabel htmlFor="newPassword">New password</FieldLabel>
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!state?.errors.newPassword}
        />
        <FieldError errors={errorsFor(state, "newPassword")} />
      </Field>
      <Field data-invalid={!!state?.errors.confirmPassword}>
        <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!state?.errors.confirmPassword}
        />
        <FieldDescription>Use at least 8 characters.</FieldDescription>
        <FieldError errors={errorsFor(state, "confirmPassword")} />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Updating..." : "Update password"}
      </Button>
    </form>
  )
}
