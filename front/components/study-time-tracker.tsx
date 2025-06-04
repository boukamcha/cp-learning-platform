"use client"

import { useState, useEffect, useRef } from "react"
import { Play, Pause, Square, Clock, BookOpen, Target } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface StudySession {
  id: string
  topic: string
  startTime: Date
  endTime?: Date
  duration: number // in seconds
  type: "learning" | "practice" | "review"
  completed: boolean
}

interface StudyTimeTrackerProps {
  topic?: string
  type?: "learning" | "practice" | "review"
  onSessionComplete?: (session: StudySession) => void
}

export function StudyTimeTracker({
  topic = "Current Topic",
  type = "learning",
  onSessionComplete,
}: StudyTimeTrackerProps) {
  const [isActive, setIsActive] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [time, setTime] = useState(0) // in seconds
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Load any existing session from localStorage
  useEffect(() => {
    const savedSession = localStorage.getItem("current_study_session")
    if (savedSession) {
      const session = JSON.parse(savedSession)
      const now = new Date()
      const startTime = new Date(session.startTime)
      const elapsedTime = Math.floor((now.getTime() - startTime.getTime()) / 1000)

      setTime(elapsedTime)
      setSessionStartTime(startTime)
      setIsActive(true)
      setIsPaused(false)
    }
  }, [])

  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTime((time) => time + 1)
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isActive, isPaused])

  const startSession = () => {
    const now = new Date()
    setSessionStartTime(now)
    setIsActive(true)
    setIsPaused(false)
    setTime(0)

    // Save session to localStorage
    const session = {
      topic,
      type,
      startTime: now.toISOString(),
    }
    localStorage.setItem("current_study_session", JSON.stringify(session))
  }

  const pauseSession = () => {
    setIsPaused(!isPaused)
  }

  const stopSession = () => {
    if (sessionStartTime) {
      const session: StudySession = {
        id: Date.now().toString(),
        topic,
        startTime: sessionStartTime,
        endTime: new Date(),
        duration: time,
        type,
        completed: true,
      }

      // Save completed session
      const existingSessions = JSON.parse(localStorage.getItem("study_sessions") || "[]")
      existingSessions.push(session)
      localStorage.setItem("study_sessions", JSON.stringify(existingSessions))

      // Clear current session
      localStorage.removeItem("current_study_session")

      // Update daily/weekly stats
      updateStudyStats(session)

      // Callback
      onSessionComplete?.(session)
    }

    setIsActive(false)
    setIsPaused(false)
    setTime(0)
    setSessionStartTime(null)
  }

  const updateStudyStats = (session: StudySession) => {
    const today = new Date().toDateString()
    const stats = JSON.parse(localStorage.getItem("study_stats") || "{}")

    if (!stats[today]) {
      stats[today] = {
        totalTime: 0,
        sessions: 0,
        topics: new Set(),
      }
    }

    stats[today].totalTime += session.duration
    stats[today].sessions += 1
    stats[today].topics.add(session.topic)

    // Convert Set to Array for JSON storage
    stats[today].topics = Array.from(stats[today].topics)

    localStorage.setItem("study_stats", JSON.stringify(stats))
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "learning":
        return "bg-blue-100 text-blue-800"
      case "practice":
        return "bg-green-100 text-green-800"
      case "review":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "learning":
        return <BookOpen className="h-4 w-4" />
      case "practice":
        return <Target className="h-4 w-4" />
      case "review":
        return <Clock className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  return (
    <Card className="border-0 bg-white/60 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            Study Timer
          </CardTitle>
          <Badge className={getTypeColor(type)} variant="secondary">
            {getTypeIcon(type)}
            <span className="ml-1 capitalize">{type}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{formatTime(time)}</div>
          <p className="text-sm text-muted-foreground">{topic}</p>
          {isActive && (
            <div className="flex items-center justify-center gap-2 mt-2">
              <div
                className={`h-2 w-2 rounded-full ${isPaused ? "bg-yellow-500" : "bg-green-500 animate-pulse"}`}
              ></div>
              <span className="text-xs text-muted-foreground">{isPaused ? "Paused" : "Recording..."}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-center">
          {!isActive ? (
            <Button
              onClick={startSession}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              <Play className="h-4 w-4" />
              Start Session
            </Button>
          ) : (
            <>
              <Button onClick={pauseSession} variant="outline" className="flex items-center gap-2">
                <Pause className="h-4 w-4" />
                {isPaused ? "Resume" : "Pause"}
              </Button>
              <Button onClick={stopSession} variant="destructive" className="flex items-center gap-2">
                <Square className="h-4 w-4" />
                Stop & Save
              </Button>
            </>
          )}
        </div>

        {time > 0 && (
          <div className="text-center text-xs text-muted-foreground">
            Session will be automatically saved to your study history
          </div>
        )}
      </CardContent>
    </Card>
  )
}
