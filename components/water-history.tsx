"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trash2, Droplets, TrendingUp } from "lucide-react"

interface WaterEntry {
  id: string
  amount_ml: number
  date: string
  created_at: string
}

interface WaterHistoryProps {
  waterHistory: WaterEntry[]
}

export function WaterHistory({ waterHistory }: WaterHistoryProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const handleDelete = async (entryId: string) => {
    setDeletingId(entryId)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("water_intake").delete().eq("id", entryId)

      if (error) throw error
      router.refresh()
    } catch (error) {
      console.error("Error deleting water entry:", error)
    } finally {
      setDeletingId(null)
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    }
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  }

  // Group entries by date
  const groupedEntries = waterHistory.reduce(
    (acc, entry) => {
      const date = entry.date
      if (!acc[date]) {
        acc[date] = []
      }
      acc[date].push(entry)
      return acc
    },
    {} as Record<string, WaterEntry[]>,
  )

  // Calculate daily totals and stats
  const dailyTotals = Object.entries(groupedEntries).map(([date, entries]) => ({
    date,
    total: entries.reduce((sum, entry) => sum + entry.amount_ml, 0),
    entries: entries.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
  }))

  const averageDaily =
    dailyTotals.length > 0 ? dailyTotals.reduce((sum, day) => sum + day.total, 0) / dailyTotals.length : 0

  if (waterHistory.length === 0) {
    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mb-4">
            <Droplets className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">No water intake logged</h3>
          <p className="text-gray-600 dark:text-gray-400 text-center">
            Start tracking your hydration to see your progress here!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <span>Hydration History</span>
        </CardTitle>
        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
          <span>7-day average: {Math.round(averageDaily)}ml</span>
          <Badge variant="outline" className="text-cyan-600 border-cyan-200 dark:border-cyan-800">
            {dailyTotals.length} days tracked
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6 max-h-96 overflow-y-auto">
          {dailyTotals.map(({ date, total, entries }) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">{formatDate(date)}</h4>
                <div className="flex items-center space-x-2">
                  <Droplets className="w-4 h-4 text-cyan-600" />
                  <span className="font-semibold text-cyan-600 dark:text-cyan-400">{total}ml</span>
                </div>
              </div>
              <div className="space-y-2 pl-4 border-l-2 border-cyan-200 dark:border-cyan-800">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-cyan-500 rounded-full" />
                      <span className="text-sm font-medium">{entry.amount_ml}ml</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{formatTime(entry.created_at)}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(entry.id)}
                      disabled={deletingId === entry.id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 h-8 w-8 p-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
