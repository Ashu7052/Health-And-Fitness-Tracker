import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardNav } from "@/components/dashboard-nav"
import { MealList } from "@/components/meal-list"
import { AddMealDialog } from "@/components/add-meal-dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function NutritionPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get today's meals
  const today = new Date().toISOString().split("T")[0]
  const { data: todayMeals } = await supabase
    .from("meals")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today)
    .order("created_at", { ascending: false })

  // Get all meals for history
  const { data: allMeals } = await supabase
    .from("meals")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })

  // Calculate today's totals
  const todayTotals = todayMeals?.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + (meal.protein_g || 0),
      carbs: acc.carbs + (meal.carbs_g || 0),
      fat: acc.fat + (meal.fat_g || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  ) || { calories: 0, protein: 0, carbs: 0, fat: 0 }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <DashboardNav />

      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Nutrition</h1>
            <p className="text-gray-600 dark:text-gray-400">Track your meals and monitor your nutrition intake</p>
          </div>
          <AddMealDialog />
        </div>

        {/* Today's Nutrition Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Calories Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{todayTotals.calories}</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">kcal consumed</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Protein</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">{todayTotals.protein.toFixed(1)}g</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">protein intake</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Carbs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{todayTotals.carbs.toFixed(1)}g</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">carbohydrates</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Fat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{todayTotals.fat.toFixed(1)}g</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">fat intake</p>
            </CardContent>
          </Card>
        </div>

        <MealList meals={allMeals || []} />
      </div>
    </div>
  )
}
