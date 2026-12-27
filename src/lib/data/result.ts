import { type ZodType, z } from "zod"
import type { FieldErrors, Result } from "./types"

export function fail(errors: FieldErrors): { ok: false; errors: FieldErrors } {
  return { ok: false, errors }
}

export function addError(errors: FieldErrors, field: string, message: string) {
  if (!errors[field]) errors[field] = []
  errors[field].push(message)
}

/**
 * Validates input with a schema, then runs extra checks (duplicates, unknown
 * references) against the raw input so all field errors come back together.
 */
export function validate<T>(
  schema: ZodType<T>,
  input: unknown,
  check: (raw: Record<string, unknown>, errors: FieldErrors) => void,
): Result<T> {
  const parsed = schema.safeParse(input)
  const errors: FieldErrors = parsed.success
    ? {}
    : (z.flattenError(parsed.error).fieldErrors as FieldErrors)
  const raw =
    typeof input === "object" && input !== null
      ? (input as Record<string, unknown>)
      : {}
  check(raw, errors)
  if (!parsed.success || Object.keys(errors).length > 0) return fail(errors)
  return { ok: true, value: parsed.data }
}

export function text(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : ""
}
