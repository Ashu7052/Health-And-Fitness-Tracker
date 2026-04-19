"use client"

import { useState, useEffect } from "react"
import { Calendar, TrendingDown, TrendingUp, Target, Ruler } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts"
import { createBrowserClient } from "@supabase/ssr"
import { format, parseISO } from "date-fns"

interface ProgressLog {
  id: string
  log_date: string
  weight_kg: number
  body_fat_percentage: number
  muscle_mass_kg: number
  notes: string
}

interface BodyMeasurement {
  id: string
  measurement_date: string
  chest_cm: number
  waist_cm: number
  hips_cm: number
  bicep_left_cm: number
  bicep_right_cm: number
  thigh_left_cm: number
  thigh_right_cm: number
}

interface FitnessGoal {
  id: string
  goal_type: string
  target_value: number
  current_value: number
  unit: string
  target_date: string
  measurement_type?: string
  is_achieved: boolean
}

export function ProgressTimeline() {
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([])
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([])
  const [goals, setGoals] = useState<FitnessGoal[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"weight" | "measurements" | "goals">("weight")

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchProgressData()
  }, [])

  const fetchProgressData = async () => {
    try {
      const [logsResponse, measurementsResponse, goalsResponse] = await Promise.all([
        supabase.from("progress_logs").select("*").order("log_date", { ascending: true }),
        supabase.from("body_measurements").select("*").order("measurement_date", { ascending: true }),
        supabase.from("fitness_goals").select("*").order("created_at", { ascending: false }),
      ])

      if (logsResponse.error) throw logsResponse.error
      if (measurementsResponse.error) throw measurementsResponse.error
      if (goalsResponse.error) throw goalsResponse.error

      setProgressLogs(logsResponse.data || [])
      setMeasurements(measurementsResponse.data || [])
      setGoals(goalsResponse.data || [])
    } catch (error) {
      console.error("Error fetching progress data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getProgressPercentage = (goal: FitnessGoal) => {
    if (!goal.current_value) return 0
    const progress = (goal.current_value / goal.target_value) * 100
    return Math.min(Math.max(progress, 0), 100)
  }

  const getGoalStatus = (goal: FitnessGoal) => {
    if (goal.is_achieved) return "achieved"
    const percentage = getProgressPercentage(goal)
    if (percentage >= 90) return "near"
    if (percentage >= 50) return "progress"
    return "started"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "achieved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "near":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "progress":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const weightData = progressLogs.map((log) => ({
    date: format(parseISO(log.log_date), "MMM dd"),
    weight: log.weight_kg,
    bodyFat: log.body_fat_percentage,
  }))

  const measurementData = measurements.map((measurement) => ({
    date: format(parseISO(measurement.measurement_date), "MMM dd"),
    chest: measurement.chest_cm,
    waist: measurement.waist_cm,
    bicep: (measurement.bicep_left_cm + measurement.bicep_right_cm) / 2,
  }))

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-1/3"></div>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg">
        <Button
          variant={activeTab === "weight" ? "default" : "ghost"}
          onClick={() => setActiveTab("weight")}
          className="flex-1"
        >
          <TrendingDown className="h-4 w-4 mr-2" />
          Weight & Body Fat
        </Button>
        <Button
          variant={activeTab === "measurements" ? "default" : "ghost"}
          onClick={() => setActiveTab("measurements")}
          className="flex-1"
        >
          <Ruler className="h-4 w-4 mr-2" />
          Measurements
        </Button>
        <Button
          variant={activeTab === "goals" ? "default" : "ghost"}
          onClick={() => setActiveTab("goals")}
          className="flex-1"
        >
          <Target className="h-4 w-4 mr-2" />
          Goals
        </Button>
      </div>

      {/* Weight & Body Fat Chart */}
      {activeTab === "weight" && (
        <Card className="elite-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Weight & Body Fat Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weightData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="weight" orientation="left" />
                    <YAxis yAxisId="bodyFat" orientation="right" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Line
                      yAxisId="weight"
                      type="monotone"
                      dataKey="weight"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                      name="Weight (kg)"
                    />
                    <Line
                      yAxisId="bodyFat"
                      type="monotone"
                      dataKey="bodyFat"
                      stroke="hsl(var(--accent))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--accent))", strokeWidth: 2, r: 4 }}
                      name="Body Fat (%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-12">
                <TrendingDown className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No weight data yet</h3>
                <p className="text-muted-foreground">Start logging your weight to see progress</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Body Measurements Chart */}
      {activeTab === "measurements" && (
        <Card className="elite-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ruler className="h-5 w-5" />
              Body Measurements Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            {measurementData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={measurementData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="chest"
                      stackId="1"
                      stroke="hsl(var(--chart-1))"
                      fill="hsl(var(--chart-1))"
                      fillOpacity={0.6}
                      name="Chest (cm)"
                    />
                    <Area
                      type="monotone"
                      dataKey="waist"
                      stackId="2"
                      stroke="hsl(var(--chart-2))"
                      fill="hsl(var(--chart-2))"
                      fillOpacity={0.6}
                      name="Waist (cm)"
                    />
                    <Area
                      type="monotone"
                      dataKey="bicep"
                      stackId="3"
                      stroke="hsl(var(--chart-3))"
                      fill="hsl(var(--chart-3))"
                      fillOpacity={0.6}
                      name="Bicep (cm)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-12">
                <Ruler className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No measurements yet</h3>
                <p className="text-muted-foreground">Start tracking body measurements to see changes</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Fitness Goals */}
      {activeTab === "goals" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const status = getGoalStatus(goal)
            const percentage = getProgressPercentage(goal)

            return (
              <Card key={goal.id} className="elite-card">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg capitalize">
                        {goal.goal_type.replace("_", " ")}
                        {goal.measurement_type && ` (${goal.measurement_type})`}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Target: {goal.target_value} {goal.unit}
                      </p>
                    </div>
                    <Badge className={getStatusColor(status)}>
                      {status === "achieved" && <Target className="h-3 w-3 mr-1" />}
                      {status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>
                        Current: {goal.current_value} {goal.unit}
                      </span>
                      <span>{percentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Target Date */}
                  {goal.target_date && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Target: {format(parseISO(goal.target_date), "MMM dd, yyyy")}
                    </div>
                  )}

                  {/* Progress Indicator */}
                  <div className="flex items-center gap-2">
                    {percentage > 0 ? (
                      percentage >= 100 ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-blue-500" />
                      )
                    ) : (
                      <Target className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="text-sm">
                      {percentage >= 100 ? "Goal achieved!" : percentage > 0 ? "Making progress" : "Just started"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {goals.length === 0 && (
            <div className="col-span-full text-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No goals set yet</h3>
              <p className="text-muted-foreground mb-4">Set fitness goals to track your progress</p>
              <Button className="hero-gradient text-white">
                <Target className="h-4 w-4 mr-2" />
                Set Your First Goal
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
