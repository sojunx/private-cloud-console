"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import * as z from "zod"
import { updatePasswordSchema, updateProfile } from "@/lib/data"
import type { FieldErrors } from "@/lib/data/types"
import { getSession } from "@/lib/session"

/** Like `FormState`, plus `saved` once the change went through. */
export type SaveState = { errors: FieldErrors; saved?: boolean } | null

export async function updateProfileAction(
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const session = await getSession()
  if (!session) redirect("/login")
  const r = await updateProfile(session.userId, { name: formData.get("name") })
  if (!r.ok) return { errors: r.errors }
  revalidatePath("/", "layout")
  return { errors: {}, saved: true }
}

export async function updatePasswordAction(
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const session = await getSession()
  if (!session) redirect("/login")
  const parsed = updatePasswordSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors as FieldErrors }
  }
  // Nothing is stored: there is no real backend yet.
  return { errors: {}, saved: true }
}
