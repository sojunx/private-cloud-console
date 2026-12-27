"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { deleteKeyPairs, importKeyPair } from "@/lib/data"
import type { FieldErrors } from "@/lib/data/types"
import type { FormState } from "@/lib/form"

export async function importKeyPairAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const r = await importKeyPair(Object.fromEntries(formData))
  if (!r.ok) return { errors: r.errors }
  revalidatePath("/", "layout")
  return { errors: {} }
}

export async function deleteKeyPairsAction(
  keyPairIds: string[],
): Promise<{ errors: FieldErrors } | null> {
  const r = await deleteKeyPairs(z.array(z.string()).min(1).parse(keyPairIds))
  if (!r.ok) return { errors: r.errors }
  revalidatePath("/", "layout")
  return null
}
