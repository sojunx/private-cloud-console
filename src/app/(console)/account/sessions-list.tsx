"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export interface WebSession {
  id: string
  device: string
  ip: string
  when: string
  current: boolean
}

export function SessionsList({ initial }: { initial: WebSession[] }) {
  const [sessions, setSessions] = useState(initial)

  function revoke(s: WebSession) {
    setSessions((list) => list.filter((x) => x.id !== s.id))
    toast.success(`Revoked session on ${s.device}`)
  }

  return (
    <ul className="divide-y rounded-lg border text-sm">
      {sessions.map((s) => (
        <li key={s.id} className="flex items-center gap-4 p-4">
          <span
            className={`size-2 shrink-0 rounded-full ${s.current ? "bg-success" : "bg-muted-foreground/40"}`}
          />
          <div className="flex-1">
            <p className="flex items-center gap-2 font-semibold">
              {s.device}
              {s.current && <Badge variant="secondary">This session</Badge>}
            </p>
            <p className="text-muted-foreground">
              {s.ip} · {s.when}
            </p>
          </div>
          {!s.current && (
            <Button size="sm" variant="outline" onClick={() => revoke(s)}>
              Revoke
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
