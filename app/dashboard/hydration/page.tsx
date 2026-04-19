import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardNav } from "@/components/dashboard-nav"
import { WaterTracker } from "@/components/water-tracker"
import { WaterHistory } from "@/components/water-history"

export default async function HydrationPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get today's water intake
  const today = new Date().toISOString().split("T")[0]
  const { data: todayWater } = await supabase
    .from("water_intake")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today)
    .order("created_at", { ascending: false })

  // Get water intake history (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const { data: waterHistory } = await supabase
    .from("water_intake")
    .select("*")
    .eq("user_id", user.id)
    .gte("date", sevenDaysAgo.toISOString().split("T")[0])
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })

  const todayTotal = todayWater?.reduce((sum, entry) => sum + entry.amount_ml, 0) || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <DashboardNav />

      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Hydration Tracker</h1>
          <p className="text-gray-600 dark:text-gray-400">Monitor your daily water intake and stay hydrated</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <WaterTracker todayTotal={todayTotal} />
          <WaterHistory waterHistory={waterHistory || []} />
        </div>
      </div>
    </div>
  )
}
