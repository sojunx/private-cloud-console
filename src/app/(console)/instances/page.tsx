import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { listInstances } from "@/lib/data"
import { timeAgo } from "@/lib/format"
import { InstanceTable } from "./instance-table"

export const metadata: Metadata = { title: "Instances" }

async function Instances() {
  await connection()
  const now = new Date()
  const rows = (await listInstances()).map((i) => ({
    ...i,
    created: timeAgo(i.createdAt, now),
  }))
  return <InstanceTable rows={rows} />
}

export default function InstancesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <Instances />
    </Suspense>
  )
}
