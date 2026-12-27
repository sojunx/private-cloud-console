export type Role = "admin" | "member"
export type Size = "small" | "medium" | "large"
export type OsImage = "ubuntu-24.04" | "debian-12"
export type InstanceState = "pending" | "running" | "stopping" | "stopped"
export type InstanceAction = "start" | "stop" | "reboot"

export interface Instance {
  id: string
  name: string
  state: InstanceState
  size: Size
  vcpu: number
  memoryGb: number
  diskGb: number
  image: OsImage
  keyPairId: string
  zone: "pve-home"
  privateIp: string
  ownerId: string
  createdAt: Date
}

export interface KeyPair {
  id: string
  name: string
  type: "ed25519" | "rsa"
  publicKey: string
  fingerprint: string
  createdAt: Date
}

export interface KeyPairWithUsage extends KeyPair {
  usedBy: string[]
}

export interface Domain {
  id: string
  hostname: string
  instanceId: string
  status: "active" | "pending"
  createdAt: Date
}

export interface DomainWithInstance extends Domain {
  instanceName: string
}

export interface User {
  id: string
  name: string
  email: string
  role: Role
  status: "active" | "invited"
  lastSignInAt: Date | null
}

export interface ActivityEvent {
  id: string
  instanceId: string | null
  message: string
  at: Date
}

export interface Notification {
  id: string
  kind: "info" | "success" | "warning"
  text: string
  at: Date
  read: boolean
}

/** Field errors keyed by input name; "form" holds errors for the whole form. */
export type FieldErrors = Record<string, string[]>

export type Result<T> =
  { ok: true; value: T } | { ok: false; errors: FieldErrors }

export const ZONE = "pve-home"

export const SIZES: Record<Size, { vcpu: number; memoryGb: number }> = {
  small: { vcpu: 1, memoryGb: 2 },
  medium: { vcpu: 2, memoryGb: 4 },
  large: { vcpu: 4, memoryGb: 8 },
}

export const OS_IMAGES: Record<OsImage, string> = {
  "ubuntu-24.04": "Ubuntu 24.04",
  "debian-12": "Debian 12",
}

/** The owner's Cloudflare domains. Placeholders: replace with the real ones. */
export const ROOT_DOMAINS = ["example.com", "example.net"] as const
