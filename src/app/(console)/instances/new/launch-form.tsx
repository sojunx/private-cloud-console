"use client"

import Link from "next/link"
import { type ReactNode, useActionState, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  OS_IMAGES,
  type OsImage,
  SIZES,
  type Size,
  ZONE,
} from "@/lib/data/types"
import { errorsFor } from "@/lib/form"
import { launchInstanceAction } from "./actions"

const DEFAULT_USER: Record<OsImage, string> = {
  "ubuntu-24.04": "ubuntu",
  "debian-12": "debian",
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function Choice({
  value,
  title,
  description,
}: {
  value: string
  title: string
  description: string
}) {
  return (
    <FieldLabel htmlFor={`choice-${value}`}>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          <FieldDescription>{description}</FieldDescription>
        </FieldContent>
        <RadioGroupItem value={value} id={`choice-${value}`} />
      </Field>
    </FieldLabel>
  )
}

export function LaunchForm({
  keyPairs,
}: {
  keyPairs: { id: string; name: string }[]
}) {
  const [state, action, pending] = useActionState(launchInstanceAction, null)
  const [name, setName] = useState("")
  const [image, setImage] = useState<OsImage>("ubuntu-24.04")
  const [size, setSize] = useState<Size>("small")
  const [diskGb, setDiskGb] = useState("20")
  const [keyPairId, setKeyPairId] = useState(keyPairs[0]?.id ?? "")
  const keyName = keyPairs.find((k) => k.id === keyPairId)?.name ?? "—"

  return (
    <form action={action} className="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-4">
        <Section title="Name">
          <Field data-invalid={!!state?.errors.name}>
            <Input
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="web-2"
              aria-label="Name"
              aria-invalid={!!state?.errors.name}
              autoComplete="off"
            />
            <FieldDescription>
              Lowercase letters, numbers and hyphens.
            </FieldDescription>
            <FieldError errors={errorsFor(state, "name")} />
          </Field>
        </Section>
        <Section title="OS image">
          <RadioGroup
            name="image"
            value={image}
            onValueChange={(v) => setImage(v as OsImage)}
            className="grid grid-cols-2 gap-3"
          >
            {(Object.keys(OS_IMAGES) as OsImage[]).map((id) => (
              <Choice
                key={id}
                value={id}
                title={OS_IMAGES[id]}
                description={`Default user: ${DEFAULT_USER[id]}`}
              />
            ))}
          </RadioGroup>
          <FieldError errors={errorsFor(state, "image")} />
        </Section>
        <Section title="Size">
          <RadioGroup
            name="size"
            value={size}
            onValueChange={(v) => setSize(v as Size)}
            className="grid grid-cols-3 gap-3"
          >
            {(Object.keys(SIZES) as Size[]).map((id) => (
              <Choice
                key={id}
                value={id}
                title={id}
                description={`${SIZES[id].vcpu} vCPU / ${SIZES[id].memoryGb} GB`}
              />
            ))}
          </RadioGroup>
          <FieldError errors={errorsFor(state, "size")} />
        </Section>
        <div className="grid gap-4 md:grid-cols-2">
          <Section title="Key pair">
            <Field data-invalid={!!state?.errors.keyPairId}>
              <FieldLabel htmlFor="keyPairId">Key pair name</FieldLabel>
              {keyPairs.length === 0 ? (
                <FieldDescription>You have no key pairs yet.</FieldDescription>
              ) : (
                <Select
                  name="keyPairId"
                  value={keyPairId}
                  onValueChange={(v) => setKeyPairId(v ?? "")}
                  items={keyPairs.map((k) => ({ value: k.id, label: k.name }))}
                >
                  <SelectTrigger id="keyPairId" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {keyPairs.map((k) => (
                      <SelectItem key={k.id} value={k.id}>
                        {k.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <FieldError errors={errorsFor(state, "keyPairId")} />
            </Field>
            <Link
              href="/key-pairs"
              className="mt-2 inline-block text-sm text-primary hover:underline"
            >
              Import a new key pair
            </Link>
          </Section>
          <Section title="Storage">
            <Field data-invalid={!!state?.errors.diskGb}>
              <FieldLabel htmlFor="diskGb">Disk size (GB)</FieldLabel>
              <Input
                id="diskGb"
                name="diskGb"
                type="number"
                min={10}
                max={200}
                value={diskGb}
                onChange={(e) => setDiskGb(e.target.value)}
                aria-invalid={!!state?.errors.diskGb}
              />
              <FieldDescription>10 to 200 GB</FieldDescription>
              <FieldError errors={errorsFor(state, "diskGb")} />
            </Field>
          </Section>
        </div>
      </div>
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-[5rem_1fr] gap-y-2 text-sm">
            <dt className="text-muted-foreground">Name</dt>
            <dd className="truncate">{name || "—"}</dd>
            <dt className="text-muted-foreground">Image</dt>
            <dd>{OS_IMAGES[image]}</dd>
            <dt className="text-muted-foreground">Size</dt>
            <dd>{size}</dd>
            <dt className="text-muted-foreground">Disk</dt>
            <dd>{diskGb || "—"} GB</dd>
            <dt className="text-muted-foreground">Key</dt>
            <dd>{keyName}</dd>
            <dt className="text-muted-foreground">Zone</dt>
            <dd>{ZONE}</dd>
          </dl>
          <div className="mt-4 space-y-2 border-t pt-4">
            <Button
              type="submit"
              className="w-full"
              disabled={pending || keyPairs.length === 0}
            >
              {pending ? "Launching…" : "Launch instance"}
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              nativeButton={false}
              render={<Link href="/instances" />}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
