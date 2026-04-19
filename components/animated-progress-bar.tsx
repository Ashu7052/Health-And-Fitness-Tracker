"use client"

import { useEffect, useState, useRef } from "react"
import { Progress } from "@/components/ui/progress"

interface AnimatedProgressBarProps {
  value: number
  max?: number
  duration?: number
  className?: string
  showValue?: boolean
  label?: string
}

export function AnimatedProgressBar({
  value,
  max = 100,
  duration = 1500,
  className = "",
  showValue = true,
  label,
}: AnimatedProgressBarProps) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)

  const percentage = Math.min((value / max) * 100, 100)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 },
    )

    if (progressRef.current) {
      observer.observe(progressRef.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    let startTime: number
    let animationFrame: number

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)

      // Easing function for smooth animation
      const easeOutCubic = 1 - Math.pow(1 - progress, 3)
      setAnimatedValue(easeOutCubic * percentage)

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }

    animationFrame = requestAnimationFrame(animate)

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [isVisible, percentage, duration])

  return (
    <div ref={progressRef} className={`space-y-2 ${className}`}>
      {label && (
        <div className="flex justify-between text-sm">
          <span>{label}</span>
          {showValue && <span>{Math.round(animatedValue)}%</span>}
        </div>
      )}
      <Progress value={animatedValue} className="animate-progress-fill transition-all duration-300" />
    </div>
  )
}
