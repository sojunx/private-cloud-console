"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { inviteUser, removeUsers } from "@/lib/data"
import type { FormState } from "@/lib/form"
import { getSession } from "@/lib/session"

async function requireAdmin() {
  const session = await getSession()
  if (session?.role !== "admin") throw new Error("Not allowed.")
  return session
}

export async function inviteUserAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin()
  const r = await inviteUser(Object.fromEntries(formData))
  if (!r.ok) return { errors: r.errors }
  revalidatePath("/", "layout")
  return { errors: {} }
}

export async function removeUsersAction(
  userIds: string[],
): Promise<{ ok: true } | { ok: false; message: string }> {
  const session = await requireAdmin()
  const ids = z.array(z.string()).min(1).parse(userIds)
  if (ids.includes(session.userId))
    return { ok: false, message: "You can't remove your own account." }
  const r = await removeUsers(ids)
  if (!r.ok) return { ok: false, message: r.errors.form?.[0] ?? "Failed." }
  revalidatePath("/", "layout")
  return { ok: true }
}
