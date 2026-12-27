import { History } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { type ReactNode, Suspense } from "react"
import { CopyButton } from "@/components/copy-button"
import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/page-header"
import { StateBadge } from "@/components/state-badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  getInstance,
  getInstanceMetrics,
  listActivity,
  listDomainsForInstance,
  listKeyPairs,
  OS_IMAGES,
} from "@/lib/data"
import { formatDate, timeAgo } from "@/lib/format"
import { InstanceActions } from "./instance-actions"
import { UsageChart } from "./usage-chart"

export const metadata: Metadata = { title: "Instance" }

const SSH_USER = { "ubuntu-24.04": "ubuntu", "debian-12": "debian" } as const

function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

async function InstanceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const instance = await getInstance(id)
  if (!instance) notFound()

  const now = new Date()
  const [domains, keyPairs, metrics, activity] = await Promise.all([
    listDomainsForInstance(id),
    listKeyPairs(),
    getInstanceMetrics(id),
    listActivity({ instanceId: id }),
  ])
  const keyName =
    keyPairs.find((k) => k.id === instance.keyPairId)?.name ?? "deleted"
  const ssh = `ssh -i ~/.ssh/${keyName} ${SSH_USER[instance.image]}@${instance.privateIp}`
  const spec = `${instance.size} (${instance.vcpu} vCPU / ${instance.memoryGb} GB)`
  const details: [string, ReactNode][] = [
    [
      "Instance ID",
      <span key="id" className="font-mono">
        {instance.id}
      </span>,
    ],
    ["Size", spec],
    ["Disk", `${instance.diskGb} GB`],
    [
      "Private IP",
      <span key="ip" className="font-mono">
        {instance.privateIp}
      </span>,
    ],
    ["Zone", instance.zone],
    ["OS image", OS_IMAGES[instance.image]],
    ["Key pair", keyName],
    [
      "Created",
      `${formatDate(instance.createdAt)} (${timeAgo(instance.createdAt, now)})`,
    ],
  ]

  return (
    <>
      <Breadcrumb className="mb-2">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/instances" />}>
              Instances
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{instance.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {instance.name}
            <span className="text-sm font-normal">
              <StateBadge state={instance.state} />
            </span>
          </span>
        }
        description={`${spec} · ${instance.zone}`}
        actions={
          <InstanceActions
            id={instance.id}
            name={instance.name}
            state={instance.state}
          />
        }
      />
      <Tabs defaultValue="details">
        <TabsList variant="line" className="mb-4">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <div className="grid gap-4 lg:grid-cols-2">
            <Section title="Details">
              <dl className="grid grid-cols-[7rem_1fr] gap-y-2.5 text-sm">
                {details.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </Section>
            <div className="space-y-4">
              <Section title="Connect" action={<CopyButton text={ssh} />}>
                <p className="mb-2 text-sm text-muted-foreground">
                  SSH with the key pair you chose at launch:
                </p>
                <pre className="overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-sm">
                  {ssh}
                </pre>
              </Section>
              <Section title={`Domains (${domains.length})`}>
                {domains.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No domains.{" "}
                    <Link
                      href="/domains"
                      className="text-primary hover:underline"
                    >
                      Add a domain
                    </Link>
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-sm">
                    {domains.map((d) => (
                      <li key={d.id}>
                        {d.hostname}{" "}
                        <span className="text-muted-foreground">
                          → port 80 (Traefik)
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="monitoring">
          <div className="grid gap-4 lg:grid-cols-2">
            <Section title="CPU usage">
              <UsageChart label="CPU usage" points={metrics.cpu} />
            </Section>
            <Section title="Memory usage">
              <UsageChart label="Memory usage" points={metrics.memory} />
            </Section>
          </div>
        </TabsContent>
        <TabsContent value="activity">
          <Card className="py-0">
            {activity.length === 0 ? (
              <EmptyState
                icon={History}
                title="No activity"
                description="Starts, stops and changes to this instance show up here."
              />
            ) : (
              <ul className="divide-y text-sm">
                {activity.map((e) => (
                  <li
                    key={e.id}
                    className="flex justify-between gap-4 px-4 py-3"
                  >
                    <span>{e.message}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {timeAgo(e.at, now)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </>
  )
}

export default function InstancePage({ params }: PageProps<"/instances/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <InstanceDetail params={params} />
    </Suspense>
  )
}
