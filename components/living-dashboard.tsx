"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Activity,
  Target,
  Flame,
  Droplets,
  Trophy,
  TrendingUp,
  Calendar,
  Clock,
  Zap,
  Award,
  ChefHat,
  Dumbbell,
  Plus,
  ArrowRight,
} from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"
import { AnimatedCounter } from "./animated-counter"
import { ScrollReveal } from "./scroll-reveal"
import { AnimatedProgressBar } from "./animated-progress-bar"
import { format, startOfWeek, endOfWeek, isToday } from "date-fns"
import Link from "next/link"

interface DashboardStats {
  todayWorkouts: number
  todayCaloriesBurned: number
  todayCaloriesConsumed: number
  todayWaterIntake: number
  weeklyWorkouts: number
  currentStreak: number
  totalBadges: number
  weeklyGoalProgress: number
  recentAchievements: Array<{
    title: string
    points: number
    earned_date: string
  }>
  upcomingMeals: Array<{
    name: string
    meal_type: string
    planned_date: string
  }>
  activeRoutines: Array<{
    name: string
    estimated_duration_minutes: number
    category: string
  }>
}

export function LivingDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchDashboardData()

    // Update time every minute
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)

    // Refresh data every 5 minutes
    const dataInterval = setInterval(() => {
      fetchDashboardData()
    }, 300000)

    return () => {
      clearInterval(timeInterval)
      clearInterval(dataInterval)
    }
  }, [])

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split("T")[0]
      const weekStart = startOfWeek(new Date()).toISOString().split("T")[0]
      const weekEnd = endOfWeek(new Date()).toISOString().split("T")[0]

      const [
        workoutsResponse,
        mealsResponse,
        waterResponse,
        weeklyWorkoutsResponse,
        streaksResponse,
        badgesResponse,
        achievementsResponse,
        mealPlansResponse,
        routinesResponse,
      ] = await Promise.all([
        supabase.from("workouts").select("calories_burned").eq("date", today),
        supabase.from("meals").select("calories").eq("date", today),
        supabase.from("water_intake").select("amount_ml").eq("date", today),
        supabase.from("workouts").select("id").gte("date", weekStart).lte("date", weekEnd),
        supabase.from("user_streaks").select("current_streak").eq("streak_type", "workout").single(),
        supabase.from("user_badges").select("id").eq("is_completed", true),
        supabase
          .from("achievements")
          .select("title, points, earned_date")
          .order("earned_date", { ascending: false })
          .limit(3),
        supabase
          .from("meal_plans")
          .select(`
            recipes(name),
            meal_type,
            planned_date
          `)
          .gte("planned_date", today)
          .lte("planned_date", new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0])
          .eq("is_completed", false)
          .limit(5),
        supabase
          .from("workout_routines")
          .select("name, estimated_duration_minutes, category")
          .order("created_at", { ascending: false })
          .limit(3),
      ])

      const dashboardStats: DashboardStats = {
        todayWorkouts: workoutsResponse.data?.length || 0,
        todayCaloriesBurned: workoutsResponse.data?.reduce((sum, w) => sum + (w.calories_burned || 0), 0) || 0,
        todayCaloriesConsumed: mealsResponse.data?.reduce((sum, m) => sum + m.calories, 0) || 0,
        todayWaterIntake: waterResponse.data?.reduce((sum, w) => sum + w.amount_ml, 0) || 0,
        weeklyWorkouts: weeklyWorkoutsResponse.data?.length || 0,
        currentStreak: streaksResponse.data?.current_streak || 0,
        totalBadges: badgesResponse.data?.length || 0,
        weeklyGoalProgress: Math.min(((weeklyWorkoutsResponse.data?.length || 0) / 5) * 100, 100),
        recentAchievements: achievementsResponse.data || [],
        upcomingMeals:
          mealPlansResponse.data?.map((mp: any) => ({
            name: mp.recipes?.name || "Unknown Recipe",
            meal_type: mp.meal_type,
            planned_date: mp.planned_date,
          })) || [],
        activeRoutines: routinesResponse.data || [],
      }

      setStats(dashboardStats)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getGreeting = () => {
    const hour = currentTime.getHours()
    if (hour < 12) return "Good morning"
    if (hour < 17) return "Good afternoon"
    return "Good evening"
  }

  const getMotivationalMessage = () => {
    if (!stats) return "Ready to crush your goals?"

    if (stats.todayWorkouts === 0) return "Time to get moving! Your first workout awaits."
    if (stats.currentStreak > 7) return `Amazing ${stats.currentStreak}-day streak! You're unstoppable!`
    if (stats.weeklyGoalProgress >= 80) return "You're so close to your weekly goal!"
    return "Keep pushing forward, champion!"
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="elite-card">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-8 particle-bg">
      {/* Hero Section */}
      <ScrollReveal animation="fade-up">
        <Card className="elite-card-interactive hero-gradient-animated text-white overflow-hidden">
          <CardContent className="p-8">
            <div className="flex items-center justify-between">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold animate-typing">{getGreeting()}, Champion!</h1>
                  <p className="text-xl text-white/90 animate-fade-in-up animate-delay-300">
                    {format(currentTime, "EEEE, MMMM do")} • {format(currentTime, "h:mm a")}
                  </p>
                </div>
                <p className="text-lg text-white/80 animate-fade-in-up animate-delay-500">{getMotivationalMessage()}</p>
              </div>
              <div className="animate-float-gentle">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <Trophy className="h-12 w-12 text-white" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ScrollReveal animation="slide-left" delay={100}>
          <Card className="elite-card-interactive">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Today's Workouts</CardTitle>
                <Activity className="h-5 w-5 text-primary animate-pulse-glow" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">
                  <AnimatedCounter end={stats?.todayWorkouts || 0} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {stats?.todayWorkouts === 0 ? "Ready to start?" : "Great momentum!"}
                </p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal animation="slide-left" delay={200}>
          <Card className="elite-card-interactive">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Calories Burned</CardTitle>
                <Flame className="h-5 w-5 text-orange-500 animate-pulse-glow" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-orange-500">
                  <AnimatedCounter end={stats?.todayCaloriesBurned || 0} />
                </div>
                <p className="text-sm text-muted-foreground">Keep burning!</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal animation="slide-right" delay={300}>
          <Card className="elite-card-interactive">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Water Intake</CardTitle>
                <Droplets className="h-5 w-5 text-blue-500 animate-pulse-glow" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-blue-500">
                  <AnimatedCounter end={stats?.todayWaterIntake || 0} suffix="ml" />
                </div>
                <AnimatedProgressBar
                  value={stats?.todayWaterIntake || 0}
                  max={2000}
                  className="mt-2"
                  showValue={false}
                />
                <p className="text-sm text-muted-foreground">
                  {(stats?.todayWaterIntake || 0) >= 2000 ? "Perfectly hydrated!" : "Keep sipping!"}
                </p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal animation="slide-right" delay={400}>
          <Card className="elite-card-interactive">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
                <Zap className="h-5 w-5 text-yellow-500 animate-pulse-glow" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-yellow-500">
                  <AnimatedCounter end={stats?.currentStreak || 0} suffix=" days" />
                </div>
                <p className="text-sm text-muted-foreground">
                  {(stats?.currentStreak || 0) > 0 ? "On fire!" : "Start your streak!"}
                </p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Weekly Progress & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScrollReveal animation="zoom-in" delay={500}>
          <Card className="elite-card-interactive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Weekly Goal Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Workouts this week</span>
                  <span className="font-semibold">{stats?.weeklyWorkouts || 0} / 5</span>
                </div>
                <AnimatedProgressBar value={stats?.weeklyGoalProgress || 0} max={100} duration={2000} />
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">
                  {(stats?.weeklyGoalProgress || 0) >= 100
                    ? "Goal achieved! 🎉"
                    : `${Math.round(100 - (stats?.weeklyGoalProgress || 0))}% to go`}
                </span>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal animation="zoom-in" delay={600}>
          <Card className="elite-card-interactive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-yellow-500" />
                Recent Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats?.recentAchievements.length ? (
                  stats.recentAchievements.map((achievement, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-muted rounded-lg animate-slide-in-left"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                        <Trophy className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{achievement.title}</div>
                        <div className="text-xs text-muted-foreground">
                          +{achievement.points} points • {format(new Date(achievement.earned_date), "MMM d")}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Complete activities to earn achievements!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Quick Actions & Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ScrollReveal animation="rotate-in" delay={700}>
          <Card className="elite-card-interactive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/dashboard/workouts">
                <Button className="w-full btn-cinematic hero-gradient text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Workout
                </Button>
              </Link>
              <Link href="/dashboard/nutrition">
                <Button variant="outline" className="w-full btn-cinematic bg-transparent">
                  <ChefHat className="h-4 w-4 mr-2" />
                  Add Meal
                </Button>
              </Link>
              <Link href="/dashboard/progress">
                <Button variant="outline" className="w-full btn-cinematic bg-transparent">
                  <Target className="h-4 w-4 mr-2" />
                  Track Progress
                </Button>
              </Link>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal animation="fade-up" delay={800}>
          <Card className="elite-card-interactive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-accent" />
                Upcoming Meals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats?.upcomingMeals.length ? (
                  stats.upcomingMeals.slice(0, 3).map((meal, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 animate-fade-in-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="w-2 h-2 bg-accent rounded-full"></div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{meal.name}</div>
                        <div className="text-xs text-muted-foreground capitalize">
                          {meal.meal_type} •{" "}
                          {isToday(new Date(meal.planned_date))
                            ? "Today"
                            : format(new Date(meal.planned_date), "MMM d")}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <ChefHat className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No meals planned yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal animation="fade-up" delay={900}>
          <Card className="elite-card-interactive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-chart-3" />
                Active Routines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats?.activeRoutines.length ? (
                  stats.activeRoutines.map((routine, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 animate-fade-in-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <Badge variant="secondary" className="capitalize">
                        {routine.category}
                      </Badge>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{routine.name}</div>
                        <div className="text-xs text-muted-foreground">{routine.estimated_duration_minutes} min</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <Dumbbell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Create your first routine!</p>
                  </div>
                )}
              </div>
              <Link href="/dashboard/routines">
                <Button variant="ghost" className="w-full mt-3 text-xs">
                  View All Routines
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  )
}
