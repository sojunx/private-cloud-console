import { Suspense } from "react"
import { AppSidebar } from "@/components/shell/app-sidebar"
import { StatusBar } from "@/components/shell/status-bar"
import { TopBar } from "@/components/shell/top-bar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { getSession } from "@/lib/session"

async function SessionSidebar() {
  const session = await getSession()
  return <AppSidebar isAdmin={session?.role === "admin"} />
}

export default function ConsoleLayout({ children }: LayoutProps<"/">) {
  return (
    <SidebarProvider className="flex-col">
      <TopBar />
      <div className="flex flex-1">
        <Suspense fallback={<AppSidebar isAdmin={false} />}>
          <SessionSidebar />
        </Suspense>
        <SidebarInset className="min-w-0 bg-page p-6 pb-14">
          {children}
        </SidebarInset>
      </div>
      <footer className="fixed inset-x-0 bottom-0 z-20 flex h-8 items-center justify-between border-t bg-background px-4 text-xs text-muted-foreground">
        <Suspense>
          <StatusBar />
        </Suspense>
      </footer>
      <Toaster position="bottom-right" offset={48} />
    </SidebarProvider>
  )
}
