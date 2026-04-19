"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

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

interface AnalyticsChartsProps {
  workouts: Workout[]
  meals: Meal[]
  waterIntake: WaterEntry[]
}

export function AnalyticsCharts({ workouts, meals, waterIntake }: AnalyticsChartsProps) {
  // Prepare data for charts - group by date
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (13 - i))
    return date.toISOString().split("T")[0]
  })

  const chartData = last14Days.map((date) => {
    const dayWorkouts = workouts.filter((w) => w.date === date)
    const dayMeals = meals.filter((m) => m.date === date)
    const dayWater = waterIntake.filter((w) => w.date === date)

    const workoutMinutes = dayWorkouts.reduce((sum, w) => sum + w.duration_minutes, 0)
    const caloriesBurned = dayWorkouts.reduce((sum, w) => sum + (w.calories_burned || 0), 0)
    const caloriesConsumed = dayMeals.reduce((sum, m) => sum + m.calories, 0)
    const waterMl = dayWater.reduce((sum, w) => sum + w.amount_ml, 0)

    return {
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      workoutMinutes,
      caloriesBurned,
      caloriesConsumed,
      waterLiters: waterMl / 1000,
      workoutCount: dayWorkouts.length,
    }
  })

  // Workout type distribution
  const workoutTypeData = workouts.reduce(
    (acc, workout) => {
      acc[workout.type] = (acc[workout.type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const workoutTypeChartData = Object.entries(workoutTypeData).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count,
  }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Workout Minutes Trend */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">Workout Duration Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "none",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Line
                type="monotone"
                dataKey="workoutMinutes"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Calories Balance */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">Calories Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "none",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Line
                type="monotone"
                dataKey="caloriesConsumed"
                stroke="#f97316"
                strokeWidth={2}
                name="Consumed"
                dot={{ fill: "#f97316", strokeWidth: 2, r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="caloriesBurned"
                stroke="#ef4444"
                strokeWidth={2}
                name="Burned"
                dot={{ fill: "#ef4444", strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Water Intake Trend */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">Daily Hydration</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "none",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                formatter={(value) => [`${value}L`, "Water Intake"]}
              />
              <Bar dataKey="waterLiters" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Workout Type Distribution */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">Workout Types</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workoutTypeChartData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis type="number" className="text-xs" />
              <YAxis dataKey="type" type="category" className="text-xs" width={80} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "none",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                formatter={(value) => [`${value}`, "Workouts"]}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
