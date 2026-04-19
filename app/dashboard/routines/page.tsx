import { RoutineBuilder } from "@/components/routine-builder"

export default function RoutinesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Workout Routine Builder</h1>
        <p className="text-muted-foreground">Create custom workout routines with drag-and-drop exercise ordering</p>
      </div>

      <RoutineBuilder />
    </div>
  )
}
