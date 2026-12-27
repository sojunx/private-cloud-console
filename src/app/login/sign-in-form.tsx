"use client"

import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { errorsFor } from "@/lib/form"
import { signInAction } from "./actions"

export function SignInForm() {
  const [state, action, pending] = useActionState(signInAction, null)
  return (
    <form action={action} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errorsFor(state, "email")}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errorsFor(state, "email")}
          />
          <FieldError errors={errorsFor(state, "email")} />
        </Field>
        <Field data-invalid={!!errorsFor(state, "password")}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errorsFor(state, "password")}
          />
          <FieldError errors={errorsFor(state, "password")} />
        </Field>
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </FieldGroup>
    </form>
  )
}
