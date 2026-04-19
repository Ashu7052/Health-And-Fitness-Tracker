"use client"

import { useState, useEffect } from "react"
import { Trophy, Flame, Star, Users, Target, Award, Zap, Crown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createBrowserClient } from "@supabase/ssr"

interface UserStreak {
  streak_type: string
  current_streak: number
  longest_streak: number
  last_activity_date: string
}

interface UserBadge {
  id: string
  badge: {
    name: string
    description: string
    icon_name: string
    category: string
    points: number
    rarity: string
  }
  earned_date: string
  is_completed: boolean
}

interface UserPoints {
  total_points: number
  points_this_week: number
  points_this_month: number
  level: number
  experience_points: number
}

interface LeaderboardEntry {
  user_id: string
  score: number
  rank_position: number
  profiles: {
    full_name: string
  }
}

export function GamificationDashboard() {
  const [streaks, setStreaks] = useState<UserStreak[]>([])
  const [badges, setBadges] = useState<UserBadge[]>([])
  const [points, setPoints] = useState<UserPoints | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchGamificationData()
  }, [])

  const fetchGamificationData = async () => {
    try {
      const [streaksResponse, badgesResponse, pointsResponse, leaderboardResponse] = await Promise.all([
        supabase.from("user_streaks").select("*").order("current_streak", { ascending: false }),
        supabase
          .from("user_badges")
          .select(`
            *,
            badge:badges(*)
          `)
          .eq("is_completed", true)
          .order("earned_date", { ascending: false }),
        supabase.from("user_points").select("*").single(),
        supabase
          .from("leaderboard_entries")
          .select(`
            *,
            profiles(full_name)
          `)
          .eq("leaderboard_id", "weekly-workouts")
          .order("rank_position", { ascending: true })
          .limit(10),
      ])

      if (streaksResponse.error) throw streaksResponse.error
      if (badgesResponse.error) throw badgesResponse.error
      if (pointsResponse.error && pointsResponse.error.code !== "PGRST116") throw pointsResponse.error

      setStreaks(streaksResponse.data || [])
      setBadges(badgesResponse.data || [])
      setPoints(pointsResponse.data)
      setLeaderboard(leaderboardResponse.data || [])
    } catch (error) {
      console.error("Error fetching gamification data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
      case "rare":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "epic":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      case "legendary":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getStreakIcon = (type: string) => {
    switch (type) {
      case "workout":
        return <Trophy className="h-5 w-5" />
      case "meal_log":
        return <Target className="h-5 w-5" />
      case "water_intake":
        return <Zap className="h-5 w-5" />
      default:
        return <Flame className="h-5 w-5" />
    }
  }

  const getExperienceToNextLevel = (level: number) => {
    return level * 100 // Simple formula: level * 100 XP needed
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-1/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Level and Points Overview */}
      {points && (
        <Card className="elite-card hero-gradient text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Crown className="h-6 w-6" />
                  <span className="text-2xl font-bold">Level {points.level}</span>
                </div>
                <p className="text-white/80">Total Points: {points.total_points.toLocaleString()}</p>
              </div>
              <div className="text-right space-y-2">
                <div className="text-sm text-white/80">Experience Progress</div>
                <div className="w-48">
                  <Progress
                    value={
                      ((points.experience_points % getExperienceToNextLevel(points.level)) /
                        getExperienceToNextLevel(points.level)) *
                      100
                    }
                    className="bg-white/20"
                  />
                </div>
                <div className="text-xs text-white/60">
                  {points.experience_points % getExperienceToNextLevel(points.level)} /{" "}
                  {getExperienceToNextLevel(points.level)} XP
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="streaks" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="streaks">Streaks</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        {/* Streaks Tab */}
        <TabsContent value="streaks">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {streaks.map((streak) => (
              <Card key={streak.streak_type} className="elite-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 capitalize">
                    {getStreakIcon(streak.streak_type)}
                    {streak.streak_type.replace("_", " ")} Streak
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">{streak.current_streak}</div>
                    <div className="text-sm text-muted-foreground">Current Streak</div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Personal Best:</span>
                    <span className="font-semibold">{streak.longest_streak} days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">
                      {streak.current_streak > 0 ? "Keep it going!" : "Start your streak today!"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Badges Tab */}
        <TabsContent value="badges">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {badges.map((userBadge) => (
              <Card key={userBadge.id} className="elite-card">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Award className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{userBadge.badge.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{userBadge.badge.description}</p>
                      </div>
                    </div>
                    <Badge className={getRarityColor(userBadge.badge.rarity)}>{userBadge.badge.rarity}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-medium">{userBadge.badge.points} points</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Earned {new Date(userBadge.earned_date).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {badges.length === 0 && (
              <div className="col-span-full text-center py-12">
                <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No badges earned yet</h3>
                <p className="text-muted-foreground">Complete activities to earn your first badge!</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="elite-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {badges.slice(0, 5).map((userBadge) => (
                  <div key={userBadge.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Award className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{userBadge.badge.name}</div>
                      <div className="text-sm text-muted-foreground">+{userBadge.badge.points} points</div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(userBadge.earned_date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="elite-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Weekly Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {points && (
                  <>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span>Points This Week</span>
                      <span className="font-bold text-primary">{points.points_this_week}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span>Points This Month</span>
                      <span className="font-bold text-accent">{points.points_this_month}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span>Total Badges</span>
                      <span className="font-bold text-chart-3">{badges.length}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard">
          <Card className="elite-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Weekly Workout Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaderboard.map((entry, index) => (
                  <div
                    key={entry.user_id}
                    className={`flex items-center gap-4 p-4 rounded-lg ${
                      index < 3 ? "bg-gradient-to-r from-primary/10 to-accent/10" : "bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold">
                      {entry.rank_position}
                    </div>
                    <Avatar>
                      <AvatarFallback>{entry.profiles?.full_name?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-medium">{entry.profiles?.full_name || "Anonymous User"}</div>
                      <div className="text-sm text-muted-foreground">{entry.score} workouts this week</div>
                    </div>
                    {index < 3 && <div className="text-2xl">{index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}</div>}
                  </div>
                ))}

                {leaderboard.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No leaderboard data yet</h3>
                    <p className="text-muted-foreground">Complete workouts to appear on the leaderboard!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
