import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { listDomains, listInstances, traefikLabels } from "@/lib/data"
import { timeAgo } from "@/lib/format"
import { DomainTable } from "./domain-table"

export const metadata: Metadata = { title: "Domains" }

async function Domains() {
  await connection()
  const now = new Date()
  const [domains, instances] = await Promise.all([
    listDomains(),
    listInstances(),
  ])
  const rows = domains.map((d) => ({
    id: d.id,
    hostname: d.hostname,
    instanceName: d.instanceName,
    status: d.status,
    created: timeAgo(d.createdAt, now),
    labels: traefikLabels(d),
  }))
  return (
    <DomainTable
      rows={rows}
      instances={instances.map((i) => ({ id: i.id, name: i.name }))}
    />
  )
}

export default function DomainsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <Domains />
    </Suspense>
  )
}
