import { Plus } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { WidgetSkeleton } from "./widget"
import {
  Capacity,
  GetStarted,
  Health,
  LaunchInstance,
  RecentActivity,
  RecentlyVisited,
  Resources,
} from "./widgets"

export const metadata: Metadata = { title: "Dashboard" }

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Console Home"
        description="Your private cloud at a glance."
        actions={
          <>
            {/* Widget layout editing is not in v1. */}
            <Button variant="outline">Reset layout</Button>
            <Button variant="outline">
              <Plus /> Add widgets
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Suspense fallback={<WidgetSkeleton title="Recently visited" />}>
          <RecentlyVisited />
        </Suspense>
        <Suspense fallback={<WidgetSkeleton title="Resources" />}>
          <Resources />
        </Suspense>
        <Suspense fallback={<WidgetSkeleton title="Health" />}>
          <Health />
        </Suspense>
        <LaunchInstance />
        <Suspense fallback={<WidgetSkeleton title="Capacity" />}>
          <Capacity />
        </Suspense>
        <Suspense fallback={<WidgetSkeleton title="Recent activity" />}>
          <RecentActivity />
        </Suspense>
        <GetStarted />
      </div>
    </>
  )
}
