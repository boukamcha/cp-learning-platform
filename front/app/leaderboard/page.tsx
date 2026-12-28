"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Trophy, Medal, Crown, Star, TrendingUp, Users, Zap } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getLeaderboard, type Leaderboard, type LeaderboardUser, type Timeframe } from "@/lib/api"

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null)
  const [hasError, setHasError] = useState(false)
  const [timeframe, setTimeframe] = useState<Timeframe>("all-time")

  useEffect(() => {
    // Ignore a slow answer for a tab the user has already left
    let isCurrent = true
    setHasError(false)
    getLeaderboard(timeframe)
      .then((data) => isCurrent && setLeaderboard(data))
      .catch((error) => {
        console.error("Failed to fetch leaderboard data:", error)
        if (isCurrent) setHasError(true)
      })
    return () => {
      isCurrent = false
    }
  }, [timeframe])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 3:
        return <Medal className="h-6 w-6 text-amber-600" />
      default:
        return <span className="text-lg font-bold text-slate-600">#{rank}</span>
    }
  }

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white"
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500 text-white"
      case 3:
        return "bg-gradient-to-r from-amber-400 to-amber-600 text-white"
      default:
        return "bg-slate-100 text-slate-700"
    }
  }

  const getXpForTimeframe = (user: LeaderboardUser) => {
    switch (timeframe) {
      case "weekly":
        return user.weeklyXp
      case "monthly":
        return user.monthlyXp
      default:
        return user.xp
    }
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <p className="mb-2">The leaderboard could not be loaded.</p>
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  if (!leaderboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  const { users: leaderboardData, currentUser, totals } = leaderboard

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                <Trophy className="h-8 w-8 text-yellow-500" />
                Leaderboard
              </h1>
              <p className="text-muted-foreground">See how you rank among fellow competitive programmers</p>
            </div>
          </div>
        </div>

        {/* Current User Position */}
        {currentUser && (
          <Card className="mb-8 border-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Your Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full ${getRankBadgeColor(currentUser.rank)}`}
                    >
                      {getRankIcon(currentUser.rank)}
                    </div>
                    <Avatar className="h-12 w-12">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{currentUser.name}</h3>
                    <p className="text-blue-100">@{currentUser.codeforcesHandle}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{getXpForTimeframe(currentUser).toLocaleString()} XP</div>
                  <div className="text-blue-100">Level {currentUser.level}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={timeframe} onValueChange={(value) => setTimeframe(value as Timeframe)} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all-time">All Time</TabsTrigger>
            <TabsTrigger value="monthly">This Month</TabsTrigger>
            <TabsTrigger value="weekly">This Week</TabsTrigger>
          </TabsList>

          <TabsContent value={timeframe} className="space-y-6">
            {/* Top 3 Podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {leaderboardData.slice(0, 3).map((user, index) => (
                <Card
                  key={user.id}
                  className={`border-0 ${index === 0 ? "bg-gradient-to-br from-yellow-50 to-yellow-100 order-2 md:order-1" : index === 1 ? "bg-gradient-to-br from-gray-50 to-gray-100 order-1 md:order-2" : "bg-gradient-to-br from-amber-50 to-amber-100 order-3"}`}
                >
                  <CardHeader className="text-center pb-2">
                    <div className="flex justify-center mb-2">{getRankIcon(user.rank)}</div>
                    <Avatar className="h-16 w-16 mx-auto mb-2">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback className="text-lg">{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <CardTitle className="text-lg">{user.name}</CardTitle>
                    <CardDescription>@{user.codeforcesHandle}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center space-y-2">
                    <div className="text-2xl font-bold text-blue-600">{getXpForTimeframe(user).toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">XP</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <div className="font-medium">{user.problemsSolved}</div>
                        <div className="text-muted-foreground">Problems</div>
                      </div>
                      <div>
                        <div className="font-medium">{user.studyStreak}</div>
                        <div className="text-muted-foreground">Day Streak</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Full Leaderboard */}
            <Card className="border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Rankings
                </CardTitle>
                <CardDescription>
                  {timeframe === "all-time"
                    ? "All-time XP rankings"
                    : timeframe === "monthly"
                      ? "XP earned this month"
                      : "XP earned this week"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboardData.map((user, index) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-white/80 hover:bg-white/90 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full ${getRankBadgeColor(user.rank)}`}
                        >
                          {user.rank <= 3 ? getRankIcon(user.rank) : <span className="font-bold">#{user.rank}</span>}
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="/placeholder.svg" />
                          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            @{user.codeforcesHandle}
                            {user.codeforcesRating && (
                              <Badge variant="outline" className="text-xs">
                                CF: {user.codeforcesRating}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right hidden sm:block">
                          <div className="text-sm text-muted-foreground">Level {user.level}</div>
                          <div className="text-xs text-muted-foreground">{user.topicsCompleted} topics</div>
                        </div>
                        <div className="text-right hidden md:block">
                          <div className="text-sm text-muted-foreground">{user.problemsSolved} problems</div>
                          <div className="text-xs text-muted-foreground">{user.studyStreak} day streak</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-blue-600">
                            {getXpForTimeframe(user).toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">XP</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.users.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Registered learners</p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.problemsSolved.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Across all learners</p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Learners</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.activeThisWeek.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Active this week</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
