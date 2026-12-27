import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { listDomains } from "./domains"
import {
  applyInstanceAction,
  createInstance,
  deleteInstances,
  getInstance,
  getInstanceMetrics,
  LAUNCH_MS,
  listInstances,
} from "./instances"
import { listKeyPairs } from "./key-pairs"
import { resetStore } from "./store"

beforeEach(resetStore)
afterEach(() => {
  vi.useRealTimers()
})

async function keyId() {
  return (await listKeyPairs())[0].id
}

describe("instances", () => {
  it("creates a pending instance with size presets and the zone", async () => {
    const r = await createInstance(
      {
        name: "api-1",
        size: "medium",
        diskGb: 20,
        image: "debian-12",
        keyPairId: await keyId(),
      },
      "u-owner",
    )
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.value).toMatchObject({
      vcpu: 2,
      memoryGb: 4,
      zone: "pve-home",
      state: "pending",
    })
    expect((await listInstances())[0].name).toBe("api-1")
  })

  it("becomes running once the fake launch time passes", async () => {
    vi.useFakeTimers()
    const r = await createInstance(
      {
        name: "api-2",
        size: "small",
        diskGb: 20,
        image: "ubuntu-24.04",
        keyPairId: await keyId(),
      },
      "u-owner",
    )
    if (!r.ok) throw new Error("launch failed")
    expect((await getInstance(r.value.id))?.state).toBe("pending")
    vi.advanceTimersByTime(LAUNCH_MS)
    expect((await getInstance(r.value.id))?.state).toBe("running")
  })

  it("rejects a duplicate name and an unknown key pair", async () => {
    const r = await createInstance(
      {
        name: "web-1",
        size: "small",
        diskGb: 20,
        image: "ubuntu-24.04",
        keyPairId: "key-nope",
      },
      "u-owner",
    )
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.name).toBeDefined()
    expect(r.errors.keyPairId).toBeDefined()
  })

  it("rejects bad names and disk sizes", async () => {
    const r = await createInstance(
      {
        name: "Bad Name",
        size: "small",
        diskGb: 500,
        image: "ubuntu-24.04",
        keyPairId: await keyId(),
      },
      "u-owner",
    )
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.name).toBeDefined()
    expect(r.errors.diskGb).toBeDefined()
  })

  it("stops and starts instances", async () => {
    const [web] = (await listInstances()).filter((i) => i.name === "web-1")
    await applyInstanceAction([web.id], "stop")
    expect((await getInstance(web.id))?.state).toBe("stopped")
    await applyInstanceAction([web.id], "start")
    expect((await getInstance(web.id))?.state).toBe("running")
  })

  it("deletes an instance together with its domains", async () => {
    const [web] = (await listInstances()).filter((i) => i.name === "web-1")
    expect((await listDomains()).some((d) => d.instanceId === web.id)).toBe(
      true,
    )
    await deleteInstances([web.id])
    expect(await getInstance(web.id)).toBeNull()
    expect((await listDomains()).some((d) => d.instanceId === web.id)).toBe(
      false,
    )
  })

  it("returns null for an unknown id", async () => {
    expect(await getInstance("i-missing")).toBeNull()
  })

  it("returns 24 deterministic metric points in 0..100", async () => {
    const [web] = await listInstances()
    const a = await getInstanceMetrics(web.id)
    const b = await getInstanceMetrics(web.id)
    expect(a.cpu).toHaveLength(24)
    expect(a).toEqual(b)
    expect(a.cpu.every((v) => v >= 0 && v <= 100)).toBe(true)
  })

  it("does not leak store references", async () => {
    const [first] = await listInstances()
    first.name = "hacked"
    expect((await getInstance(first.id))?.name).not.toBe("hacked")
  })
})
