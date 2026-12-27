import { KeyRound, Lock, Server, User } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { type ReactNode, Suspense } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { initials } from "@/lib/format"
import { getSession } from "@/lib/session"
import { PasswordForm } from "./password-form"
import { ProfileForm } from "./profile-form"
import { SessionsList, type WebSession } from "./sessions-list"

export const metadata: Metadata = { title: "Account settings" }

const TABS = [
  { id: "profile", label: "Public profile", icon: User },
  { id: "password", label: "Password and authentication", icon: Lock },
  { id: "sessions", label: "Sessions", icon: Server },
] as const

type Tab = (typeof TABS)[number]["id"]

const SESSIONS: WebSession[] = [
  {
    id: "s1",
    device: "Chrome on macOS",
    ip: "192.168.1.20",
    when: "Active now",
    current: true,
  },
  {
    id: "s2",
    device: "Safari on iPhone",
    ip: "192.168.1.34",
    when: "2 days ago",
    current: false,
  },
]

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

const itemClass =
  "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/60"

async function Account({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>
}) {
  await connection()
  const session = await getSession()
  if (!session) redirect("/login")
  const { tab: raw } = await searchParams
  const tab: Tab = TABS.find((t) => t.id === raw)?.id ?? "profile"

  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar size="lg" className="size-12">
            <AvatarFallback className="font-semibold">
              {initials(session.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-semibold">{session.name}</h1>
            <p className="text-sm text-muted-foreground">
              Your personal account
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/dashboard" />}
        >
          Go to dashboard
        </Button>
      </div>
      <div className="grid grid-cols-[14rem_1fr] gap-8">
        <nav className="space-y-0.5" aria-label="Account settings">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/account?tab=${t.id}`}
              aria-current={t.id === tab ? "page" : undefined}
              className={`${itemClass} ${t.id === tab ? "bg-muted font-semibold" : ""}`}
            >
              <t.icon className="size-4 text-muted-foreground" /> {t.label}
            </Link>
          ))}
          <Link href="/key-pairs" className={itemClass}>
            <KeyRound className="size-4 text-muted-foreground" /> SSH keys
          </Link>
        </nav>
        <div>
          {tab === "profile" && (
            <>
              <SettingsHeading title="Public profile" />
              <ProfileForm name={session.name} email={session.email} />
            </>
          )}
          {tab === "password" && (
            <>
              <SettingsHeading title="Change password" />
              <PasswordForm />
              <div className="mt-10">
                <SettingsHeading
                  title="SSH keys"
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      nativeButton={false}
                      render={<Link href="/key-pairs" />}
                    >
                      Manage keys
                    </Button>
                  }
                />
                <p className="text-sm text-muted-foreground">
                  SSH keys are installed on the instances you launch.
                </p>
              </div>
            </>
          )}
          {tab === "sessions" && (
            <>
              <SettingsHeading title="Web sessions" />
              <p className="mb-4 text-sm text-muted-foreground">
                This is a list of devices that have signed in to your account.
                Revoke any sessions that you do not recognize.
              </p>
              <SessionsList initial={SESSIONS} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full max-w-5xl" />}>
      <Account searchParams={searchParams} />
    </Suspense>
  )
}
