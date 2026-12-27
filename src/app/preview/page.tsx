// Throwaway spike: preview of the chosen layout (option 1 shell + option 5 dashboard).
// Delete once the real shell exists.
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  CircleUser,
  Clock,
  Copy,
  CornerDownLeft,
  EllipsisVertical,
  Globe,
  GripVertical,
  Info,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Plus,
  Rocket,
  RotateCw,
  Search,
  Server,
  Upload,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

const instances = [
  {
    name: "web-1",
    running: true,
    size: "medium",
    spec: "2 vCPU / 4 GB",
    ip: "10.0.0.11",
    zone: "pve-home",
    created: "2 days ago",
  },
  {
    name: "db-1",
    running: false,
    size: "large",
    spec: "4 vCPU / 8 GB",
    ip: "10.0.0.12",
    zone: "pve-home",
    created: "5 days ago",
  },
  {
    name: "test-1",
    running: false,
    size: "small",
    spec: "1 vCPU / 2 GB",
    ip: "10.0.0.13",
    zone: "pve-home",
    created: "1 week ago",
  },
]

const activity = [
  { what: "web-1 started", who: "user", when: "2 min ago" },
  { what: "db-1 stopped", who: "user", when: "1 hour ago" },
  { what: "Key pair my-laptop added", who: "user", when: "3 hours ago" },
  { what: "Domain app.example.com added", who: "admin", when: "1 day ago" },
]

const groups = [
  {
    title: "Compute",
    items: [
      { label: "Instances", icon: Server },
      { label: "Key pairs", icon: KeyRound },
    ],
  },
  { title: "Networking", items: [{ label: "Domains", icon: Globe }] },
  { title: "IAM", items: [{ label: "Users", icon: Users }] },
]

type Page =
  "Dashboard" | "Instances" | "Key pairs" | "Domains" | "Users" | "Account"

function Card({
  title,
  action,
  children,
  className = "",
}: {
  title?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`rounded-xl border bg-background p-4 ${className}`}>
      {title && (
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-medium">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

function State({ running }: { running: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`size-2 rounded-full ${running ? "bg-success" : "bg-muted-foreground/40"}`}
      />
      {running ? "Running" : "Stopped"}
    </span>
  )
}

function Checkbox({ checked = false }: { checked?: boolean }) {
  return (
    <span
      className={`grid size-4 place-items-center rounded border ${checked ? "border-primary bg-primary text-[10px] text-primary-foreground" : "bg-background"}`}
    >
      {checked ? "✓" : ""}
    </span>
  )
}

function NavLink({
  label,
  icon: Icon,
  active,
}: {
  label: string
  icon: typeof Server
  active: boolean
}) {
  return (
    <span
      className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${active ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}
    >
      <Icon className="size-4" /> {label}
    </span>
  )
}

// Logo mark: a small server rack, three units with status lights.
function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="4" className="fill-primary" />
      {[5, 10.5, 16].map((y) => (
        <g key={y}>
          <rect x="5" y={y} width="14" height="3.5" rx="0.75" fill="white" />
          <circle
            cx="16.75"
            cy={y + 1.75}
            r="0.9"
            className={y === 5 ? "fill-success" : "fill-primary"}
          />
        </g>
      ))}
    </svg>
  )
}

function Shell({
  page,
  children,
  overlay,
}: {
  page: Page
  children: ReactNode
  overlay?: ReactNode
}) {
  return (
    <div className="relative flex w-full flex-col">
      <header className="z-10 flex h-12 shrink-0 items-center justify-between gap-4 border-b bg-background px-4 shadow-xs">
        <span className="flex w-52 items-center gap-2 font-semibold">
          <LogoMark />
          PrivateCloud
        </span>
        <span className="flex h-8 w-full max-w-md items-center justify-between rounded-lg border bg-muted/40 px-2.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Search className="size-3.5" /> Search instances, keys, domains
          </span>
          <kbd className="rounded border bg-background px-1.5 text-xs">
            Ctrl K
          </kbd>
        </span>
        <div className="flex items-center gap-1 text-muted-foreground">
          <span className="relative grid size-8 place-items-center rounded-md">
            <Bell className="size-4" />
            <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive" />
          </span>
          <span className="grid size-8 place-items-center rounded-md">
            <CircleHelp className="size-4" />
          </span>
          <span className="ml-2 flex items-center gap-1.5 text-sm">
            <CircleUser className="size-5" /> user
            <ChevronDown className="size-3" />
          </span>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="w-56 shrink-0 space-y-5 border-r p-3">
          <NavLink
            label="Dashboard"
            icon={LayoutDashboard}
            active={page === "Dashboard"}
          />
          {groups.map((g) => (
            <div key={g.title} className="space-y-1">
              <p className="px-2 text-xs font-semibold text-muted-foreground">
                {g.title}
              </p>
              {g.items.map((it) => (
                <NavLink key={it.label} {...it} active={page === it.label} />
              ))}
            </div>
          ))}
        </aside>
        <main className="min-w-0 flex-1 overflow-auto bg-page p-6">
          {children}
        </main>
      </div>
      <StatusBar />
      {overlay}
    </div>
  )
}

function StatusBar() {
  return (
    <footer className="flex h-8 shrink-0 items-center justify-between border-t bg-background px-4 text-xs text-muted-foreground">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-success" />
          pve-home healthy
        </span>
        <span>1 / 3 instances running</span>
        <span className="flex items-center gap-1.5 text-foreground">
          <RotateCw className="size-3 animate-spin" />
          Launching test-2…
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span>Synced 10s ago</span>
        <span className="flex items-center gap-1">
          <Bell className="size-3" /> 2
        </span>
      </div>
    </footer>
  )
}

function PageHeader({
  title,
  description,
  action,
}: {
  title: ReactNode
  description: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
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
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {used} / {total} {unit}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div
          className="h-2 rounded-full bg-primary"
          style={{ width: `${(used / total) * 100}%` }}
        />
      </div>
    </div>
  )
}

function Widget({
  title,
  info,
  children,
}: {
  title: string
  info?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex flex-col rounded-lg border bg-background">
      <div className="flex items-center justify-between border-b px-4 py-2.5">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <GripVertical className="size-3.5 text-muted-foreground/60" />
          {title}
          {info}
        </h3>
        <EllipsisVertical className="size-4 text-muted-foreground" />
      </div>
      <div className="flex-1 p-4">{children}</div>
    </div>
  )
}

function Dashboard() {
  const recent = [
    { label: "Instances", icon: Server },
    { label: "Domains", icon: Globe },
    { label: "Key pairs", icon: KeyRound },
    { label: "Users", icon: Users },
  ]
  const resources = [
    ["Instances (running)", 1],
    ["Instances (all)", 3],
    ["Key pairs", 3],
    ["Domains", 1],
    ["Users", 4],
    ["Zones", 1],
  ] as const
  const health = [
    ["Open issues", 0],
    ["Scheduled changes", 1],
    ["Notifications", 2],
  ] as const
  const start = [
    { label: "Launch a virtual machine", icon: Rocket },
    { label: "Add an SSH key pair", icon: KeyRound },
    { label: "Put an app on a domain", icon: Globe },
    { label: "Invite a friend", icon: UserPlus },
  ]
  return (
    <>
      <PageHeader
        title="Console Home"
        description="Your private cloud at a glance."
        action={
          <div className="flex gap-2">
            <Button variant="outline">Reset layout</Button>
            <Button variant="outline">
              <Plus /> Add widgets
            </Button>
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Widget title="Recently visited">
          <ul className="space-y-2.5 text-sm">
            {recent.map((r) => (
              <li key={r.label} className="flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded bg-muted text-muted-foreground">
                  <r.icon className="size-3.5" />
                </span>
                <span>{r.label}</span>
              </li>
            ))}
          </ul>
        </Widget>
        <Widget title="Resources" info={<Tag>pve-home</Tag>}>
          <div className="space-y-2.5 text-sm">
            {resources.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between">
                <span>{k}</span>
                <span className="font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </Widget>
        <Widget title="Health">
          <div className="space-y-3 text-sm">
            {health.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between">
                <span className="text-muted-foreground">{k}</span>
                <span className="text-lg font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </Widget>
        <Widget title="Launch instance">
          <p className="mb-4 text-sm text-muted-foreground">
            Create a virtual machine with your SSH key ready to use.
          </p>
          <Button>
            <Plus /> Launch instance
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">
            Instances launch in zone pve-home.
          </p>
        </Widget>
        <Widget title="Capacity" info={<Tag>pve-home</Tag>}>
          <div className="space-y-3">
            <Meter label="CPU" used={3} total={8} unit="vCPU" />
            <Meter label="Memory" used={6} total={32} unit="GB" />
            <Meter label="Disk" used={120} total={500} unit="GB" />
          </div>
        </Widget>
        <Widget title="Recent activity">
          <ul className="space-y-2.5 text-sm">
            {activity.slice(0, 3).map((a) => (
              <li key={a.what} className="flex justify-between gap-2">
                <span className="truncate">{a.what}</span>
                <span className="shrink-0 text-muted-foreground">{a.when}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-primary">View all activity</p>
        </Widget>
        <div className="md:col-span-2 xl:col-span-3">
          <Widget title="Get started">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {start.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-3 rounded-md border p-3 text-sm"
                >
                  <s.icon className="size-4 text-muted-foreground" />
                  {s.label}
                </div>
              ))}
            </div>
          </Widget>
        </div>
      </div>
    </>
  )
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 whitespace-nowrap rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
      {children}
    </span>
  )
}

function InstanceList() {
  return (
    <>
      <PageHeader
        title={
          <>
            Instances <span className="text-muted-foreground">(3)</span>
          </>
        }
        description="Virtual machines running on your Proxmox zones."
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="icon" aria-label="Refresh">
              <RotateCw />
            </Button>
            <Button variant="outline">
              Actions <ChevronDown />
            </Button>
            <Button>
              <Plus /> Launch instance
            </Button>
          </div>
        }
      />
      <div className="overflow-hidden rounded-xl border bg-background">
        <div className="flex items-center justify-between border-b p-3">
          <span className="flex h-8 w-72 items-center gap-2 rounded-lg border px-2.5 text-sm text-muted-foreground">
            <Search className="size-3.5" /> Filter instances
          </span>
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <ChevronLeft className="size-4" />
            <span className="rounded-md border px-2 py-0.5 text-foreground">
              1
            </span>
            <ChevronRight className="size-4" />
          </span>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-foreground">
            <tr>
              <th className="w-10 px-4 py-2.5">
                <Checkbox />
              </th>
              {["Name", "State", "Size", "Private IP", "Zone", "Created"].map(
                (h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {instances.map((i, idx) => (
              <tr
                key={i.name}
                className={`border-t ${idx === 0 ? "bg-accent" : "hover:bg-muted/40"}`}
              >
                <td className="px-4 py-2.5">
                  <Checkbox checked={idx === 0} />
                </td>
                <td className="px-4 py-2.5 font-medium">{i.name}</td>
                <td className="px-4 py-2.5">
                  <State running={i.running} />
                </td>
                <td className="px-4 py-2.5">
                  {i.size}{" "}
                  <span className="text-muted-foreground">({i.spec})</span>
                </td>
                <td className="px-4 py-2.5 font-mono">{i.ip}</td>
                <td className="px-4 py-2.5">{i.zone}</td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {i.created}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function DetailHeader({ tab }: { tab: "Details" | "Monitoring" }) {
  const i = instances[0]
  return (
    <>
      <p className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
        Instances <ChevronRight className="size-3" />
        <span className="text-foreground">{i.name}</span>
      </p>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {i.name}
            <span className="text-sm font-normal">
              <State running={i.running} />
            </span>
          </span>
        }
        description={`${i.size} (${i.spec}) · ${i.zone}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline">Stop</Button>
            <Button variant="outline">Reboot</Button>
            <Button variant="destructive">Delete</Button>
          </div>
        }
      />
      <div className="mb-4 flex gap-1 border-b">
        {["Details", "Monitoring", "Activity"].map((t) => (
          <span
            key={t}
            className={`-mb-px border-b-2 px-3 py-2 text-sm ${t === tab ? "border-primary font-medium" : "border-transparent text-muted-foreground"}`}
          >
            {t}
          </span>
        ))}
      </div>
    </>
  )
}

function InstanceDetails() {
  const i = instances[0]
  const rows = [
    ["Instance ID", "i-0a1b2c3d"],
    ["Size", `${i.size} (${i.spec})`],
    ["Disk", "40 GB"],
    ["Private IP", i.ip],
    ["Zone", i.zone],
    ["OS image", "Ubuntu 24.04"],
    ["Key pair", "my-laptop"],
    ["Created", i.created],
  ]
  return (
    <>
      <DetailHeader tab="Details" />
      <div className="grid grid-cols-2 gap-4">
        <Card title="Details">
          <dl className="grid grid-cols-[7rem_1fr] gap-y-2.5 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted-foreground">{k}</dt>
                <dd
                  className={
                    k === "Private IP" || k === "Instance ID" ? "font-mono" : ""
                  }
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
        <div className="space-y-4">
          <Card title="Connect">
            <p className="mb-2 text-sm text-muted-foreground">
              SSH with the key pair you chose at launch:
            </p>
            <pre className="rounded-lg bg-muted px-3 py-2 font-mono text-sm">
              ssh ubuntu@{i.ip}
            </pre>
          </Card>
          <Card title="Domains" action={<Tag>1</Tag>}>
            <p className="text-sm">
              app.example.com{" "}
              <span className="text-muted-foreground">→ port 80 (Traefik)</span>
            </p>
          </Card>
        </div>
      </div>
    </>
  )
}

function Chart({ points }: { points: number[] }) {
  const w = 400
  const h = 120
  const step = w / (points.length - 1)
  const line = points
    .map((p, idx) => `${idx * step},${h - (p / 100) * h}`)
    .join(" ")
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-32 w-full text-primary"
      role="img"
      aria-label="Usage chart"
    >
      <polyline
        points={`0,${h} ${line} ${w},${h}`}
        className="fill-primary/10"
      />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}

function InstanceMonitoring() {
  return (
    <>
      <DetailHeader tab="Monitoring" />
      <div className="grid grid-cols-2 gap-4">
        <Card title="CPU usage" action={<Tag>Last 1 hour</Tag>}>
          <Chart points={[12, 18, 15, 30, 42, 38, 25, 20, 33, 28, 22, 19]} />
        </Card>
        <Card title="Memory usage" action={<Tag>Last 1 hour</Tag>}>
          <Chart points={[40, 42, 41, 45, 52, 55, 54, 50, 48, 49, 47, 46]} />
        </Card>
      </div>
    </>
  )
}

function DataTable({
  columns,
  rows,
  filter,
}: {
  columns: string[]
  rows: ReactNode[][]
  filter: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center justify-between border-b p-3">
        <span className="flex h-8 w-72 items-center gap-2 rounded-lg border px-2.5 text-sm text-muted-foreground">
          <Search className="size-3.5" /> {filter}
        </span>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <ChevronLeft className="size-4" />
          <span className="rounded-md border px-2 py-0.5 text-foreground">
            1
          </span>
          <ChevronRight className="size-4" />
        </span>
      </div>
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/50 text-foreground">
          <tr>
            <th className="w-10 px-4 py-2.5">
              <Checkbox />
            </th>
            {columns.map((c) => (
              <th key={c} className="px-4 py-2.5 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static preview rows
            <tr key={idx} className="border-t hover:bg-muted/40">
              <td className="px-4 py-2.5">
                <Checkbox />
              </td>
              {r.map((cell, cidx) => (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: static preview cells
                  key={cidx}
                  className={`px-4 py-2.5 ${cidx === 0 ? "font-medium" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Badge({
  tone = "muted",
  children,
}: {
  tone?: "green" | "amber" | "blue" | "muted"
  children: ReactNode
}) {
  const tones = {
    green: "bg-success-subtle text-success",
    amber: "bg-warning-subtle text-warning",
    blue: "bg-primary/10 text-primary",
    muted: "bg-muted text-muted-foreground",
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Input({ value, mono }: { value: string; mono?: boolean }) {
  return (
    <span
      className={`flex h-9 items-center rounded-lg border bg-background px-3 text-sm ${mono ? "font-mono" : ""}`}
    >
      {value}
    </span>
  )
}

function Choice({
  title,
  sub,
  selected,
}: {
  title: string
  sub: string
  selected?: boolean
}) {
  return (
    <div
      className={`rounded-lg border p-3 text-sm ${selected ? "border-primary bg-primary/5 ring-1 ring-primary" : ""}`}
    >
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground">{sub}</p>
    </div>
  )
}

function LaunchForm() {
  return (
    <>
      <p className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
        Instances <ChevronRight className="size-3" />
        <span className="text-foreground">Launch an instance</span>
      </p>
      <PageHeader
        title="Launch an instance"
        description="Create a virtual machine in a few steps."
      />
      <div className="grid grid-cols-[1fr_18rem] gap-4">
        <div className="space-y-4">
          <Card title="Name">
            <Input value="web-2" />
          </Card>
          <Card title="OS image">
            <div className="grid grid-cols-2 gap-3">
              <Choice
                title="Ubuntu 24.04 LTS"
                sub="Default user: ubuntu"
                selected
              />
              <Choice title="Debian 12" sub="Default user: debian" />
            </div>
          </Card>
          <Card title="Size">
            <div className="grid grid-cols-3 gap-3">
              <Choice title="small" sub="1 vCPU / 2 GB" />
              <Choice title="medium" sub="2 vCPU / 4 GB" selected />
              <Choice title="large" sub="4 vCPU / 8 GB" />
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <Card title="Key pair">
              <Field label="Key pair name">
                <span className="flex h-9 items-center justify-between rounded-lg border px-3 text-sm">
                  my-laptop <ChevronDown className="size-4" />
                </span>
              </Field>
              <p className="mt-2 text-sm text-primary">Import a new key pair</p>
            </Card>
            <Card title="Storage">
              <Field label="Disk size (GB)" hint="10 to 200 GB">
                <Input value="40" />
              </Field>
            </Card>
          </div>
        </div>
        <Card title="Summary" className="h-fit">
          <dl className="grid grid-cols-[5rem_1fr] gap-y-2 text-sm">
            <dt className="text-muted-foreground">Name</dt>
            <dd>web-2</dd>
            <dt className="text-muted-foreground">Image</dt>
            <dd>Ubuntu 24.04</dd>
            <dt className="text-muted-foreground">Size</dt>
            <dd>medium</dd>
            <dt className="text-muted-foreground">Disk</dt>
            <dd>40 GB</dd>
            <dt className="text-muted-foreground">Key</dt>
            <dd>my-laptop</dd>
            <dt className="text-muted-foreground">Zone</dt>
            <dd>pve-home</dd>
          </dl>
          <div className="mt-4 space-y-2 border-t pt-4">
            <Button className="w-full">Launch instance</Button>
            <Button variant="ghost" className="w-full">
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    </>
  )
}

function KeyPairs() {
  return (
    <div className="relative h-full">
      <PageHeader
        title={
          <>
            Key pairs <span className="text-muted-foreground">(3)</span>
          </>
        }
        description="SSH public keys installed on instances at launch."
        action={
          <div className="flex gap-2">
            <Button variant="outline">
              Actions <ChevronDown />
            </Button>
            <Button>
              <Upload /> Import key pair
            </Button>
          </div>
        }
      />
      <DataTable
        filter="Filter key pairs"
        columns={["Name", "Type", "Fingerprint", "Used by", "Created"]}
        rows={[
          [
            "my-laptop",
            "ed25519",
            <code key="f">SHA256:3f9a…c21</code>,
            "2 instances",
            "3 hours ago",
          ],
          [
            "work-pc",
            "ed25519",
            <code key="f">SHA256:a71b…9e0</code>,
            "1 instance",
            "2 days ago",
          ],
          [
            "old-rsa",
            "rsa 4096",
            <code key="f">SHA256:0c44…7d2</code>,
            "none",
            "1 month ago",
          ],
        ]}
      />
      <div className="absolute inset-0 -m-6 grid place-items-center bg-black/30">
        <div className="w-[28rem] rounded-xl border bg-background shadow-lg">
          <div className="flex items-center justify-between border-b px-5 py-3">
            <h3 className="font-semibold">Import key pair</h3>
            <X className="size-4 text-muted-foreground" />
          </div>
          <div className="space-y-4 p-5">
            <Field label="Name">
              <Input value="home-desktop" />
            </Field>
            <Field
              label="Public key"
              hint="Paste the contents of ~/.ssh/id_ed25519.pub"
            >
              <span className="block h-20 rounded-lg border bg-background p-3 font-mono text-xs break-all text-muted-foreground">
                ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK9… user@desktop
              </span>
            </Field>
          </div>
          <div className="flex justify-end gap-2 border-t px-5 py-3">
            <Button variant="ghost">Cancel</Button>
            <Button>Import</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Domains() {
  return (
    <>
      <PageHeader
        title={
          <>
            Domains <span className="text-muted-foreground">(2)</span>
          </>
        }
        description="Public hostnames that route to an app on one of your instances."
        action={
          <Button>
            <Plus /> Add domain
          </Button>
        }
      />
      <DataTable
        filter="Filter domains"
        columns={["Hostname", "Instance", "Status", "Created"]}
        rows={[
          [
            "app.example.com",
            "web-1",
            <Badge key="s" tone="green">
              Active
            </Badge>,
            "1 day ago",
          ],
          [
            "blog.example.com",
            "web-1",
            <Badge key="s" tone="amber">
              Pending
            </Badge>,
            "5 min ago",
          ],
        ]}
      />
      <div className="mt-4">
        <Card
          title="Route app.example.com to a container"
          action={
            <span className="flex items-center gap-1 text-sm text-primary">
              <Copy className="size-3.5" /> Copy
            </span>
          }
        >
          <p className="mb-2 text-sm text-muted-foreground">
            Add these labels to the service in your docker-compose.yml on web-1.
            Traefik on the instance picks them up.
          </p>
          <pre className="rounded-lg bg-muted px-3 py-2 font-mono text-xs leading-5">
            {`labels:
  - traefik.enable=true
  - traefik.http.routers.app.rule=Host(\`app.example.com\`)
  - traefik.http.services.app.loadbalancer.server.port=3000`}
          </pre>
        </Card>
      </div>
    </>
  )
}

function UsersPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Users <span className="text-muted-foreground">(4)</span>
          </>
        }
        description="People who can sign in to this console."
        action={
          <div className="flex gap-2">
            <Button variant="outline">
              Actions <ChevronDown />
            </Button>
            <Button>
              <UserPlus /> Invite user
            </Button>
          </div>
        }
      />
      <DataTable
        filter="Filter users"
        columns={["Name", "Email", "Role", "Status", "Last sign-in"]}
        rows={[
          [
            "Owner",
            "owner@example.com",
            <Badge key="r" tone="blue">
              Admin
            </Badge>,
            <Badge key="s" tone="green">
              Active
            </Badge>,
            "Just now",
          ],
          [
            "Minh",
            "minh@example.com",
            <Badge key="r">Member</Badge>,
            <Badge key="s" tone="green">
              Active
            </Badge>,
            "2 hours ago",
          ],
          [
            "Lan",
            "lan@example.com",
            <Badge key="r">Member</Badge>,
            <Badge key="s" tone="green">
              Active
            </Badge>,
            "3 days ago",
          ],
          [
            "Khoa",
            "khoa@example.com",
            <Badge key="r">Member</Badge>,
            <Badge key="s" tone="amber">
              Invited
            </Badge>,
            "Never",
          ],
        ]}
      />
    </>
  )
}

function Login() {
  return (
    <div className="grid w-full place-items-center bg-page">
      <div className="w-96 space-y-6">
        <div className="space-y-4 rounded-xl border bg-background p-6 shadow-sm">
          <div className="pb-2 text-center">
            <h2 className="text-xl font-semibold">Sign in to PrivateCloud</h2>
            <p className="text-sm text-muted-foreground">
              Use the account your admin created for you.
            </p>
          </div>
          <Field label="Email">
            <span className="flex h-9 items-center gap-2 rounded-lg border px-3 text-sm text-muted-foreground">
              <Mail className="size-4" /> you@example.com
            </span>
          </Field>
          <Field label="Password">
            <span className="flex h-9 items-center gap-2 rounded-lg border px-3 text-sm text-muted-foreground">
              <Lock className="size-4" /> ••••••••
            </span>
          </Field>
          <Button className="w-full">Sign in</Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          No account? Ask the admin for an invite.
        </p>
      </div>
    </div>
  )
}

function Popover({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  return (
    <div
      className={`absolute z-20 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg ${className}`}
    >
      {children}
    </div>
  )
}

function SearchPanel() {
  const groups = [
    {
      title: "Instances",
      items: [
        { icon: Server, label: "web-1", sub: "Running · 10.0.0.11" },
        { icon: Server, label: "web-2", sub: "Stopped · 10.0.0.14" },
      ],
    },
    {
      title: "Domains",
      items: [{ icon: Globe, label: "webshop.example.com", sub: "→ web-1" }],
    },
    {
      title: "Pages",
      items: [
        { icon: Plus, label: "Launch instance", sub: "Instances" },
        { icon: KeyRound, label: "Import key pair", sub: "Key pairs" },
      ],
    },
  ]
  return (
    <Popover className="top-1.5 left-1/2 w-[34rem] -translate-x-1/2">
      <div className="flex items-center gap-2 border-b px-3 py-2.5 text-sm">
        <Search className="size-4 text-muted-foreground" />
        <span>web</span>
        <span className="h-4 w-px animate-pulse bg-foreground" />
        <kbd className="ml-auto rounded border px-1.5 text-xs text-muted-foreground">
          Esc
        </kbd>
      </div>
      <div className="max-h-80 py-1">
        {groups.map((g) => (
          <div key={g.title} className="py-1">
            <p className="px-3 py-1 text-xs font-semibold text-muted-foreground">
              {g.title}
            </p>
            {g.items.map((it, idx) => (
              <div
                key={it.label}
                className={`flex items-center gap-3 px-3 py-2 text-sm ${g.title === "Instances" && idx === 0 ? "bg-muted" : ""}`}
              >
                <it.icon className="size-4 text-muted-foreground" />
                <span className="font-medium">{it.label}</span>
                <span className="text-muted-foreground">{it.sub}</span>
                {g.title === "Instances" && idx === 0 && (
                  <CornerDownLeft className="ml-auto size-3.5 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="flex gap-4 border-t bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
        <span>↑↓ to move</span>
        <span>Enter to open</span>
        <span>Esc to close</span>
      </div>
    </Popover>
  )
}

function NotificationsPanel() {
  const items = [
    {
      icon: CircleCheck,
      tone: "text-success",
      title: "web-1 is running",
      body: "Launch finished in 48 seconds.",
      when: "2 min ago",
      unread: true,
    },
    {
      icon: Info,
      tone: "text-primary",
      title: "Minh joined",
      body: "Minh accepted your invite.",
      when: "2 hours ago",
      unread: true,
    },
    {
      icon: Clock,
      tone: "text-warning",
      title: "Scheduled maintenance",
      body: "pve-home reboots Sunday 02:00.",
      when: "1 day ago",
      unread: false,
    },
  ]
  return (
    <Popover className="top-12 right-28 w-96">
      <div className="flex items-center justify-between border-b px-4 py-2.5">
        <span className="text-sm font-semibold">Notifications</span>
        <span className="flex items-center gap-1 text-xs text-primary">
          <CheckCheck className="size-3.5" /> Mark all as read
        </span>
      </div>
      <ul className="divide-y">
        {items.map((n) => (
          <li
            key={n.title}
            className={`flex gap-3 px-4 py-3 ${n.unread ? "bg-accent/40" : ""}`}
          >
            <n.icon className={`mt-0.5 size-4 shrink-0 ${n.tone}`} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">{n.title}</p>
              <p className="text-muted-foreground">{n.body}</p>
              <p className="mt-1 text-xs text-muted-foreground">{n.when}</p>
            </div>
            {n.unread && (
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
            )}
          </li>
        ))}
      </ul>
      <div className="border-t px-4 py-2.5 text-center text-sm text-primary">
        View all notifications
      </div>
    </Popover>
  )
}

function AccountMenu() {
  return (
    <Popover className="top-12 right-3 w-64">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <span className="grid size-9 place-items-center rounded-full bg-muted text-sm font-semibold">
          OW
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold">Owner</p>
          <p className="truncate text-muted-foreground">owner@example.com</p>
        </div>
      </div>
      <div className="border-t py-1 text-sm">
        {[
          { icon: User, label: "Account settings" },
          { icon: KeyRound, label: "My key pairs" },
          { icon: CircleHelp, label: "Help & docs" },
        ].map((it, idx) => (
          <span
            key={it.label}
            className={`flex items-center gap-2.5 px-4 py-2 ${idx === 0 ? "bg-muted" : ""}`}
          >
            <it.icon className="size-4 text-muted-foreground" /> {it.label}
          </span>
        ))}
      </div>
      <div className="border-t py-1 text-sm">
        <span className="flex items-center gap-2.5 px-4 py-2">
          <LogOut className="size-4 text-muted-foreground" /> Sign out
        </span>
      </div>
    </Popover>
  )
}

type AccountTab = "Profile" | "Security" | "Sessions"

function SettingsHeading({
  title,
  action,
}: {
  title: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-center justify-between border-b pb-2">
      <h2 className="text-xl font-normal">{title}</h2>
      {action}
    </div>
  )
}

function AccountSettings({ tab }: { tab: AccountTab }) {
  const nav = [
    { id: "Profile", label: "Public profile", icon: User },
    { id: "Security", label: "Password and authentication", icon: Lock },
    { id: "Sessions", label: "Sessions", icon: Server },
    { id: "Keys", label: "SSH keys", icon: KeyRound },
  ]
  const sessions = [
    {
      device: "Chrome on macOS",
      where: "192.168.1.20",
      when: "Active now",
      current: true,
    },
    {
      device: "Safari on iPhone",
      where: "113.161.x.x",
      when: "Last seen 2 days ago",
      current: false,
    },
  ]
  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-full bg-muted font-semibold">
            OW
          </span>
          <div>
            <p className="text-xl font-semibold">Owner</p>
            <p className="text-sm text-muted-foreground">
              Your personal account
            </p>
          </div>
        </div>
        <Button variant="outline">Go to dashboard</Button>
      </div>
      <div className="grid grid-cols-[14rem_1fr] gap-8">
        <nav className="space-y-0.5">
          {nav.map((n) => (
            <span
              key={n.id}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${n.id === tab ? "bg-muted font-semibold" : "text-foreground hover:bg-muted/60"}`}
            >
              <n.icon className="size-4 text-muted-foreground" /> {n.label}
            </span>
          ))}
        </nav>
        <div>
          {tab === "Profile" && (
            <>
              <SettingsHeading title="Public profile" />
              <div className="grid grid-cols-[1fr_9rem] gap-8">
                <div className="space-y-5">
                  <Field
                    label="Name"
                    hint="Shown to other people in this console."
                  >
                    <Input value="Owner" />
                  </Field>
                  <Field
                    label="Email"
                    hint="Only an admin can change your email."
                  >
                    <span className="flex h-9 items-center justify-between rounded-lg border bg-muted px-3 text-sm text-muted-foreground">
                      owner@example.com <Lock className="size-3.5" />
                    </span>
                  </Field>
                  <Button>Update profile</Button>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Profile picture</p>
                  <div className="relative">
                    <span className="grid size-32 place-items-center rounded-full border bg-muted text-2xl font-semibold text-muted-foreground">
                      OW
                    </span>
                    <span className="absolute bottom-3 left-1 rounded-md border bg-background px-2 py-1 text-xs font-medium shadow-xs">
                      Edit
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
          {tab === "Security" && (
            <>
              <SettingsHeading title="Change password" />
              <div className="max-w-md space-y-5">
                <Field label="Old password">
                  <Input value="••••••••••••" />
                </Field>
                <Field label="New password">
                  <Input value="" />
                </Field>
                <Field
                  label="Confirm new password"
                  hint="Make sure it's at least 12 characters."
                >
                  <Input value="" />
                </Field>
                <Button>Update password</Button>
              </div>
              <div className="mt-10">
                <SettingsHeading
                  title="SSH keys"
                  action={
                    <Button size="sm" variant="outline">
                      Manage keys
                    </Button>
                  }
                />
                <p className="text-sm text-muted-foreground">
                  You have 3 SSH keys. They are installed on instances you
                  launch.
                </p>
              </div>
            </>
          )}
          {tab === "Sessions" && (
            <>
              <SettingsHeading title="Web sessions" />
              <p className="mb-4 text-sm text-muted-foreground">
                This is a list of devices that have signed in to your account.
                Revoke any sessions that you do not recognize.
              </p>
              <ul className="divide-y rounded-lg border text-sm">
                {sessions.map((x) => (
                  <li key={x.device} className="flex items-center gap-4 p-4">
                    <span
                      className={`size-2 shrink-0 rounded-full ${x.current ? "bg-success" : "bg-muted-foreground/40"}`}
                    />
                    <div className="flex-1">
                      <p className="flex items-center gap-2 font-semibold">
                        {x.device}
                        {x.current && (
                          <Badge tone="green">Your current session</Badge>
                        )}
                      </p>
                      <p className="text-muted-foreground">
                        {x.where} · {x.when}
                      </p>
                    </div>
                    {!x.current && (
                      <Button size="sm" variant="outline">
                        Revoke
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex h-[640px] overflow-hidden rounded-xl border bg-background shadow-sm">
        {children}
      </div>
    </section>
  )
}

export default function PreviewPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Chosen layout</h1>
        <p className="text-muted-foreground">
          Option 1 shell with the option 5 dashboard. Fake data, buttons do
          nothing.
        </p>
      </div>
      <Frame title="A. Dashboard">
        <Shell page="Dashboard">
          <Dashboard />
        </Shell>
      </Frame>
      <Frame title="B. Instances">
        <Shell page="Instances">
          <InstanceList />
        </Shell>
      </Frame>
      <Frame title="C. Instance detail: Details tab">
        <Shell page="Instances">
          <InstanceDetails />
        </Shell>
      </Frame>
      <Frame title="D. Instance detail: Monitoring tab">
        <Shell page="Instances">
          <InstanceMonitoring />
        </Shell>
      </Frame>
      <Frame title="E. Launch an instance">
        <Shell page="Instances">
          <LaunchForm />
        </Shell>
      </Frame>
      <Frame title="F. Key pairs (with the Import dialog open)">
        <Shell page="Key pairs">
          <KeyPairs />
        </Shell>
      </Frame>
      <Frame title="G. Domains">
        <Shell page="Domains">
          <Domains />
        </Shell>
      </Frame>
      <Frame title="H. Users (admin only)">
        <Shell page="Users">
          <UsersPage />
        </Shell>
      </Frame>
      <Frame title="J. Search (Ctrl K) open">
        <Shell page="Dashboard" overlay={<SearchPanel />}>
          <Dashboard />
        </Shell>
      </Frame>
      <Frame title="K. Notifications open">
        <Shell page="Instances" overlay={<NotificationsPanel />}>
          <InstanceList />
        </Shell>
      </Frame>
      <Frame title="L. Account menu open">
        <Shell page="Instances" overlay={<AccountMenu />}>
          <InstanceList />
        </Shell>
      </Frame>
      <Frame title="M1. Account settings: Profile tab">
        <Shell page="Account">
          <AccountSettings tab="Profile" />
        </Shell>
      </Frame>
      <Frame title="M2. Account settings: Security tab">
        <Shell page="Account">
          <AccountSettings tab="Security" />
        </Shell>
      </Frame>
      <Frame title="M3. Account settings: Sessions tab">
        <Shell page="Account">
          <AccountSettings tab="Sessions" />
        </Shell>
      </Frame>
      <Frame title="I. Sign in">
        <Login />
      </Frame>
    </div>
  )
}
