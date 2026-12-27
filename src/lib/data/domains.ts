import { addError, text, validate } from "./result"
import { createDomainSchema } from "./schemas"
import { copy, getStore, logActivity, newId } from "./store"
import type { Domain, DomainWithInstance, Result } from "./types"

export async function listDomains(): Promise<DomainWithInstance[]> {
  const { domains, instances } = getStore()
  return copy(
    domains.map((d) => ({
      ...d,
      instanceName: instances.find((i) => i.id === d.instanceId)?.name ?? "",
    })),
  )
}

export async function listDomainsForInstance(
  instanceId: string,
): Promise<Domain[]> {
  return copy(getStore().domains.filter((d) => d.instanceId === instanceId))
}

export async function createDomain(input: unknown): Promise<Result<Domain>> {
  const store = getStore()
  const r = validate(createDomainSchema, input, (raw, errors) => {
    if (store.domains.some((d) => d.hostname === text(raw.hostname)))
      addError(errors, "hostname", "This hostname is already mapped.")
    if (raw.instanceId && !store.instances.some((i) => i.id === raw.instanceId))
      addError(errors, "instanceId", "This instance doesn't exist.")
  })
  if (!r.ok) return r
  const domain: Domain = {
    id: newId("dom"),
    ...r.value,
    status: "pending",
    createdAt: new Date(),
  }
  store.domains.push(domain)
  logActivity(domain.instanceId, `Domain ${domain.hostname} added`)
  return { ok: true, value: copy(domain) }
}

export async function deleteDomains(ids: string[]): Promise<void> {
  const store = getStore()
  store.domains = store.domains.filter((d) => !ids.includes(d.id))
}

/** Docker Compose labels that route the hostname through Traefik. */
export function traefikLabels(domain: Domain, port = 80): string[] {
  const name = domain.hostname.split(".")[0]
  return [
    "traefik.enable=true",
    `traefik.http.routers.${name}.rule=Host(\`${domain.hostname}\`)`,
    `traefik.http.routers.${name}.entrypoints=websecure`,
    `traefik.http.routers.${name}.tls.certresolver=cloudflare`,
    `traefik.http.services.${name}.loadbalancer.server.port=${port}`,
  ]
}
