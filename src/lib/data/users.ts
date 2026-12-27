import { addError, fail, text, validate } from "./result"
import { inviteUserSchema, updateProfileSchema } from "./schemas"
import { copy, getStore, newId } from "./store"
import type { Result, User } from "./types"

export async function listUsers(): Promise<User[]> {
  return copy(getStore().users)
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const found = getStore().users.find((u) => u.email === text(email))
  return found ? copy(found) : null
}

export async function inviteUser(input: unknown): Promise<Result<User>> {
  const store = getStore()
  const r = validate(inviteUserSchema, input, (raw, errors) => {
    if (store.users.some((u) => u.email === text(raw.email)))
      addError(errors, "email", "This person already has access.")
  })
  if (!r.ok) return r
  const user: User = {
    id: newId("u"),
    name: r.value.email.split("@")[0],
    ...r.value,
    status: "invited",
    lastSignInAt: null,
  }
  store.users.push(user)
  return { ok: true, value: copy(user) }
}

/** Refuses the whole removal if it would leave no admin. */
export async function removeUsers(ids: string[]): Promise<Result<void>> {
  const store = getStore()
  const rest = store.users.filter((u) => !ids.includes(u.id))
  if (!rest.some((u) => u.role === "admin"))
    return fail({ form: ["Keep at least one admin."] })
  store.users = rest
  return { ok: true, value: undefined }
}

export async function updateProfile(
  userId: string,
  input: unknown,
): Promise<Result<User>> {
  const r = validate(updateProfileSchema, input, () => {})
  if (!r.ok) return r
  const user = getStore().users.find((u) => u.id === userId)
  if (!user) return fail({ form: ["User not found."] })
  user.name = r.value.name
  return { ok: true, value: copy(user) }
}
