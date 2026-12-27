import { z } from "zod"
import { OS_IMAGES, ROOT_DOMAINS, SIZES } from "./types"

const resourceName = z
  .string()
  .trim()
  .min(1, "Enter a name.")
  .max(63, "Use at most 63 characters.")
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens.")

export const launchInstanceSchema = z.object({
  name: resourceName,
  size: z.enum(Object.keys(SIZES) as [keyof typeof SIZES], "Pick a size."),
  diskGb: z.coerce
    .number("Enter a disk size.")
    .int("Use a whole number.")
    .min(10, "Use at least 10 GB.")
    .max(500, "Use at most 500 GB."),
  image: z.enum(
    Object.keys(OS_IMAGES) as [keyof typeof OS_IMAGES],
    "Pick an OS image.",
  ),
  keyPairId: z.string().min(1, "Pick a key pair."),
})

const PUBLIC_KEY = /^(ssh-ed25519|ssh-rsa) ([A-Za-z0-9+/]+={0,2})(?: .*)?$/

export function parsePublicKey(key: string) {
  const match = PUBLIC_KEY.exec(key.trim())
  if (!match) return null
  const blob = Buffer.from(match[2], "base64")
  // The key blob starts with its own type name; a mismatch means a broken paste.
  if (!blob.subarray(4, 4 + match[1].length).equals(Buffer.from(match[1])))
    return null
  return { type: match[1] === "ssh-rsa" ? "rsa" : "ed25519", blob } as const
}

export const importKeyPairSchema = z.object({
  name: resourceName,
  publicKey: z
    .string()
    .trim()
    .refine(
      (k) => parsePublicKey(k) !== null,
      "Paste an ssh-ed25519 or ssh-rsa public key.",
    ),
})

const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
const HOSTNAME = new RegExp(
  `^${LABEL}\\.(?:${ROOT_DOMAINS.map((d) => d.replaceAll(".", "\\.")).join("|")})$`,
)

export const createDomainSchema = z.object({
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      HOSTNAME,
      `Use one name under ${ROOT_DOMAINS.join(" or ")}, e.g. app.${ROOT_DOMAINS[0]}.`,
    ),
  instanceId: z.string().min(1, "Pick an instance."),
})

export const inviteUserSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter an email.")),
  role: z.enum(["admin", "member"], "Pick a role."),
})

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter an email.")),
  password: z.string().min(1, "Enter your password."),
})

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(80),
})

export const updatePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Enter your current password."),
    newPassword: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  })
