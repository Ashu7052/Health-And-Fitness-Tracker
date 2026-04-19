"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trash2, Flame } from "lucide-react"

interface Meal {
  id: string
  name: string
  type: string
  calories: number
  protein_g?: number
  carbs_g?: number
  fat_g?: number
  date: string
}

interface MealListProps {
  meals: Meal[]
}

const mealTypeColors = {
  breakfast: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
  lunch: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  dinner: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
  snack: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
}

const mealTypeIcons = {
  breakfast: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  ),
  lunch: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  dinner: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    </svg>
  ),
  snack: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      />
    </svg>
  ),
}

export function MealList({ meals }: MealListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const handleDelete = async (mealId: string) => {
    setDeletingId(mealId)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("meals").delete().eq("id", mealId)

      if (error) throw error
      router.refresh()
    } catch (error) {
      console.error("Error deleting meal:", error)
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

  const groupMealsByDate = (meals: Meal[]) => {
    const grouped = meals.reduce(
      (acc, meal) => {
        const date = meal.date
        if (!acc[date]) {
          acc[date] = []
        }
        acc[date].push(meal)
        return acc
      },
      {} as Record<string, Meal[]>,
    )

    return Object.entries(grouped).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
  }

  if (meals.length === 0) {
    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">No meals logged yet</h3>
          <p className="text-gray-600 dark:text-gray-400 text-center">
            Start tracking your nutrition by logging your first meal!
          </p>
        </CardContent>
      </Card>
    )
  }

  const groupedMeals = groupMealsByDate(meals)

  return (
    <div className="space-y-8">
      {groupedMeals.map(([date, dateMeals]) => (
        <div key={date}>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">{formatDate(date)}</h2>
          <div className="grid gap-4">
            {dateMeals.map((meal) => (
              <Card key={meal.id} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <CardTitle className="text-lg">{meal.name}</CardTitle>
                        <Badge className={mealTypeColors[meal.type as keyof typeof mealTypeColors]}>
                          <span className="flex items-center space-x-1">
                            {mealTypeIcons[meal.type as keyof typeof mealTypeIcons]}
                            <span className="capitalize">{meal.type}</span>
                          </span>
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center space-x-1">
                        <Flame className="w-4 h-4" />
                        <span>{meal.calories} calories</span>
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(meal.id)}
                      disabled={deletingId === meal.id}
                      className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                {(meal.protein_g || meal.carbs_g || meal.fat_g) && (
                  <CardContent>
                    <div className="flex items-center space-x-6 text-sm">
                      {meal.protein_g && (
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-red-500 rounded-full" />
                          <span className="text-gray-600 dark:text-gray-400">Protein: {meal.protein_g}g</span>
                        </div>
                      )}
                      {meal.carbs_g && (
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-blue-500 rounded-full" />
                          <span className="text-gray-600 dark:text-gray-400">Carbs: {meal.carbs_g}g</span>
                        </div>
                      )}
                      {meal.fat_g && (
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-green-500 rounded-full" />
                          <span className="text-gray-600 dark:text-gray-400">Fat: {meal.fat_g}g</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
