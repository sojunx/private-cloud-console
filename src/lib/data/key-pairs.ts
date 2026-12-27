import { addError, fail, text, validate } from "./result"
import { importKeyPairSchema, parsePublicKey } from "./schemas"
import { copy, fingerprint, getStore, logActivity, newId } from "./store"
import type { KeyPair, KeyPairWithUsage, Result } from "./types"

export async function listKeyPairs(): Promise<KeyPairWithUsage[]> {
  const { keyPairs, instances } = getStore()
  return copy(
    keyPairs.map((k) => ({
      ...k,
      usedBy: instances.filter((i) => i.keyPairId === k.id).map((i) => i.name),
    })),
  )
}

export async function importKeyPair(input: unknown): Promise<Result<KeyPair>> {
  const store = getStore()
  const r = validate(importKeyPairSchema, input, (raw, errors) => {
    if (store.keyPairs.some((k) => k.name === text(raw.name)))
      addError(errors, "name", "A key pair with this name exists.")
  })
  if (!r.ok) return r
  const publicKey = r.value.publicKey
  const fp = fingerprint(publicKey)
  if (store.keyPairs.some((k) => k.fingerprint === fp))
    return fail({ publicKey: ["This key is already imported."] })
  const keyPair: KeyPair = {
    id: newId("key"),
    name: r.value.name,
    type: parsePublicKey(publicKey)?.type ?? "ed25519",
    publicKey,
    fingerprint: fp,
    createdAt: new Date(),
  }
  store.keyPairs.push(keyPair)
  logActivity(null, `Key pair ${keyPair.name} added`)
  return { ok: true, value: copy(keyPair) }
}

/** Refuses the whole delete if any key pair is still used by an instance. */
export async function deleteKeyPairs(ids: string[]): Promise<Result<void>> {
  const store = getStore()
  const inUse = (await listKeyPairs()).filter(
    (k) => ids.includes(k.id) && k.usedBy.length > 0,
  )
  if (inUse.length > 0)
    return fail({
      form: inUse.map((k) => `${k.name} is used by ${k.usedBy.join(", ")}.`),
    })
  store.keyPairs = store.keyPairs.filter((k) => !ids.includes(k.id))
  return { ok: true, value: undefined }
}
