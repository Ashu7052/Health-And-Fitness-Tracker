import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardNav } from "@/components/dashboard-nav"
import { AnalyticsCharts } from "@/components/analytics-charts"
import { AnalyticsStats } from "@/components/analytics-stats"

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get data for the last 30 days
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0]

  const [{ data: workouts }, { data: meals }, { data: waterIntake }] = await Promise.all([
    supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", thirtyDaysAgoStr)
      .order("date", { ascending: true }),
    supabase
      .from("meals")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", thirtyDaysAgoStr)
      .order("date", { ascending: true }),
    supabase
      .from("water_intake")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", thirtyDaysAgoStr)
      .order("date", { ascending: true }),
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <DashboardNav />

      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Progress Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Visualize your fitness journey with detailed insights and trends
          </p>
        </div>

        <div className="space-y-8">
          <AnalyticsStats workouts={workouts || []} meals={meals || []} waterIntake={waterIntake || []} />
          <AnalyticsCharts workouts={workouts || []} meals={meals || []} waterIntake={waterIntake || []} />
        </div>
      </div>
    </div>
  )
}
