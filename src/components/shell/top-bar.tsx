import { CircleHelp } from "lucide-react"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  listDomains,
  listInstances,
  listNotifications,
  SEARCH_PAGES,
} from "@/lib/data"
import { initials, timeAgo } from "@/lib/format"
import { getSession } from "@/lib/session"
import { AccountMenu } from "./account-menu"
import { markAllNotificationsReadAction } from "./actions"
import { LogoMark } from "./logo-mark"
import { NotificationsMenu } from "./notifications-menu"
import { SearchCommand } from "./search-command"

async function Search() {
  await connection()
  const [session, instances, domains] = await Promise.all([
    getSession(),
    listInstances(),
    listDomains(),
  ])
  return (
    <SearchCommand
      instances={instances.map(({ id, name, state, privateIp }) => ({
        id,
        name,
        state,
        privateIp,
      }))}
      domains={domains.map(({ id, hostname, instanceName }) => ({
        id,
        hostname,
        instanceName,
      }))}
      pages={SEARCH_PAGES.filter(
        (p) => p.href !== "/users" || session?.role === "admin",
      )}
    />
  )
}

async function Notifications() {
  await connection()
  const now = new Date()
  const items = (await listNotifications()).map((n) => ({
    id: n.id,
    kind: n.kind,
    text: n.text,
    read: n.read,
    when: timeAgo(n.at, now),
  }))
  return (
    <NotificationsMenu
      items={items}
      markAllRead={markAllNotificationsReadAction}
    />
  )
}

async function Account() {
  const session = await getSession()
  if (!session) return null
  return (
    <AccountMenu
      name={session.name}
      email={session.email}
      initials={initials(session.name)}
    />
  )
}

export function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-4 border-b bg-background px-4 shadow-xs">
      <Link
        href="/dashboard"
        className="flex w-52 items-center gap-2 font-semibold"
      >
        <LogoMark />
        PrivateCloud
      </Link>
      <Suspense fallback={<Skeleton className="h-8 w-full max-w-md" />}>
        <Search />
      </Suspense>
      <div className="flex items-center gap-1">
        <Suspense fallback={<Skeleton className="size-8" />}>
          <Notifications />
        </Suspense>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground"
          aria-label="Help"
          title="Help"
        >
          <CircleHelp />
        </Button>
        <Suspense fallback={<Skeleton className="h-8 w-24" />}>
          <Account />
        </Suspense>
      </div>
    </header>
  )
}
