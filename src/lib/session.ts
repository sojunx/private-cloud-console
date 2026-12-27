import { cookies } from "next/headers"
import { getUserByEmail } from "@/lib/data"
import type { Role } from "@/lib/data/types"

export const SESSION_COOKIE = "pcc_session"

export interface Session {
  userId: string
  name: string
  email: string
  role: Role
}

/** Known users keep their role; any other email signs in as an admin. */
export async function sessionFor(email: string): Promise<Session> {
  const user = await getUserByEmail(email)
  if (user)
    return {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }
  const name = email.split("@")[0]
  return { userId: `u-${name}`, name, email, role: "admin" }
}

export async function getSession(): Promise<Session | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value
  let email: string | undefined
  try {
    email = raw ? JSON.parse(raw).email : undefined
  } catch {
    email = undefined
  }
  // Until sign-in exists (plan Task 11), a missing cookie means the seeded admin.
  return sessionFor(email ?? "owner@example.com")
}
