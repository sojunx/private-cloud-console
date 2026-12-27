import { beforeEach, describe, expect, it } from "vitest"
import {
  createDomain,
  listDomains,
  listDomainsForInstance,
  traefikLabels,
} from "./domains"
import { listInstances } from "./instances"
import { resetStore } from "./store"

beforeEach(resetStore)

async function instanceId() {
  return (await listInstances())[0].id
}

describe("domains", () => {
  it("normalizes and accepts one label under a root domain", async () => {
    const r = await createDomain({
      hostname: " Shop.Example.com ",
      instanceId: await instanceId(),
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.value.hostname).toBe("shop.example.com")
    expect(r.value.status).toBe("pending")
  })

  it.each([
    "a.b.example.com",
    "example.com",
    "app.other.com",
    "app.example.com.",
    "my app.example.com",
    "-app.example.com",
  ])("rejects %s", async (hostname) => {
    const r = await createDomain({ hostname, instanceId: await instanceId() })
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.hostname).toBeDefined()
  })

  it("rejects a duplicate hostname and an unknown instance", async () => {
    const r = await createDomain({
      hostname: "app.example.com",
      instanceId: "i-missing",
    })
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.hostname).toBeDefined()
    expect(r.errors.instanceId).toBeDefined()
  })

  it("lists domains with instance names and per instance", async () => {
    const [d] = await listDomains()
    expect(d.instanceName).toBe("web-1")
    expect(await listDomainsForInstance(d.instanceId)).not.toHaveLength(0)
  })

  it("builds Traefik labels", async () => {
    const [d] = await listDomains()
    const labels = traefikLabels(d)
    const name = d.hostname.split(".")[0]
    expect(labels).toContain(
      `traefik.http.routers.${name}.rule=Host(\`${d.hostname}\`)`,
    )
    expect(labels).toContain(
      `traefik.http.routers.${name}.tls.certresolver=cloudflare`,
    )
    expect(labels).toContain(
      `traefik.http.services.${name}.loadbalancer.server.port=80`,
    )
  })
})
