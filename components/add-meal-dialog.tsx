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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const mealTypes = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
]

export function AddMealDialog() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    calories: "",
    protein_g: "",
    carbs_g: "",
    fat_g: "",
    date: new Date().toISOString().split("T")[0],
  })
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      console.log("[v0] Starting meal submission with data:", formData)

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

      const mealData = {
        user_id: user.id,
        name: formData.name.trim(),
        type: formData.type,
        calories: Number.parseInt(formData.calories),
        protein_g: formData.protein_g ? Number.parseFloat(formData.protein_g) : null,
        carbs_g: formData.carbs_g ? Number.parseFloat(formData.carbs_g) : null,
        fat_g: formData.fat_g ? Number.parseFloat(formData.fat_g) : null,
        date: formData.date,
      }

      console.log("[v0] Inserting meal data:", mealData)

      const { data: insertedData, error } = await supabase.from("meals").insert(mealData).select()

      if (error) {
        console.error("[v0] Database error:", error)
        throw new Error(`Database error: ${error.message}`)
      }

      console.log("[v0] Meal inserted successfully:", insertedData)

      toast({
        title: "Meal Added Successfully!",
        description: `${formData.name} has been logged to your nutrition tracker.`,
        duration: 3000,
      })

      setFormData({
        name: "",
        type: "",
        calories: "",
        protein_g: "",
        carbs_g: "",
        fat_g: "",
        date: new Date().toISOString().split("T")[0],
      })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error adding meal:", error)
      toast({
        variant: "destructive",
        title: "Failed to Add Meal",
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
        <Button className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Meal
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Meal</DialogTitle>
          <DialogDescription>Log your meal with nutritional information.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="meal-name">Meal Name</Label>
            <Input
              id="meal-name"
              placeholder="e.g., Grilled Chicken Salad, Oatmeal with Berries"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="meal-type">Meal Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })} required>
              <SelectTrigger>
                <SelectValue placeholder="Select meal type" />
              </SelectTrigger>
              <SelectContent>
                {mealTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="calories">Calories</Label>
            <Input
              id="calories"
              type="number"
              min="1"
              placeholder="350"
              value={formData.calories}
              onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="protein">Protein (g)</Label>
              <Input
                id="protein"
                type="number"
                min="0"
                step="0.1"
                placeholder="25.5"
                value={formData.protein_g}
                onChange={(e) => setFormData({ ...formData, protein_g: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="carbs">Carbs (g)</Label>
              <Input
                id="carbs"
                type="number"
                min="0"
                step="0.1"
                placeholder="30.0"
                value={formData.carbs_g}
                onChange={(e) => setFormData({ ...formData, carbs_g: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fat">Fat (g)</Label>
              <Input
                id="fat"
                type="number"
                min="0"
                step="0.1"
                placeholder="12.5"
                value={formData.fat_g}
                onChange={(e) => setFormData({ ...formData, fat_g: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="meal-date">Date</Label>
            <Input
              id="meal-date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white"
            >
              {isLoading ? "Adding..." : "Add Meal"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
