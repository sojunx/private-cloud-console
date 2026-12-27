import { beforeEach, describe, expect, it } from "vitest"
import {
  listActivity,
  listNotifications,
  markAllNotificationsRead,
} from "./activity"
import { getCapacity, getResourceCounts } from "./dashboard"
import { listInstances } from "./instances"
import { paginate } from "./paginate"
import { searchAll } from "./search"
import { resetStore } from "./store"

beforeEach(resetStore)

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

describe("paginate", () => {
  it("returns the requested page", () => {
    expect(paginate(range(25), 3)).toEqual({
      rows: [20, 21, 22, 23, 24],
      page: 3,
      pageCount: 3,
    })
  })
  it("clamps out-of-range and bad pages", () => {
    expect(paginate(range(25), 9).page).toBe(3)
    expect(paginate(range(25), 0).page).toBe(1)
    expect(paginate(range(25), Number.NaN).page).toBe(1)
  })
  it("has one page when empty", () => {
    expect(paginate([], 1)).toEqual({ rows: [], page: 1, pageCount: 1 })
  })
})

describe("search", () => {
  it("finds instances, domains and pages case-insensitively", async () => {
    const r = await searchAll("WEB")
    expect(r.instances.map((i) => i.name)).toContain("web-1")
    expect((await searchAll("blog")).domains).toHaveLength(1)
    expect((await searchAll("launch")).pages[0]).toEqual({
      label: "Launch instance",
      href: "/instances/new",
    })
  })
  it("returns nothing for a blank query", async () => {
    const r = await searchAll("  ")
    expect(r.instances.length + r.domains.length + r.pages.length).toBe(0)
  })
})

describe("activity and notifications", () => {
  it("filters activity by instance, newest first, with a limit", async () => {
    const [web] = (await listInstances()).filter((i) => i.name === "web-1")
    const events = await listActivity({ instanceId: web.id })
    expect(events.every((e) => e.instanceId === web.id)).toBe(true)
    const all = await listActivity({ limit: 2 })
    expect(all).toHaveLength(2)
    expect(all[0].at.getTime()).toBeGreaterThanOrEqual(all[1].at.getTime())
  })
  it("marks all notifications read", async () => {
    expect((await listNotifications()).some((n) => !n.read)).toBe(true)
    await markAllNotificationsRead()
    expect((await listNotifications()).every((n) => n.read)).toBe(true)
  })
})

describe("dashboard", () => {
  it("counts resources", async () => {
    expect(await getResourceCounts()).toEqual({
      instances: 3,
      running: 1,
      keyPairs: 3,
      domains: 2,
      users: 4,
    })
  })
  it("sums capacity from running instances, disk from all", async () => {
    const c = await getCapacity()
    expect(c.cpu).toEqual({ used: 2, total: 16 })
    expect(c.memoryGb).toEqual({ used: 4, total: 64 })
    expect(c.diskGb.total).toBe(2000)
  })
})
