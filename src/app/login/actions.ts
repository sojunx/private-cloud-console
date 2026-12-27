"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { signInSchema } from "@/lib/data"
import type { FormState } from "@/lib/form"
import { SESSION_COOKIE } from "@/lib/session-cookie"

export async function signInAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    const errors: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form")
      errors[key] = [...(errors[key] ?? []), issue.message]
    }
    return { errors }
  }
  // Fake auth: any email + password works.
  ;(await cookies()).set(
    SESSION_COOKIE,
    JSON.stringify({ email: parsed.data.email }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    },
  )
  redirect("/dashboard")
}

export async function signOutAction() {
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect("/login")
}
