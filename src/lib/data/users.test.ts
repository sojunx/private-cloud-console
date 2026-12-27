import { beforeEach, describe, expect, it } from "vitest"
import { resetStore } from "./store"
import {
  getUserByEmail,
  inviteUser,
  listUsers,
  removeUsers,
  updateProfile,
} from "./users"

beforeEach(resetStore)

describe("users", () => {
  it("invites a user with status invited", async () => {
    const r = await inviteUser({ email: "Hoa@Example.com", role: "member" })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.value).toMatchObject({
      email: "hoa@example.com",
      name: "hoa",
      status: "invited",
      lastSignInAt: null,
    })
  })

  it("rejects an existing email and a bad role", async () => {
    const r = await inviteUser({ email: "minh@example.com", role: "root" })
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.email).toBeDefined()
    expect(r.errors.role).toBeDefined()
  })

  it("finds users by email, case-insensitive", async () => {
    expect((await getUserByEmail("OWNER@example.com"))?.role).toBe("admin")
    expect(await getUserByEmail("nobody@example.com")).toBeNull()
  })

  it("never removes the last admin", async () => {
    const all = await listUsers()
    const r = await removeUsers(all.map((u) => u.id))
    expect(r.ok).toBe(false)
    expect((await listUsers()).some((u) => u.role === "admin")).toBe(true)
  })

  it("removes members", async () => {
    const minh = await getUserByEmail("minh@example.com")
    if (!minh) throw new Error("seed missing")
    expect((await removeUsers([minh.id])).ok).toBe(true)
    expect(await getUserByEmail("minh@example.com")).toBeNull()
  })

  it("updates the profile name", async () => {
    const owner = await getUserByEmail("owner@example.com")
    if (!owner) throw new Error("seed missing")
    expect((await updateProfile(owner.id, { name: "  " })).ok).toBe(false)
    const r = await updateProfile(owner.id, { name: "Phat" })
    expect(r.ok && r.value.name).toBe("Phat")
  })
})
