"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Clock, ExternalLink } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"

export function StudyTimeWidget() {
  const [todayTime, setTodayTime] = useState(0)
  const [weeklyTime, setWeeklyTime] = useState(0)
  const [currentStreak, setCurrentStreak] = useState(0)
  const [weeklyGoal] = useState(7 * 60 * 60) // 7 hours in seconds

  useEffect(() => {
    loadStudyData()
  }, [])

  const loadStudyData = () => {
    const savedStats = JSON.parse(localStorage.getItem("study_stats") || "{}")
    const today = new Date().toDateString()

    // Today's time
    const todayStats = savedStats[today]
    setTodayTime(todayStats?.totalTime || 0)

    // Weekly time
    const now = new Date()
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()))
    let weeklyTotal = 0

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + i)
      const dateStr = date.toDateString()

      if (savedStats[dateStr]) {
        weeklyTotal += savedStats[dateStr].totalTime
      }
    }
    setWeeklyTime(weeklyTotal)

    // Calculate streak
    const dates = Object.keys(savedStats).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
    let streak = 0

    if (savedStats[today] && savedStats[today].totalTime > 0) {
      streak = 1

      for (let i = 1; i < dates.length; i++) {
        const currentDate = new Date(dates[0])
        currentDate.setDate(currentDate.getDate() - i)
        const dateStr = currentDate.toDateString()

        if (savedStats[dateStr] && savedStats[dateStr].totalTime > 0) {
          streak++
        } else {
          break
        }
      }
    }
    setCurrentStreak(streak)
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const weeklyProgress = (weeklyTime / weeklyGoal) * 100

  return (
    <Card className="border-0 bg-gradient-to-br from-blue-50 to-purple-100">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5 text-blue-600" />
          Study Time
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-blue-600">{formatTime(todayTime)}</div>
            <div className="text-xs text-blue-700">Today</div>
          </div>
          <div>
            <div className="text-lg font-bold text-purple-600">{currentStreak}</div>
            <div className="text-xs text-purple-700">Day Streak</div>
          </div>
          <div>
            <div className="text-lg font-bold text-green-600">{formatTime(weeklyTime)}</div>
            <div className="text-xs text-green-700">This Week</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Weekly Goal</span>
            <span className="text-muted-foreground">{Math.round(weeklyProgress)}%</span>
          </div>
          <Progress value={Math.min(weeklyProgress, 100)} className="h-2" />
        </div>

        <Link href="/study-tracker">
          <Button variant="outline" size="sm" className="w-full">
            <ExternalLink className="mr-2 h-3 w-3" />
            View Detailed Analytics
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
