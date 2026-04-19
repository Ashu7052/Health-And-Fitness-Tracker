"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AddExerciseDialog } from "@/components/add-exercise-dialog"
import { Trash2, Clock, Flame } from "lucide-react"

interface Exercise {
  id: string
  name: string
  sets?: number
  reps?: number
  weight_kg?: number
  distance_km?: number
  duration_seconds?: number
}

interface Workout {
  id: string
  name: string
  type: string
  duration_minutes: number
  calories_burned?: number
  notes?: string
  date: string
  exercises: Exercise[]
}

interface WorkoutListProps {
  workouts: Workout[]
}

const workoutTypeColors = {
  strength: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
  cardio: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
  flexibility: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  sports: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300",
  other: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300",
}

export function WorkoutList({ workouts }: WorkoutListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const handleDelete = async (workoutId: string) => {
    setDeletingId(workoutId)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("workouts").delete().eq("id", workoutId)

      if (error) throw error
      router.refresh()
    } catch (error) {
      console.error("Error deleting workout:", error)
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (workouts.length === 0) {
    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">No workouts yet</h3>
          <p className="text-gray-600 dark:text-gray-400 text-center">
            Start your fitness journey by logging your first workout!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {workouts.map((workout) => (
        <Card key={workout.id} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <CardTitle className="text-xl">{workout.name}</CardTitle>
                  <Badge className={workoutTypeColors[workout.type as keyof typeof workoutTypeColors]}>
                    {workout.type}
                  </Badge>
                </div>
                <CardDescription className="flex items-center space-x-4 text-sm">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{workout.duration_minutes} min</span>
                  </span>
                  {workout.calories_burned && (
                    <span className="flex items-center space-x-1">
                      <Flame className="w-4 h-4" />
                      <span>{workout.calories_burned} cal</span>
                    </span>
                  )}
                  <span>{formatDate(workout.date)}</span>
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <AddExerciseDialog workoutId={workout.id} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(workout.id)}
                  disabled={deletingId === workout.id}
                  className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {workout.exercises.length > 0 && (
              <div className="space-y-2 mb-4">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">Exercises:</h4>
                <div className="grid gap-2">
                  {workout.exercises.map((exercise) => (
                    <div
                      key={exercise.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                    >
                      <span className="font-medium">{exercise.name}</span>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                        {exercise.sets && exercise.reps && (
                          <span>
                            {exercise.sets} × {exercise.reps}
                          </span>
                        )}
                        {exercise.weight_kg && <span>{exercise.weight_kg} kg</span>}
                        {exercise.distance_km && <span>{exercise.distance_km} km</span>}
                        {exercise.duration_seconds && <span>{Math.round(exercise.duration_seconds / 60)} min</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {workout.notes && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300">{workout.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
