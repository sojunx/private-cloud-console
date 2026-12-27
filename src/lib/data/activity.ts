import { copy, getStore } from "./store"
import type { ActivityEvent, Notification } from "./types"

export async function listActivity(
  opts: { instanceId?: string; limit?: number } = {},
): Promise<ActivityEvent[]> {
  const events = getStore()
    .activity.filter(
      (e) => !opts.instanceId || e.instanceId === opts.instanceId,
    )
    .sort((a, b) => b.at.getTime() - a.at.getTime())
  return copy(events.slice(0, opts.limit))
}

export async function listNotifications(): Promise<Notification[]> {
  return copy(
    [...getStore().notifications].sort(
      (a, b) => b.at.getTime() - a.at.getTime(),
    ),
  )
}

export async function markAllNotificationsRead(): Promise<void> {
  for (const n of getStore().notifications) n.read = true
}
