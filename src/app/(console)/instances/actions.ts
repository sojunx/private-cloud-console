"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { applyInstanceAction, deleteInstances } from "@/lib/data"

const ids = z.array(z.string()).min(1)

export async function instanceAction(
  instanceIds: string[],
  action: "start" | "stop" | "reboot",
) {
  await applyInstanceAction(
    ids.parse(instanceIds),
    z.enum(["start", "stop", "reboot"]).parse(action),
  )
  revalidatePath("/", "layout")
}

export async function deleteInstancesAction(instanceIds: string[]) {
  await deleteInstances(ids.parse(instanceIds))
  revalidatePath("/", "layout")
}
