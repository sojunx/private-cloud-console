import {
  Globe,
  KeyRound,
  Plus,
  Rocket,
  Server,
  UserPlus,
  Users,
} from "lucide-react"
import Link from "next/link"
import { connection } from "next/server"
import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel } from "@/components/ui/progress"
import {
  getCapacity,
  getResourceCounts,
  listActivity,
  listNotifications,
  ZONE,
} from "@/lib/data"
import { timeAgo } from "@/lib/format"
import { getSession } from "@/lib/session"
import { Widget } from "./widget"

const SERVICES = [
  { label: "Instances", href: "/instances", icon: Server },
  { label: "Key pairs", href: "/key-pairs", icon: KeyRound },
  { label: "Domains", href: "/domains", icon: Globe },
  { label: "Users", href: "/users", icon: Users, adminOnly: true },
]

function Row({
  label,
  value,
  href,
}: {
  label: string
  value: number
  href?: string
}) {
  return (
    <div className="flex items-baseline justify-between text-sm">
      {href ? (
        <Link href={href} className="hover:underline">
          {label}
        </Link>
      ) : (
        <span>{label}</span>
      )}
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  )
}

export async function RecentlyVisited() {
  const isAdmin = (await getSession())?.role === "admin"
  return (
    <Widget title="Recently visited">
      <ul className="space-y-2.5 text-sm">
        {SERVICES.filter((s) => isAdmin || !s.adminOnly).map((s) => (
          <li key={s.href}>
            <Link
              href={s.href}
              className="flex items-center gap-2.5 hover:underline"
            >
              <span className="grid size-6 place-items-center rounded bg-muted text-muted-foreground">
                <s.icon className="size-3.5" />
              </span>
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  )
}

export async function Resources() {
  await connection()
  const c = await getResourceCounts()
  return (
    <Widget title="Resources" zone={ZONE}>
      <div className="space-y-2.5">
        <Row label="Instances (running)" value={c.running} href="/instances" />
        <Row label="Instances (all)" value={c.instances} href="/instances" />
        <Row label="Key pairs" value={c.keyPairs} href="/key-pairs" />
        <Row label="Domains" value={c.domains} href="/domains" />
        <Row label="Users" value={c.users} href="/users" />
        <Row label="Zones" value={1} />
      </div>
    </Widget>
  )
}

export async function Health() {
  await connection()
  const notifications = await listNotifications()
  return (
    <Widget title="Health">
      <div className="space-y-3">
        <Row label="Open issues" value={0} />
        <Row
          label="Scheduled changes"
          value={notifications.filter((n) => n.kind === "warning").length}
        />
        <Row
          label="Unread notifications"
          value={notifications.filter((n) => !n.read).length}
        />
      </div>
    </Widget>
  )
}

export function LaunchInstance() {
  return (
    <Widget title="Launch instance">
      <p className="mb-4 text-sm text-muted-foreground">
        Create a virtual machine with your SSH key ready to use.
      </p>
      <Button nativeButton={false} render={<Link href="/instances/new" />}>
        <Plus /> Launch instance
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">
        Instances launch in zone {ZONE}.
      </p>
    </Widget>
  )
}

function Meter({
  label,
  used,
  total,
  unit,
}: {
  label: string
  used: number
  total: number
  unit: string
}) {
  return (
    <Progress value={used} max={total} className="gap-1.5">
      <ProgressLabel className="font-normal">{label}</ProgressLabel>
      <span className="ml-auto text-sm text-muted-foreground tabular-nums">
        {used} / {total} {unit}
      </span>
    </Progress>
  )
}

export async function Capacity() {
  await connection()
  const c = await getCapacity()
  return (
    <Widget title="Capacity" zone={ZONE}>
      <div className="space-y-4">
        <Meter label="CPU" used={c.cpu.used} total={c.cpu.total} unit="vCPU" />
        <Meter
          label="Memory"
          used={c.memoryGb.used}
          total={c.memoryGb.total}
          unit="GB"
        />
        <Meter
          label="Disk"
          used={c.diskGb.used}
          total={c.diskGb.total}
          unit="GB"
        />
      </div>
    </Widget>
  )
}

export async function RecentActivity() {
  await connection()
  const now = new Date()
  const events = await listActivity({ limit: 5 })
  return (
    <Widget title="Recent activity">
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">No activity yet.</p>
      ) : (
        <ul className="space-y-2.5 text-sm">
          {events.map((e) => (
            <li key={e.id} className="flex justify-between gap-2">
              <span className="truncate">{e.message}</span>
              <span className="shrink-0 text-muted-foreground">
                {timeAgo(e.at, now)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  )
}

const START = [
  { label: "Launch a virtual machine", href: "/instances/new", icon: Rocket },
  { label: "Add an SSH key pair", href: "/key-pairs", icon: KeyRound },
  { label: "Put an app on a domain", href: "/domains", icon: Globe },
  { label: "Invite a friend", href: "/users", icon: UserPlus },
]

export function GetStarted() {
  return (
    <Widget title="Get started" className="md:col-span-2 xl:col-span-3">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {START.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="flex items-center gap-3 rounded-md border p-3 text-sm hover:bg-muted"
          >
            <s.icon className="size-4 text-muted-foreground" />
            {s.label}
          </Link>
        ))}
      </div>
    </Widget>
  )
}
