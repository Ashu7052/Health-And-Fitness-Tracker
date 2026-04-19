"use client"

import { useEffect, useRef, type ReactNode } from "react"

interface ScrollRevealProps {
  children: ReactNode
  delay?: number
  className?: string
  animation?: "fade-up" | "slide-left" | "slide-right" | "zoom-in" | "rotate-in"
}

export function ScrollReveal({ children, delay = 0, className = "", animation = "fade-up" }: ScrollRevealProps) {
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            if (elementRef.current) {
              elementRef.current.classList.add("revealed")

              // Add specific animation class
              switch (animation) {
                case "fade-up":
                  elementRef.current.classList.add("animate-fade-in-up")
                  break
                case "slide-left":
                  elementRef.current.classList.add("animate-slide-in-left")
                  break
                case "slide-right":
                  elementRef.current.classList.add("animate-slide-in-right")
                  break
                case "zoom-in":
                  elementRef.current.classList.add("animate-zoom-in")
                  break
                case "rotate-in":
                  elementRef.current.classList.add("animate-rotate-in")
                  break
              }
            }
          }, delay)
        }
      },
      { threshold: 0.1 },
    )

    if (elementRef.current) {
      observer.observe(elementRef.current)
    }

    return () => observer.disconnect()
  }, [delay, animation])

  return (
    <div ref={elementRef} className={`scroll-reveal ${className}`}>
      {children}
    </div>
  )
}
