import { Bell, RotateCw } from "lucide-react"
import { connection } from "next/server"
import { listInstances, listNotifications, ZONE } from "@/lib/data"

export async function StatusBar() {
  await connection()
  const [instances, notifications] = await Promise.all([
    listInstances(),
    listNotifications(),
  ])
  const running = instances.filter((i) => i.state === "running").length
  const launching = instances.filter((i) => i.state === "pending")
  const unread = notifications.filter((n) => !n.read).length

  return (
    <>
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-success" />
          {ZONE} healthy
        </span>
        <span>
          {running} / {instances.length} instances running
        </span>
        {launching.map((i) => (
          <span
            key={i.id}
            className="flex items-center gap-1.5 text-foreground"
          >
            <RotateCw className="size-3 animate-spin" />
            Launching {i.name}…
          </span>
        ))}
      </div>
      <div className="flex items-center gap-4">
        <span>Synced just now</span>
        <span className="flex items-center gap-1" title="Unread notifications">
          <Bell className="size-3" /> {unread}
        </span>
      </div>
    </>
  )
}
