export const SESSION_COOKIE = "pcc_session"

/** The email in a session cookie, or null when the cookie is missing or broken. */
export function parseSessionCookie(raw: string | undefined): string | null {
  if (!raw) return null
  try {
    const email = JSON.parse(raw)?.email
    return typeof email === "string" && email.includes("@") ? email : null
  } catch {
    return null
  }
}
