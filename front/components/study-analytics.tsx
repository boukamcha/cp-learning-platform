"use client"

import { useState, useEffect } from "react"
import { Calendar, Clock, TrendingUp, Target, BookOpen, Award } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface StudyStats {
  totalTime: number // in seconds
  sessions: number
  topics: string[]
  averageSessionTime: number
  longestSession: number
  currentStreak: number
  weeklyGoal: number // in seconds
  weeklyProgress: number // in seconds
}

interface DailyStats {
  [date: string]: {
    totalTime: number
    sessions: number
    topics: string[]
  }
}

export function StudyAnalytics() {
  const [stats, setStats] = useState<StudyStats>({
    totalTime: 0,
    sessions: 0,
    topics: [],
    averageSessionTime: 0,
    longestSession: 0,
    currentStreak: 0,
    weeklyGoal: 7 * 60 * 60, // 7 hours per week
    weeklyProgress: 0,
  })

  const [dailyStats, setDailyStats] = useState<DailyStats>({})
  const [recentSessions, setRecentSessions] = useState<any[]>([])

  useEffect(() => {
    loadStudyData()
  }, [])

  const loadStudyData = () => {
    // Load daily stats
    const savedStats = JSON.parse(localStorage.getItem("study_stats") || "{}")
    setDailyStats(savedStats)

    // Load recent sessions
    const sessions = JSON.parse(localStorage.getItem("study_sessions") || "[]")
    setRecentSessions(sessions.slice(-10).reverse()) // Last 10 sessions

    // Calculate aggregate stats
    const allTopics = new Set<string>()
    let totalTime = 0
    let totalSessions = 0
    let longestSession = 0

    sessions.forEach((session: any) => {
      totalTime += session.duration
      totalSessions += 1
      allTopics.add(session.topic)
      longestSession = Math.max(longestSession, session.duration)
    })

    // Calculate weekly progress
    const weeklyProgress = calculateWeeklyProgress(savedStats)

    // Calculate streak
    const currentStreak = calculateStreak(savedStats)

    setStats({
      totalTime,
      sessions: totalSessions,
      topics: Array.from(allTopics),
      averageSessionTime: totalSessions > 0 ? totalTime / totalSessions : 0,
      longestSession,
      currentStreak,
      weeklyGoal: 7 * 60 * 60, // 7 hours
      weeklyProgress,
    })
  }

  const calculateWeeklyProgress = (dailyStats: DailyStats) => {
    const now = new Date()
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()))
    let weeklyTime = 0

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + i)
      const dateStr = date.toDateString()

      if (dailyStats[dateStr]) {
        weeklyTime += dailyStats[dateStr].totalTime
      }
    }

    return weeklyTime
  }

  const calculateStreak = (dailyStats: DailyStats) => {
    const dates = Object.keys(dailyStats).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
    let streak = 0
    const today = new Date().toDateString()

    // Check if studied today
    if (dailyStats[today] && dailyStats[today].totalTime > 0) {
      streak = 1

      // Count consecutive days backwards
      for (let i = 1; i < dates.length; i++) {
        const currentDate = new Date(dates[0])
        currentDate.setDate(currentDate.getDate() - i)
        const dateStr = currentDate.toDateString()

        if (dailyStats[dateStr] && dailyStats[dateStr].totalTime > 0) {
          streak++
        } else {
          break
        }
      }
    }

    return streak
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString()
    }
  }

  const weeklyProgressPercentage = (stats.weeklyProgress / stats.weeklyGoal) * 100

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Study Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">{formatTime(stats.totalTime)}</div>
            <p className="text-xs text-blue-600">{stats.sessions} sessions completed</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">{stats.currentStreak} days</div>
            <p className="text-xs text-green-600">Keep it up!</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Topics Studied</CardTitle>
            <BookOpen className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">{stats.topics.length}</div>
            <p className="text-xs text-purple-600">Different topics covered</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-50 to-orange-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Session</CardTitle>
            <Target className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">{formatTime(stats.averageSessionTime)}</div>
            <p className="text-xs text-orange-600">Average per session</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Progress */}
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-600" />
            Weekly Goal Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">This Week</span>
            <span className="text-sm text-muted-foreground">
              {formatTime(stats.weeklyProgress)} / {formatTime(stats.weeklyGoal)}
            </span>
          </div>
          <Progress value={Math.min(weeklyProgressPercentage, 100)} className="h-3" />
          <div className="text-center">
            {weeklyProgressPercentage >= 100 ? (
              <Badge className="bg-green-100 text-green-800">🎉 Weekly goal achieved!</Badge>
            ) : (
              <p className="text-sm text-muted-foreground">
                {formatTime(stats.weeklyGoal - stats.weeklyProgress)} remaining to reach your weekly goal
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="recent" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="recent">Recent Sessions</TabsTrigger>
          <TabsTrigger value="daily">Daily Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="recent" className="space-y-4">
          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Recent Study Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {recentSessions.length > 0 ? (
                <div className="space-y-3">
                  {recentSessions.map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <div className="font-medium">{session.topic}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(session.startTime)} • {formatTime(session.duration)}
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {session.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No study sessions recorded yet</p>
                  <p className="text-sm">Start a study session to see your progress here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="daily" className="space-y-4">
          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Daily Study Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(dailyStats).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(dailyStats)
                    .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
                    .slice(0, 7)
                    .map(([date, data]) => (
                      <div key={date} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <div className="font-medium">{formatDate(date)}</div>
                          <div className="text-sm text-muted-foreground">
                            {data.sessions} sessions • {data.topics.length} topics
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{formatTime(data.totalTime)}</div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No daily data available yet</p>
                  <p className="text-sm">Complete some study sessions to see daily breakdowns</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
