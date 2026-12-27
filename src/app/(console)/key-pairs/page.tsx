import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { listKeyPairs } from "@/lib/data"
import { timeAgo } from "@/lib/format"
import { KeyPairTable } from "./key-pair-table"

export const metadata: Metadata = { title: "Key pairs" }

async function KeyPairs() {
  await connection()
  const now = new Date()
  const rows = (await listKeyPairs()).map((k) => ({
    ...k,
    created: timeAgo(k.createdAt, now),
  }))
  return <KeyPairTable rows={rows} />
}

export default function KeyPairsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <KeyPairs />
    </Suspense>
  )
}
