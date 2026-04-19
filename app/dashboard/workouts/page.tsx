import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardNav } from "@/components/dashboard-nav"
import { WorkoutList } from "@/components/workout-list"
import { AddWorkoutDialog } from "@/components/add-workout-dialog"

export default async function WorkoutsPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get user's workouts
  const { data: workouts } = await supabase
    .from("workouts")
    .select(`
      *,
      exercises (*)
    `)
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <DashboardNav />

      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Workouts</h1>
            <p className="text-gray-600 dark:text-gray-400">Track and manage your exercise sessions</p>
          </div>
          <AddWorkoutDialog />
        </div>

        <WorkoutList workouts={workouts || []} />
      </div>
    </div>
  )
}
