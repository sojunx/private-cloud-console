import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { PageHeader } from "@/components/page-header"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Skeleton } from "@/components/ui/skeleton"
import { listKeyPairs } from "@/lib/data"
import { LaunchForm } from "./launch-form"

export const metadata: Metadata = { title: "Launch instance" }

async function Form() {
  await connection()
  const keyPairs = (await listKeyPairs()).map(({ id, name }) => ({ id, name }))
  return <LaunchForm keyPairs={keyPairs} />
}

export default function LaunchInstancePage() {
  return (
    <>
      <Breadcrumb className="mb-2">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/instances" />}>
              Instances
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Launch an instance</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <PageHeader
        title="Launch an instance"
        description="Create a virtual machine in a few steps."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Form />
      </Suspense>
    </>
  )
}
