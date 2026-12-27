"use client"

import { Globe, LayoutGrid, Search, Server } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

export interface SearchItems {
  instances: { id: string; name: string; state: string; privateIp: string }[]
  domains: { id: string; hostname: string; instanceName: string }[]
  pages: { label: string; href: string }[]
}

export function SearchCommand({ instances, domains, pages }: SearchItems) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function go(href: string) {
    setOpen(false)
    router.push(href)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-8 w-full max-w-md items-center justify-between rounded-md border bg-muted/40 px-2.5 text-sm text-muted-foreground hover:bg-muted"
      >
        <span className="flex items-center gap-2">
          <Search className="size-3.5" /> Search instances, keys, domains
        </span>
        <kbd className="rounded border bg-background px-1.5 text-xs">
          Ctrl K
        </kbd>
      </button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Search instances, domains and pages"
      >
        <CommandInput placeholder="Search instances, domains, pages…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Instances">
            {instances.map((i) => (
              <CommandItem
                key={i.id}
                value={`${i.name} ${i.privateIp}`}
                onSelect={() => go(`/instances/${i.id}`)}
              >
                <Server />
                <span className="font-medium">{i.name}</span>
                <span className="text-muted-foreground capitalize">
                  {i.state} · {i.privateIp}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Domains">
            {domains.map((d) => (
              <CommandItem
                key={d.id}
                value={d.hostname}
                onSelect={() => go("/domains")}
              >
                <Globe />
                <span className="font-medium">{d.hostname}</span>
                <span className="text-muted-foreground">
                  → {d.instanceName}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Pages">
            {pages.map((p) => (
              <CommandItem
                key={p.href}
                value={p.label}
                onSelect={() => go(p.href)}
              >
                <LayoutGrid />
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
