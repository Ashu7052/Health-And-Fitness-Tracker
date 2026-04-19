import { ProgressTimeline } from "@/components/progress-timeline"
import { Button } from "@/components/ui/button"
import { Plus, Camera, Ruler } from "lucide-react"

export default function ProgressPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress Tracking</h1>
          <p className="text-muted-foreground">
            Monitor your fitness journey with detailed analytics and visual progress
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Camera className="h-4 w-4 mr-2" />
            Add Photo
          </Button>
          <Button variant="outline">
            <Ruler className="h-4 w-4 mr-2" />
            Log Measurements
          </Button>
          <Button className="hero-gradient text-white">
            <Plus className="h-4 w-4 mr-2" />
            Log Progress
          </Button>
        </div>
      </div>

      <ProgressTimeline />
    </div>
  )
}
