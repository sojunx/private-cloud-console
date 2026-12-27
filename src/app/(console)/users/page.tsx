import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { listUsers } from "@/lib/data"
import { timeAgo } from "@/lib/format"
import { getSession } from "@/lib/session"
import { UserTable } from "./user-table"

export const metadata: Metadata = { title: "Users" }

async function Users() {
  await connection()
  const session = await getSession()
  if (session?.role !== "admin") notFound()
  const now = new Date()
  const rows = (await listUsers()).map((u) => ({
    ...u,
    lastSignIn: u.lastSignInAt ? timeAgo(u.lastSignInAt, now) : "Never",
  }))
  return <UserTable rows={rows} />
}

export default function UsersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <Users />
    </Suspense>
  )
}
