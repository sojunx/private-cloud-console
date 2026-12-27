"use client"

import { Bell, CheckCheck, CircleCheck, Clock, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface NotificationView {
  id: string
  kind: "info" | "success" | "warning"
  text: string
  when: string
  read: boolean
}

const ICONS = {
  success: { icon: CircleCheck, tone: "text-success" },
  info: { icon: Info, tone: "text-primary" },
  warning: { icon: Clock, tone: "text-warning" },
}

export function NotificationsMenu({
  items,
  markAllRead,
}: {
  items: NotificationView[]
  markAllRead: () => Promise<void>
}) {
  const unread = items.filter((n) => !n.read).length
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative text-muted-foreground"
            aria-label={`Notifications, ${unread} unread`}
          />
        }
      >
        <Bell />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="text-sm font-semibold">Notifications</span>
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0"
            disabled={unread === 0}
            onClick={() => markAllRead()}
          >
            <CheckCheck /> Mark all as read
          </Button>
        </div>
        <DropdownMenuSeparator className="m-0" />
        {items.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            No notifications.
          </p>
        )}
        {items.map((n) => {
          const { icon: Icon, tone } = ICONS[n.kind]
          return (
            <DropdownMenuItem
              key={n.id}
              className={cn(
                "gap-3 rounded-none px-4 py-3",
                !n.read && "bg-accent/40",
              )}
            >
              <Icon className={cn("mt-0.5 self-start", tone)} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{n.text}</p>
                <p className="text-xs text-muted-foreground">{n.when}</p>
              </div>
              {!n.read && (
                <span className="size-2 shrink-0 rounded-full bg-primary" />
              )}
            </DropdownMenuItem>
          )
        })}
        <DropdownMenuSeparator className="m-0" />
        <DropdownMenuItem
          disabled
          className="justify-center py-2.5 text-primary"
        >
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
