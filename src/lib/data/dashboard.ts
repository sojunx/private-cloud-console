import { getStore } from "./store"

export async function getResourceCounts() {
  const { instances, keyPairs, domains, users } = getStore()
  return {
    instances: instances.length,
    running: instances.filter((i) => i.state === "running").length,
    keyPairs: keyPairs.length,
    domains: domains.length,
    users: users.length,
  }
}

/** Host capacity of pve-home. CPU and memory count running instances only. */
export async function getCapacity() {
  const { instances } = getStore()
  const running = instances.filter((i) => i.state === "running")
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  return {
    cpu: { used: sum(running.map((i) => i.vcpu)), total: 16 },
    memoryGb: { used: sum(running.map((i) => i.memoryGb)), total: 64 },
    diskGb: { used: sum(instances.map((i) => i.diskGb)), total: 2000 },
  }
}
