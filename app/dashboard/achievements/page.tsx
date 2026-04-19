import { GamificationDashboard } from "@/components/gamification-dashboard"

export default function AchievementsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Achievements & Rewards</h1>
        <p className="text-muted-foreground">
          Track your progress, earn badges, and compete with others on your fitness journey
        </p>
      </div>

      <GamificationDashboard />
    </div>
  )
}
