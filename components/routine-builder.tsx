"use client"

import type React from "react"

import { useState } from "react"
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"
import { Plus, GripVertical, Trash2, Play, Clock, Target, Dumbbell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { createBrowserClient } from "@supabase/ssr"
import { toast } from "sonner"

interface RoutineExercise {
  id: string
  exercise_name: string
  exercise_type: "strength" | "cardio" | "flexibility" | "plyometric"
  target_muscles: string[]
  sets?: number
  reps?: number
  weight_kg?: number
  duration_seconds?: number
  distance_meters?: number
  rest_seconds: number
  instructions: string
  order_index: number
}

interface WorkoutRoutine {
  id?: string
  name: string
  description: string
  category: "strength" | "cardio" | "flexibility" | "sports" | "mixed"
  difficulty: "beginner" | "intermediate" | "advanced"
  estimated_duration_minutes: number
  equipment_needed: string[]
  target_muscle_groups: string[]
  exercises: RoutineExercise[]
}

export function RoutineBuilder() {
  const [routine, setRoutine] = useState<WorkoutRoutine>({
    name: "",
    description: "",
    category: "strength",
    difficulty: "beginner",
    estimated_duration_minutes: 30,
    equipment_needed: [],
    target_muscle_groups: [],
    exercises: [],
  })
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const exercises = Array.from(routine.exercises)
    const [reorderedItem] = exercises.splice(result.source.index, 1)
    exercises.splice(result.destination.index, 0, reorderedItem)

    // Update order_index for all exercises
    const updatedExercises = exercises.map((exercise, index) => ({
      ...exercise,
      order_index: index + 1,
    }))

    setRoutine({ ...routine, exercises: updatedExercises })
  }

  const addExercise = (exerciseData: Partial<RoutineExercise>) => {
    const newExercise: RoutineExercise = {
      id: `temp-${Date.now()}`,
      exercise_name: exerciseData.exercise_name || "",
      exercise_type: exerciseData.exercise_type || "strength",
      target_muscles: exerciseData.target_muscles || [],
      sets: exerciseData.sets,
      reps: exerciseData.reps,
      weight_kg: exerciseData.weight_kg,
      duration_seconds: exerciseData.duration_seconds,
      distance_meters: exerciseData.distance_meters,
      rest_seconds: exerciseData.rest_seconds || 60,
      instructions: exerciseData.instructions || "",
      order_index: routine.exercises.length + 1,
    }

    setRoutine({
      ...routine,
      exercises: [...routine.exercises, newExercise],
    })
    setIsAddExerciseOpen(false)
  }

  const removeExercise = (index: number) => {
    const updatedExercises = routine.exercises
      .filter((_, i) => i !== index)
      .map((exercise, i) => ({ ...exercise, order_index: i + 1 }))

    setRoutine({ ...routine, exercises: updatedExercises })
  }

  const saveRoutine = async () => {
    if (!routine.name.trim()) {
      toast.error("Please enter a routine name")
      return
    }

    if (routine.exercises.length === 0) {
      toast.error("Please add at least one exercise")
      return
    }

    setSaving(true)
    try {
      // Save the routine
      const { data: routineData, error: routineError } = await supabase
        .from("workout_routines")
        .insert({
          name: routine.name,
          description: routine.description,
          category: routine.category,
          difficulty: routine.difficulty,
          estimated_duration_minutes: routine.estimated_duration_minutes,
          equipment_needed: routine.equipment_needed,
          target_muscle_groups: routine.target_muscle_groups,
        })
        .select()
        .single()

      if (routineError) throw routineError

      // Save the exercises
      const exercisesToInsert = routine.exercises.map((exercise) => ({
        routine_id: routineData.id,
        exercise_name: exercise.exercise_name,
        exercise_type: exercise.exercise_type,
        target_muscles: exercise.target_muscles,
        sets: exercise.sets,
        reps: exercise.reps,
        weight_kg: exercise.weight_kg,
        duration_seconds: exercise.duration_seconds,
        distance_meters: exercise.distance_meters,
        rest_seconds: exercise.rest_seconds,
        instructions: exercise.instructions,
        order_index: exercise.order_index,
      }))

      const { error: exercisesError } = await supabase.from("routine_exercises").insert(exercisesToInsert)

      if (exercisesError) throw exercisesError

      toast.success("Workout routine saved successfully!")

      // Reset form
      setRoutine({
        name: "",
        description: "",
        category: "strength",
        difficulty: "beginner",
        estimated_duration_minutes: 30,
        equipment_needed: [],
        target_muscle_groups: [],
        exercises: [],
      })
    } catch (error) {
      console.error("Error saving routine:", error)
      toast.error("Failed to save routine")
    } finally {
      setSaving(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      {/* Routine Details */}
      <Card className="elite-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            Routine Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Routine Name</Label>
              <Input
                id="name"
                placeholder="e.g., Push Day Power"
                value={routine.name}
                onChange={(e) => setRoutine({ ...routine, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Estimated Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="30"
                value={routine.estimated_duration_minutes}
                onChange={(e) =>
                  setRoutine({ ...routine, estimated_duration_minutes: Number.parseInt(e.target.value) || 0 })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your workout routine..."
              value={routine.description}
              onChange={(e) => setRoutine({ ...routine, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={routine.category}
                onValueChange={(value: any) => setRoutine({ ...routine, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strength">Strength</SelectItem>
                  <SelectItem value="cardio">Cardio</SelectItem>
                  <SelectItem value="flexibility">Flexibility</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select
                value={routine.difficulty}
                onValueChange={(value: any) => setRoutine({ ...routine, difficulty: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Badge className={getDifficultyColor(routine.difficulty)}>
                <Target className="h-3 w-3 mr-1" />
                {routine.difficulty}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exercise List */}
      <Card className="elite-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              Exercises ({routine.exercises.length})
            </CardTitle>
            <Dialog open={isAddExerciseOpen} onOpenChange={setIsAddExerciseOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Exercise
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add Exercise</DialogTitle>
                </DialogHeader>
                <AddExerciseForm onAdd={addExercise} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {routine.exercises.length === 0 ? (
            <div className="text-center py-12">
              <Dumbbell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No exercises added yet</h3>
              <p className="text-muted-foreground mb-4">Start building your routine by adding exercises</p>
              <Button onClick={() => setIsAddExerciseOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Exercise
              </Button>
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="exercises">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                    {routine.exercises.map((exercise, index) => (
                      <Draggable key={exercise.id} draggableId={exercise.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`p-4 border rounded-lg bg-card ${snapshot.isDragging ? "shadow-lg" : ""}`}
                          >
                            <div className="flex items-start gap-3">
                              <div {...provided.dragHandleProps} className="mt-1">
                                <GripVertical className="h-5 w-5 text-muted-foreground" />
                              </div>
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h4 className="font-semibold">{exercise.exercise_name}</h4>
                                    <p className="text-sm text-muted-foreground">{exercise.instructions}</p>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeExercise(index)}
                                    className="text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                                <div className="flex flex-wrap gap-2 text-sm">
                                  {exercise.sets && exercise.reps && (
                                    <Badge variant="secondary">
                                      {exercise.sets} × {exercise.reps}
                                    </Badge>
                                  )}
                                  {exercise.duration_seconds && (
                                    <Badge variant="secondary">
                                      <Clock className="h-3 w-3 mr-1" />
                                      {Math.floor(exercise.duration_seconds / 60)}:
                                      {(exercise.duration_seconds % 60).toString().padStart(2, "0")}
                                    </Badge>
                                  )}
                                  <Badge variant="outline">Rest: {exercise.rest_seconds}s</Badge>
                                  {exercise.target_muscles.map((muscle) => (
                                    <Badge key={muscle} variant="outline" className="text-xs">
                                      {muscle}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={saveRoutine} disabled={saving} className="hero-gradient text-white">
          {saving ? "Saving..." : "Save Routine"}
        </Button>
      </div>
    </div>
  )
}

function AddExerciseForm({ onAdd }: { onAdd: (exercise: Partial<RoutineExercise>) => void }) {
  const [exercise, setExercise] = useState<Partial<RoutineExercise>>({
    exercise_name: "",
    exercise_type: "strength",
    target_muscles: [],
    sets: 3,
    reps: 10,
    rest_seconds: 60,
    instructions: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!exercise.exercise_name?.trim()) return
    onAdd(exercise)
    setExercise({
      exercise_name: "",
      exercise_type: "strength",
      target_muscles: [],
      sets: 3,
      reps: 10,
      rest_seconds: 60,
      instructions: "",
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="exercise_name">Exercise Name</Label>
          <Input
            id="exercise_name"
            placeholder="e.g., Barbell Bench Press"
            value={exercise.exercise_name}
            onChange={(e) => setExercise({ ...exercise, exercise_name: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Exercise Type</Label>
          <Select
            value={exercise.exercise_type}
            onValueChange={(value: any) => setExercise({ ...exercise, exercise_type: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="strength">Strength</SelectItem>
              <SelectItem value="cardio">Cardio</SelectItem>
              <SelectItem value="flexibility">Flexibility</SelectItem>
              <SelectItem value="plyometric">Plyometric</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {exercise.exercise_type === "strength" && (
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="sets">Sets</Label>
            <Input
              id="sets"
              type="number"
              value={exercise.sets}
              onChange={(e) => setExercise({ ...exercise, sets: Number.parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reps">Reps</Label>
            <Input
              id="reps"
              type="number"
              value={exercise.reps}
              onChange={(e) => setExercise({ ...exercise, reps: Number.parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rest">Rest (seconds)</Label>
            <Input
              id="rest"
              type="number"
              value={exercise.rest_seconds}
              onChange={(e) => setExercise({ ...exercise, rest_seconds: Number.parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>
      )}

      {exercise.exercise_type === "cardio" && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (seconds)</Label>
            <Input
              id="duration"
              type="number"
              value={exercise.duration_seconds}
              onChange={(e) => setExercise({ ...exercise, duration_seconds: Number.parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="distance">Distance (meters)</Label>
            <Input
              id="distance"
              type="number"
              value={exercise.distance_meters}
              onChange={(e) => setExercise({ ...exercise, distance_meters: Number.parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="instructions">Instructions</Label>
        <Textarea
          id="instructions"
          placeholder="Describe how to perform this exercise..."
          value={exercise.instructions}
          onChange={(e) => setExercise({ ...exercise, instructions: e.target.value })}
        />
      </div>

      <Button type="submit" className="w-full">
        Add Exercise
      </Button>
    </form>
  )
}
