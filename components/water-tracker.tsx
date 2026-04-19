"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Droplets } from "lucide-react"

interface WaterTrackerProps {
  todayTotal: number
}

const quickAmounts = [250, 500, 750, 1000]
const dailyGoal = 2000 // 2 liters

export function WaterTracker({ todayTotal }: WaterTrackerProps) {
  const [customAmount, setCustomAmount] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const addWater = async (amount: number) => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) throw new Error("Not authenticated")

      const { error } = await supabase.from("water_intake").insert({
        user_id: user.id,
        amount_ml: amount,
        date: new Date().toISOString().split("T")[0],
      })

      if (error) throw error
      router.refresh()
    } catch (error) {
      console.error("Error adding water intake:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCustomAmount = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number.parseInt(customAmount)
    if (amount > 0) {
      await addWater(amount)
      setCustomAmount("")
    }
  }

  const progressPercentage = Math.min((todayTotal / dailyGoal) * 100, 100)
  const glassHeight = Math.min((todayTotal / dailyGoal) * 200, 200)

  return (
    <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Droplets className="w-5 h-5 text-cyan-600" />
          <span>Today's Hydration</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Animated Water Glass */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-24 h-64 mx-auto">
            {/* Glass container */}
            <div className="absolute inset-0 border-4 border-gray-300 dark:border-gray-600 rounded-b-3xl rounded-t-lg bg-transparent" />

            {/* Water fill with animation */}
            <div
              className="absolute bottom-0 left-1 right-1 bg-gradient-to-t from-cyan-400 to-blue-400 rounded-b-3xl transition-all duration-1000 ease-out"
              style={{ height: `${glassHeight}px` }}
            >
              {/* Water surface animation */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-cyan-300 to-blue-300 opacity-60 animate-pulse" />
            </div>

            {/* Glass shine effect */}
            <div className="absolute top-2 left-2 w-3 h-8 bg-white/30 rounded-full" />
          </div>

          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{todayTotal}ml</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {progressPercentage.toFixed(0)}% of daily goal ({dailyGoal}ml)
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-3 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Quick add buttons */}
        <div className="space-y-4">
          <Label className="text-sm font-medium">Quick Add</Label>
          <div className="grid grid-cols-2 gap-3">
            {quickAmounts.map((amount) => (
              <Button
                key={amount}
                variant="outline"
                onClick={() => addWater(amount)}
                disabled={isLoading}
                className="h-12 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 border-cyan-200 dark:border-cyan-800 hover:from-cyan-100 hover:to-blue-100 dark:hover:from-cyan-900/40 dark:hover:to-blue-900/40"
              >
                <Droplets className="w-4 h-4 mr-2 text-cyan-600" />
                {amount}ml
              </Button>
            ))}
          </div>
        </div>

        {/* Custom amount */}
        <form onSubmit={handleCustomAmount} className="space-y-3">
          <Label htmlFor="custom-amount" className="text-sm font-medium">
            Custom Amount
          </Label>
          <div className="flex space-x-2">
            <Input
              id="custom-amount"
              type="number"
              placeholder="Enter ml"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={isLoading || !customAmount}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </form>

        {/* Motivational message */}
        <div className="text-center p-4 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 rounded-lg">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {progressPercentage >= 100
              ? "🎉 Great job! You've reached your daily hydration goal!"
              : progressPercentage >= 75
                ? "💪 Almost there! Keep up the great work!"
                : progressPercentage >= 50
                  ? "👍 You're halfway to your goal!"
                  : "💧 Stay hydrated! Every sip counts!"}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
