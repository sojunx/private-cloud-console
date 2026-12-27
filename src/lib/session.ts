import { cookies } from "next/headers"
import { getUserByEmail } from "@/lib/data"
import type { Role } from "@/lib/data/types"
import { parseSessionCookie, SESSION_COOKIE } from "./session-cookie"

export { SESSION_COOKIE } from "./session-cookie"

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
  const email = parseSessionCookie((await cookies()).get(SESSION_COOKIE)?.value)
  return email ? sessionFor(email) : null
}
