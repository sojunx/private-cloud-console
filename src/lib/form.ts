import type { FieldErrors } from "@/lib/data/types"

/** What a form server action returns to `useActionState`. */
export type FormState = { errors: FieldErrors } | null

/** Errors for one field, shaped for shadcn's `<FieldError errors>`. */
export function errorsFor(state: FormState, field: string) {
  return state?.errors[field]?.map((message) => ({ message }))
}
