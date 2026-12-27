"use server"

import { revalidatePath } from "next/cache"
import { markAllNotificationsRead } from "@/lib/data"

export async function markAllNotificationsReadAction() {
  await markAllNotificationsRead()
  revalidatePath("/", "layout")
}
