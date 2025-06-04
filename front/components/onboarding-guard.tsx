"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface OnboardingGuardProps {
  children: React.ReactNode
}

export function OnboardingGuard({ children }: OnboardingGuardProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const checkOnboardingStatus = () => {
      try {
        const completed = localStorage.getItem("onboarding_completed")
        const isCompleted = completed === "true"

        setHasCompletedOnboarding(isCompleted)

        // If user hasn't completed onboarding, redirect them
        if (!isCompleted) {
          router.push("/onboarding")
        }
      } catch (error) {
        console.error("Error checking onboarding status:", error)
        // If there's an error, assume onboarding is needed
        router.push("/onboarding")
      } finally {
        setIsLoading(false)
      }
    }

    checkOnboardingStatus()
  }, [router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!hasCompletedOnboarding) {
    return null // Will redirect to onboarding
  }

  return <>{children}</>
}
