"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui/button"
import type { InstanceAction, InstanceState } from "@/lib/data/types"
import { deleteInstancesAction, instanceAction } from "../actions"

export function InstanceActions({
  id,
  name,
  state,
}: {
  id: string
  name: string
  state: InstanceState
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)
  const running = state === "running"

  function run(action: InstanceAction, message: string) {
    startTransition(async () => {
      await instanceAction([id], action)
      toast.success(message)
    })
  }

  return (
    <>
      <Button
        variant="outline"
        disabled={pending || state === "pending"}
        onClick={() =>
          running
            ? run("stop", `Stopping ${name}`)
            : run("start", `Starting ${name}`)
        }
      >
        {running ? "Stop" : "Start"}
      </Button>
      <Button
        variant="outline"
        disabled={pending || !running}
        onClick={() => run("reboot", `Rebooting ${name}`)}
      >
        Reboot
      </Button>
      <Button
        variant="destructive"
        disabled={pending}
        onClick={() => setConfirming(true)}
      >
        Delete
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${name}?`}
        description="The instance and its domains will be deleted. This can't be undone."
        confirmLabel="Delete"
        pending={pending}
        onConfirm={() =>
          startTransition(async () => {
            await deleteInstancesAction([id])
            toast.success(`Deleted ${name}`)
            router.push("/instances")
          })
        }
      />
    </>
  )
}
