"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const workoutTypes = [
  { value: "strength", label: "Strength Training" },
  { value: "cardio", label: "Cardio" },
  { value: "flexibility", label: "Flexibility" },
  { value: "sports", label: "Sports" },
  { value: "other", label: "Other" },
]

export function AddWorkoutDialog() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    duration_minutes: "",
    calories_burned: "",
    notes: "",
    date: new Date().toISOString().split("T")[0],
  })
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      console.log("[v0] Starting workout submission with data:", formData)

      const supabase = createClient()
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) {
        console.error("[v0] Auth error:", authError)
        throw new Error(`Authentication error: ${authError.message}`)
      }

      if (!user) {
        console.error("[v0] No user found")
        throw new Error("Not authenticated - please log in again")
      }

      console.log("[v0] User authenticated:", user.id)

      const workoutData = {
        user_id: user.id,
        name: formData.name.trim(),
        type: formData.type,
        duration_minutes: Number.parseInt(formData.duration_minutes),
        calories_burned: formData.calories_burned ? Number.parseInt(formData.calories_burned) : null,
        notes: formData.notes.trim() || null,
        date: formData.date,
      }

      console.log("[v0] Inserting workout data:", workoutData)

      const { data: insertedData, error } = await supabase.from("workouts").insert(workoutData).select()

      if (error) {
        console.error("[v0] Database error:", error)
        throw new Error(`Database error: ${error.message}`)
      }

      console.log("[v0] Workout inserted successfully:", insertedData)

      toast({
        title: "Workout Added Successfully!",
        description: `${formData.name} has been logged to your fitness tracker.`,
        duration: 3000,
      })

      setFormData({
        name: "",
        type: "",
        duration_minutes: "",
        calories_burned: "",
        notes: "",
        date: new Date().toISOString().split("T")[0],
      })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error adding workout:", error)
      toast({
        variant: "destructive",
        title: "Failed to Add Workout",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
        duration: 5000,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Workout
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Workout</DialogTitle>
          <DialogDescription>Log your exercise session with details.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Workout Name</Label>
            <Input
              id="name"
              placeholder="e.g., Morning Run, Chest & Triceps"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })} required>
              <SelectTrigger>
                <SelectValue placeholder="Select workout type" />
              </SelectTrigger>
              <SelectContent>
                {workoutTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                placeholder="45"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="calories">Calories Burned</Label>
              <Input
                id="calories"
                type="number"
                min="0"
                placeholder="300"
                value={formData.calories_burned}
                onChange={(e) => setFormData({ ...formData, calories_burned: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="How did the workout feel? Any observations..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
            >
              {isLoading ? "Adding..." : "Add Workout"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
