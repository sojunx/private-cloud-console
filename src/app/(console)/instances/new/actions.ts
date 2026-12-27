"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createInstance } from "@/lib/data"
import type { FormState } from "@/lib/form"
import { getSession } from "@/lib/session"

export async function launchInstanceAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession()
  if (!session) redirect("/login")
  const r = await createInstance(Object.fromEntries(formData), session.userId)
  if (!r.ok) return { errors: r.errors }
  revalidatePath("/", "layout")
  redirect(`/instances/${r.value.id}`)
}
