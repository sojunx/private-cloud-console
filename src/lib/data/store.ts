import { createHash, randomUUID } from "node:crypto"
import { parsePublicKey } from "./schemas"
import type {
  ActivityEvent,
  Domain,
  Instance,
  KeyPair,
  Notification,
  User,
} from "./types"

export interface Store {
  instances: Instance[]
  keyPairs: KeyPair[]
  domains: Domain[]
  users: User[]
  activity: ActivityEvent[]
  notifications: Notification[]
}

export function newId(prefix: string) {
  return `${prefix}-${randomUUID().replaceAll("-", "").slice(0, 8)}`
}

export function fingerprint(publicKey: string) {
  const parsed = parsePublicKey(publicKey)
  if (!parsed) throw new Error("invalid public key")
  const hash = createHash("sha256").update(parsed.blob).digest("base64")
  return `SHA256:${hash.replace(/=+$/, "")}`
}

const day = (n: number) => new Date(Date.UTC(2026, 11, 27 - n, 9, 0))
const hour = (n: number) => new Date(Date.UTC(2026, 11, 27, 9 - n, 0))

function keyPair(
  id: string,
  name: string,
  publicKey: string,
  createdAt: Date,
): KeyPair {
  const type = parsePublicKey(publicKey)?.type ?? "ed25519"
  return {
    id,
    name,
    type,
    publicKey,
    fingerprint: fingerprint(publicKey),
    createdAt,
  }
}

function seed(): Store {
  return {
    keyPairs: [
      keyPair(
        "key-1a2b3c4d",
        "my-laptop",
        "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDxhQbPAalXxUKedNy0ZZYpYBbaLak79XNQLWJxGFtkQ",
        day(3),
      ),
      keyPair(
        "key-2b3c4d5e",
        "work-pc",
        "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMyLAy5HjLyMTJ28kIIXGWj1GzDAg1aDFXH2HwBQUtTN",
        day(10),
      ),
      keyPair(
        "key-3c4d5e6f",
        "old-rsa",
        "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAAAgQDlBXzjmLqUULixmKKxCiJk6dQ3x63s+xw2BOcBuqH6I2HtTI0Eun8bH6aPx7jIM3vHxduq56vla01cLq0MDvPLQ//o2gccg4z9z57Ltyd8C8MQ3BBxS0Mq3j5vO8u4zl+HyC7aoAxYJ+TBXp3IRGgo1EaOFCTUc8OJBhrHytNRsQ==",
        day(30),
      ),
    ],
    instances: [
      {
        id: "i-0a1b2c3d",
        name: "web-1",
        state: "running",
        size: "medium",
        vcpu: 2,
        memoryGb: 4,
        diskGb: 40,
        image: "ubuntu-24.04",
        keyPairId: "key-1a2b3c4d",
        zone: "pve-home",
        privateIp: "10.0.0.11",
        ownerId: "u-owner",
        createdAt: day(2),
      },
      {
        id: "i-1b2c3d4e",
        name: "db-1",
        state: "stopped",
        size: "large",
        vcpu: 4,
        memoryGb: 8,
        diskGb: 100,
        image: "debian-12",
        keyPairId: "key-2b3c4d5e",
        zone: "pve-home",
        privateIp: "10.0.0.12",
        ownerId: "u-owner",
        createdAt: day(5),
      },
      {
        id: "i-2c3d4e5f",
        name: "test-1",
        state: "stopped",
        size: "small",
        vcpu: 1,
        memoryGb: 2,
        diskGb: 20,
        image: "ubuntu-24.04",
        keyPairId: "key-1a2b3c4d",
        zone: "pve-home",
        privateIp: "10.0.0.13",
        ownerId: "u-minh",
        createdAt: day(7),
      },
    ],
    domains: [
      {
        id: "dom-1a2b3c4d",
        hostname: "app.example.com",
        instanceId: "i-0a1b2c3d",
        status: "active",
        createdAt: day(1),
      },
      {
        id: "dom-2b3c4d5e",
        hostname: "blog.example.com",
        instanceId: "i-0a1b2c3d",
        status: "pending",
        createdAt: hour(2),
      },
    ],
    users: [
      {
        id: "u-owner",
        name: "Owner",
        email: "owner@example.com",
        role: "admin",
        status: "active",
        lastSignInAt: hour(0),
      },
      {
        id: "u-minh",
        name: "Minh",
        email: "minh@example.com",
        role: "member",
        status: "active",
        lastSignInAt: hour(2),
      },
      {
        id: "u-lan",
        name: "Lan",
        email: "lan@example.com",
        role: "member",
        status: "active",
        lastSignInAt: day(3),
      },
      {
        id: "u-khoa",
        name: "Khoa",
        email: "khoa@example.com",
        role: "member",
        status: "invited",
        lastSignInAt: null,
      },
    ],
    activity: [
      {
        id: "ev-1",
        instanceId: "i-0a1b2c3d",
        message: "web-1 started",
        at: hour(0),
      },
      {
        id: "ev-2",
        instanceId: "i-1b2c3d4e",
        message: "db-1 stopped",
        at: hour(1),
      },
      {
        id: "ev-3",
        instanceId: null,
        message: "Key pair my-laptop added",
        at: hour(3),
      },
      {
        id: "ev-4",
        instanceId: "i-0a1b2c3d",
        message: "Domain app.example.com added",
        at: day(1),
      },
      {
        id: "ev-5",
        instanceId: "i-0a1b2c3d",
        message: "web-1 launched",
        at: day(2),
      },
      {
        id: "ev-6",
        instanceId: "i-1b2c3d4e",
        message: "db-1 launched",
        at: day(5),
      },
    ],
    notifications: [
      {
        id: "n-1",
        kind: "success",
        text: "web-1 is running",
        at: hour(0),
        read: false,
      },
      {
        id: "n-2",
        kind: "info",
        text: "Minh joined",
        at: hour(2),
        read: false,
      },
      {
        id: "n-3",
        kind: "warning",
        text: "Scheduled maintenance on pve-home",
        at: day(1),
        read: true,
      },
      {
        id: "n-4",
        kind: "info",
        text: "Domain blog.example.com is pending",
        at: day(1),
        read: true,
      },
    ],
  }
}

const holder = globalThis as unknown as { __pccStore?: Store }

/** The in-memory store; kept on globalThis so it survives hot reloads. */
export function getStore(): Store {
  holder.__pccStore ??= seed()
  return holder.__pccStore
}

/** Re-seeds the store. Tests call it before each case. */
export function resetStore() {
  holder.__pccStore = seed()
}

export function copy<T>(value: T): T {
  return structuredClone(value)
}

export function logActivity(instanceId: string | null, message: string) {
  getStore().activity.unshift({
    id: newId("ev"),
    instanceId,
    message,
    at: new Date(),
  })
}
