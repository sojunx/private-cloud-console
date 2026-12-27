import { beforeEach, describe, expect, it } from "vitest"
import { deleteKeyPairs, importKeyPair, listKeyPairs } from "./key-pairs"
import { resetStore } from "./store"

beforeEach(resetStore)

const KEY =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIA2PiSVD+EWCxe/Pa+JhKCecFZNIYkAZSrkMK/6Dc+3o"

describe("key pairs", () => {
  it("imports an ed25519 key with a SHA256 fingerprint", async () => {
    const r = await importKeyPair({
      name: "new-key",
      publicKey: `${KEY} me@pc`,
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.value.type).toBe("ed25519")
    expect(r.value.fingerprint).toMatch(/^SHA256:[A-Za-z0-9+/]{43}$/)
  })

  it("rejects a malformed key and a duplicate name", async () => {
    const r = await importKeyPair({ name: "my-laptop", publicKey: "not a key" })
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.publicKey).toBeDefined()
    expect(r.errors.name).toBeDefined()
  })

  it("lists which instances use each key", async () => {
    const used = (await listKeyPairs()).find((k) => k.name === "my-laptop")
    expect(used?.usedBy).toContain("web-1")
  })

  it("refuses to delete a key pair in use", async () => {
    const used = (await listKeyPairs()).find((k) => k.usedBy.length > 0)
    if (!used) throw new Error("seed has no used key")
    const r = await deleteKeyPairs([used.id])
    expect(r.ok).toBe(false)
    expect((await listKeyPairs()).some((k) => k.id === used.id)).toBe(true)
  })

  it("deletes an unused key pair", async () => {
    const unused = (await listKeyPairs()).find((k) => k.usedBy.length === 0)
    if (!unused) throw new Error("seed has no unused key")
    expect((await deleteKeyPairs([unused.id])).ok).toBe(true)
    expect((await listKeyPairs()).some((k) => k.id === unused.id)).toBe(false)
  })
})
