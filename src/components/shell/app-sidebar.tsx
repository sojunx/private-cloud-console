"use client"

import {
  Globe,
  KeyRound,
  LayoutDashboard,
  type LucideIcon,
  Server,
  Users,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  adminOnly?: boolean
}

const GROUPS: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Compute",
    items: [
      { label: "Instances", href: "/instances", icon: Server },
      { label: "Key pairs", href: "/key-pairs", icon: KeyRound },
    ],
  },
  {
    title: "Networking",
    items: [{ label: "Domains", href: "/domains", icon: Globe }],
  },
  {
    title: "IAM",
    items: [{ label: "Users", href: "/users", icon: Users, adminOnly: true }],
  },
]

export function AppSidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname()
  const groups = GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => isAdmin || !i.adminOnly),
  })).filter((g) => g.items.length > 0)

  return (
    <Sidebar className="top-12 h-[calc(100svh-5rem)]!">
      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.title ?? "home"}>
            {g.title && <SidebarGroupLabel>{g.title}</SidebarGroupLabel>}
            <SidebarMenu>
              {g.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={pathname.startsWith(item.href)}
                    className="text-muted-foreground data-active:font-semibold"
                    render={<Link href={item.href} />}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
