import { addError, text, validate } from "./result"
import { launchInstanceSchema } from "./schemas"
import { copy, getStore, logActivity, newId } from "./store"
import {
  type Instance,
  type InstanceAction,
  type Result,
  SIZES,
  ZONE,
} from "./types"

/** How long a fake launch takes before the instance is running. */
export const LAUNCH_MS = 20_000

/** Moves pending instances to running once their fake launch is done. */
function settle() {
  const now = Date.now()
  for (const i of getStore().instances) {
    if (i.state === "pending" && now - i.createdAt.getTime() >= LAUNCH_MS) {
      i.state = "running"
      logActivity(i.id, `${i.name} is running`)
    }
  }
}

export async function listInstances(): Promise<Instance[]> {
  settle()
  return copy(
    [...getStore().instances].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    ),
  )
}

export async function getInstance(id: string): Promise<Instance | null> {
  settle()
  const found = getStore().instances.find((i) => i.id === id)
  return found ? copy(found) : null
}

function nextIp(instances: Instance[]) {
  const used = new Set(instances.map((i) => i.privateIp))
  for (let host = 11; host < 255; host++) {
    const ip = `10.0.0.${host}`
    if (!used.has(ip)) return ip
  }
  throw new Error("no free IP")
}

export async function createInstance(
  input: unknown,
  ownerId: string,
): Promise<Result<Instance>> {
  const store = getStore()
  const r = validate(launchInstanceSchema, input, (raw, errors) => {
    if (store.instances.some((i) => i.name === text(raw.name)))
      addError(errors, "name", "An instance with this name exists.")
    if (raw.keyPairId && !store.keyPairs.some((k) => k.id === raw.keyPairId))
      addError(errors, "keyPairId", "This key pair doesn't exist.")
  })
  if (!r.ok) return r
  const instance: Instance = {
    id: newId("i"),
    ...r.value,
    ...SIZES[r.value.size],
    state: "pending",
    zone: ZONE,
    privateIp: nextIp(store.instances),
    ownerId,
    createdAt: new Date(),
  }
  store.instances.push(instance)
  logActivity(instance.id, `${instance.name} launching`)
  return { ok: true, value: copy(instance) }
}

const NEXT_STATE = {
  start: "running",
  stop: "stopped",
  reboot: "running",
} as const
const VERB = { start: "started", stop: "stopped", reboot: "rebooted" } as const

export async function applyInstanceAction(
  ids: string[],
  action: InstanceAction,
): Promise<void> {
  for (const instance of getStore().instances) {
    if (!ids.includes(instance.id)) continue
    instance.state = NEXT_STATE[action]
    logActivity(instance.id, `${instance.name} ${VERB[action]}`)
  }
}

/** Deletes instances and the domains that point at them. */
export async function deleteInstances(ids: string[]): Promise<void> {
  const store = getStore()
  for (const i of store.instances)
    if (ids.includes(i.id)) logActivity(null, `${i.name} deleted`)
  store.instances = store.instances.filter((i) => !ids.includes(i.id))
  store.domains = store.domains.filter((d) => !ids.includes(d.instanceId))
}

/** Fake hourly CPU and memory use (%), stable for a given instance. */
export async function getInstanceMetrics(
  id: string,
): Promise<{ cpu: number[]; memory: number[] }> {
  let seed = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const series = (base: number, spread: number) => {
    let v = base
    return Array.from({ length: 24 }, () => {
      v = Math.min(100, Math.max(0, v + (rand() - 0.5) * spread))
      return Math.round(v)
    })
  }
  return {
    cpu: series(20 + rand() * 30, 20),
    memory: series(40 + rand() * 30, 8),
  }
}
