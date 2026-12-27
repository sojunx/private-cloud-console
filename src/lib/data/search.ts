import { listDomains } from "./domains"
import { listInstances } from "./instances"
import type { DomainWithInstance, Instance } from "./types"

export const SEARCH_PAGES = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Instances", href: "/instances" },
  { label: "Launch instance", href: "/instances/new" },
  { label: "Key pairs", href: "/key-pairs" },
  { label: "Domains", href: "/domains" },
  { label: "Users", href: "/users" },
  { label: "Account settings", href: "/account" },
]

export async function searchAll(q: string): Promise<{
  instances: Instance[]
  domains: DomainWithInstance[]
  pages: { label: string; href: string }[]
}> {
  const term = q.trim().toLowerCase()
  if (!term) return { instances: [], domains: [], pages: [] }
  const has = (s: string) => s.toLowerCase().includes(term)
  return {
    instances: (await listInstances()).filter(
      (i) => has(i.name) || has(i.privateIp),
    ),
    domains: (await listDomains()).filter((d) => has(d.hostname)),
    pages: SEARCH_PAGES.filter((p) => has(p.label)),
  }
}
