"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createDomain, deleteDomains } from "@/lib/data"
import type { FormState } from "@/lib/form"

export type AddDomainState = FormState | { done: string }

export async function addDomainAction(
  _prev: AddDomainState,
  formData: FormData,
): Promise<AddDomainState> {
  const label = String(formData.get("label") ?? "").trim()
  const root = String(formData.get("root") ?? "")
  const r = await createDomain({
    hostname: label ? `${label}.${root}` : "",
    instanceId: formData.get("instanceId"),
  })
  if (!r.ok) {
    const { hostname, ...rest } = r.errors
    return { errors: hostname ? { ...rest, label: hostname } : rest }
  }
  revalidatePath("/", "layout")
  return { done: r.value.hostname }
}

export async function deleteDomainsAction(domainIds: string[]) {
  await deleteDomains(z.array(z.string()).min(1).parse(domainIds))
  revalidatePath("/", "layout")
}
