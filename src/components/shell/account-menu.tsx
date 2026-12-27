"use client"

import { ChevronDown, CircleHelp, KeyRound, LogOut, User } from "lucide-react"
import Link from "next/link"
import { signOutAction } from "@/app/login/actions"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function AccountMenu({
  name,
  email,
  initials,
}: {
  name: string
  email: string
  initials: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="ml-1 gap-1.5 px-1.5" />}
      >
        <Avatar className="size-6">
          <AvatarFallback className="text-[10px] font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm">{name}</span>
        <ChevronDown className="size-3 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="size-9">
            <AvatarFallback className="font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 text-sm">
            <p className="font-semibold">{name}</p>
            <p className="truncate text-muted-foreground">{email}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/account" />}>
          <User /> Account settings
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/key-pairs" />}>
          <KeyRound /> My key pairs
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <CircleHelp /> Help & docs
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <form action={signOutAction}>
          <DropdownMenuItem
            nativeButton
            render={<button type="submit" className="w-full" />}
          >
            <LogOut /> Sign out
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
