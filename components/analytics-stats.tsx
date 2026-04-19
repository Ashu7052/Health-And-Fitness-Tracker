"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Activity, Utensils, Droplets, Flame } from "lucide-react"

interface Workout {
  id: string
  duration_minutes: number
  calories_burned?: number
  date: string
  type: string
}

interface Meal {
  id: string
  calories: number
  protein_g?: number
  carbs_g?: number
  fat_g?: number
  date: string
}

interface WaterEntry {
  id: string
  amount_ml: number
  date: string
}

interface AnalyticsStatsProps {
  workouts: Workout[]
  meals: Meal[]
  waterIntake: WaterEntry[]
}

export function AnalyticsStats({ workouts, meals, waterIntake }: AnalyticsStatsProps) {
  // Calculate workout stats
  const totalWorkouts = workouts.length
  const totalWorkoutMinutes = workouts.reduce((sum, workout) => sum + workout.duration_minutes, 0)
  const totalCaloriesBurned = workouts.reduce((sum, workout) => sum + (workout.calories_burned || 0), 0)
  const avgWorkoutDuration = totalWorkouts > 0 ? Math.round(totalWorkoutMinutes / totalWorkouts) : 0

  // Calculate nutrition stats
  const totalMeals = meals.length
  const totalCaloriesConsumed = meals.reduce((sum, meal) => sum + meal.calories, 0)
  const totalProtein = meals.reduce((sum, meal) => sum + (meal.protein_g || 0), 0)
  const avgDailyCalories = totalMeals > 0 ? Math.round(totalCaloriesConsumed / totalMeals) : 0

  // Calculate hydration stats
  const totalWaterIntake = waterIntake.reduce((sum, entry) => sum + entry.amount_ml, 0)
  const avgDailyWater = waterIntake.length > 0 ? Math.round(totalWaterIntake / 30) : 0 // 30 days

  // Calculate weekly trends (compare last 7 days vs previous 7 days)
  const last7Days = new Date()
  last7Days.setDate(last7Days.getDate() - 7)
  const last7DaysStr = last7Days.toISOString().split("T")[0]

  const previous7Days = new Date()
  previous7Days.setDate(previous7Days.getDate() - 14)
  const previous7DaysStr = previous7Days.toISOString().split("T")[0]

  const recentWorkouts = workouts.filter((w) => w.date >= last7DaysStr)
  const previousWorkouts = workouts.filter((w) => w.date >= previous7DaysStr && w.date < last7DaysStr)

  const recentWorkoutCount = recentWorkouts.length
  const previousWorkoutCount = previousWorkouts.length
  const workoutTrend = recentWorkoutCount - previousWorkoutCount

  const recentCalories = meals.filter((m) => m.date >= last7DaysStr).reduce((sum, meal) => sum + meal.calories, 0)
  const previousCalories = meals
    .filter((m) => m.date >= previous7DaysStr && m.date < last7DaysStr)
    .reduce((sum, meal) => sum + meal.calories, 0)
  const caloriesTrend = recentCalories - previousCalories

  const recentWater = waterIntake.filter((w) => w.date >= last7DaysStr).reduce((sum, entry) => sum + entry.amount_ml, 0)
  const previousWater = waterIntake
    .filter((w) => w.date >= previous7DaysStr && w.date < last7DaysStr)
    .reduce((sum, entry) => sum + entry.amount_ml, 0)
  const waterTrend = recentWater - previousWater

  const TrendIcon = ({ trend }: { trend: number }) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-600" />
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-600" />
    return <div className="w-4 h-4" />
  }

  const TrendBadge = ({ trend, unit = "" }: { trend: number; unit?: string }) => {
    if (trend === 0) return null
    const isPositive = trend > 0
    return (
      <Badge
        variant="outline"
        className={`text-xs ${
          isPositive
            ? "text-green-700 border-green-200 bg-green-50 dark:text-green-400 dark:border-green-800 dark:bg-green-900/20"
            : "text-red-700 border-red-200 bg-red-50 dark:text-red-400 dark:border-red-800 dark:bg-red-900/20"
        }`}
      >
        {isPositive ? "+" : ""}
        {Math.abs(trend)}
        {unit} vs last week
      </Badge>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Workout Stats */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm font-medium text-gray-600 dark:text-gray-400">
            <span className="flex items-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>Total Workouts</span>
            </span>
            <TrendIcon trend={workoutTrend} />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalWorkouts}</div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            {Math.round(totalWorkoutMinutes / 60)}h {totalWorkoutMinutes % 60}m total
          </div>
          <TrendBadge trend={workoutTrend} />
        </CardContent>
      </Card>

      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm font-medium text-gray-600 dark:text-gray-400">
            <span className="flex items-center space-x-2">
              <Flame className="w-4 h-4" />
              <span>Calories Burned</span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{totalCaloriesBurned}</div>
          <div className="text-xs text-gray-500 dark:text-gray-500">Avg {avgWorkoutDuration} min/workout</div>
        </CardContent>
      </Card>

      {/* Nutrition Stats */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm font-medium text-gray-600 dark:text-gray-400">
            <span className="flex items-center space-x-2">
              <Utensils className="w-4 h-4" />
              <span>Calories Consumed</span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{totalCaloriesConsumed}</div>
          <div className="text-xs text-gray-500 dark:text-gray-500">{totalProtein.toFixed(0)}g protein total</div>
          <TrendBadge trend={Math.round(caloriesTrend)} />
        </CardContent>
      </Card>

      {/* Hydration Stats */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm font-medium text-gray-600 dark:text-gray-400">
            <span className="flex items-center space-x-2">
              <Droplets className="w-4 h-4" />
              <span>Water Intake</span>
            </span>
            <TrendIcon trend={waterTrend} />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
            {(totalWaterIntake / 1000).toFixed(1)}L
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">Avg {avgDailyWater}ml/day</div>
          <TrendBadge trend={Math.round(waterTrend / 1000)} unit="L" />
        </CardContent>
      </Card>
    </div>
  )
}
