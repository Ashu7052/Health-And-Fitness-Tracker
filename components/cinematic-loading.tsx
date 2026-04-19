"use client"

import { Card, CardContent } from "@/components/ui/card"

interface CinematicLoadingProps {
  items?: number
  className?: string
}

export function CinematicLoading({ items = 3, className = "" }: CinematicLoadingProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      {[...Array(items)].map((_, i) => (
        <Card key={i} className="elite-card-interactive animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="skeleton-cinematic h-12 w-12 rounded-full"></div>
                <div className="space-y-2 flex-1">
                  <div className="skeleton-cinematic h-4 w-3/4 rounded"></div>
                  <div className="skeleton-cinematic h-3 w-1/2 rounded"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="skeleton-cinematic h-3 w-full rounded"></div>
                <div className="skeleton-cinematic h-3 w-5/6 rounded"></div>
                <div className="skeleton-cinematic h-3 w-4/6 rounded"></div>
              </div>
              <div className="flex space-x-2">
                <div className="skeleton-cinematic h-8 w-20 rounded"></div>
                <div className="skeleton-cinematic h-8 w-16 rounded"></div>
                <div className="skeleton-cinematic h-8 w-24 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
