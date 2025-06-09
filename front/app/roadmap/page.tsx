"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Star,
  Trophy,
  Zap,
  BookOpen,
  Clock,
  AlertTriangle,
  Check,
  Rocket,
  ExternalLink,
  X,
  RefreshCw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// TODO: Replace with your backend data structure
interface Topic {
  id: string
  title: string
  description: string
  level: number
  levelTitle: string
  estimatedHours: number
  problems: Problem[]
  resources: Resource[]
  progress: number // 0-100
  isCompleted: boolean
  isUnlocked: boolean
}

interface Problem {
  id: string
  title: string
  platform: string
  difficulty: string
  url: string
  isCompleted: boolean
}

interface Resource {
  title: string
  type: string
  url: string
}

interface RoadmapLevel {
  level: number
  title: string
  description: string
  emoji: string
  topics: Topic[]
}

export default function RoadmapPage() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [animatedNodes, setAnimatedNodes] = useState<Set<string>>(new Set())
  const [roadmapData, setRoadmapData] = useState<RoadmapLevel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
  fetchRoadmapData()

  const handleMouseMove = (e: MouseEvent) => {
    setMousePosition({
      x: (e.clientX / window.innerWidth) * 100,
      y: (e.clientY / window.innerHeight) * 100,
    })
  }

  window.addEventListener("mousemove", handleMouseMove)
  return () => {
    window.removeEventListener("mousemove", handleMouseMove)
  }
}, [])

  const fetchRoadmapData = async () => {
  try {
    setIsLoading(true)
    const response = await fetch("http://localhost:3000/roadmap", {
      credentials: 'include',
    })
    console.log(response)
    if (!response.ok) {
      throw new Error('Failed to fetch roadmap data')
    }

    const  data = await response.json()
    setRoadmapData(data)

    setTimeout(() => {
      data.forEach((level, levelIndex) => {
        level.topics.forEach((topic, topicIndex) => {
          setTimeout(() => {
            setAnimatedNodes((prev) => new Set([...prev, topic.id]))
          }, levelIndex * 500 + topicIndex * 200)
        })
      })
    }, 1000)
  } catch (error) {
    console.error("Failed to fetch roadmap data:", error)
  } finally {
    setIsLoading(false)
  }
}

  const syncWithCodeforces = async () => {
    try {
      setIsSyncing(true)

      
      const response = await fetch("http://localhost:3000/progress/sync-codeforces", {
        method: "POST",
        credentials: 'include',
      })
      const result = await response.json()
      console.log("Sync result:", result)
      //
      // Expected response:
      // {
      //   success: boolean,
      //   message: string,
      //   updatedProblems: number,
      //   newXp: number
      // }
      //
      if (result.success) {
         await fetchRoadmapData()
      }
    } catch (error) {
      console.error("Sync failed:", error)
    } finally {
      setIsSyncing(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-400/20 text-green-300 border-green-400/30"
      case "medium":
        return "bg-yellow-400/20 text-yellow-300 border-yellow-400/30"
      case "hard":
        return "bg-red-400/20 text-red-300 border-red-400/30"
      default:
        return "bg-gray-400/20 text-gray-300 border-gray-400/30"
    }
  }

  const getResourceTypeColor = (type: string) => {
    switch (type) {
      case "article":
        return "bg-blue-400/20 text-blue-300 border-blue-400/30"
      case "video":
        return "bg-purple-400/20 text-purple-300 border-purple-400/30"
      case "interactive":
        return "bg-green-400/20 text-green-300 border-green-400/30"
      case "book":
        return "bg-orange-400/20 text-orange-300 border-orange-400/30"
      case "course":
        return "bg-pink-400/20 text-pink-300 border-pink-400/30"
      default:
        return "bg-gray-400/20 text-gray-300 border-gray-400/30"
    }
  }

  const getTopicGlow = (progress: number) => {
    if (progress === 100) return "shadow-[0_0_30px_rgba(34,197,94,0.6)]"
    if (progress > 50) return "shadow-[0_0_20px_rgba(59,130,246,0.4)]"
    if (progress > 0) return "shadow-[0_0_15px_rgba(168,85,247,0.3)]"
    return "shadow-[0_0_10px_rgba(148,163,184,0.2)]"
  }

  const totalSolvedProblems = roadmapData.reduce(
    (sum, level) =>
      sum + level.topics.reduce((sum, topic) => sum + topic.problems.filter((p) => p.isCompleted).length, 0),
    0,
  )
  const totalProblems = roadmapData.reduce(
    (sum, level) => sum + level.topics.reduce((sum, topic) => sum + topic.problems.length, 0),
    0,
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading your learning journey...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Space Background */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Stars */}
          {Array.from({ length: 200 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
              }}
            />
          ))}

          {/* Floating Particles */}
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={`particle-${i}`}
              className="absolute w-2 h-2 bg-blue-400/30 rounded-full animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
                transform: `translate(${(mousePosition.x - 50) * 0.1}px, ${(mousePosition.y - 50) * 0.1}px)`,
              }}
            />
          ))}

          {/* Nebula Effect */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(147, 51, 234, 0.3) 0%, transparent 50%)`,
            }}
          />
        </div>

        {/* Header */}
        <div className="sticky top-0 z-40 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-xl">
          <div className="container mx-auto flex h-16 items-center justify-between px-4 max-w-7xl">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-slate-800">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-blue-400" />
                  Space Learning Odyssey
                </h1>
                <p className="text-sm text-slate-400">Navigate through the cosmos of competitive programming</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={syncWithCodeforces}
                disabled={isSyncing}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Sync Progress
                  </>
                )}
              </Button>
              <div className="text-right">
                <div className="text-sm font-medium text-slate-300">Mission Progress</div>
                <div className="text-xs text-slate-400">
                  {totalSolvedProblems} / {totalProblems} challenges completed
                </div>
              </div>
              <div className="relative">
                <Progress value={(totalSolvedProblems / totalProblems) * 100} className="w-24 h-2 bg-slate-800" />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-50 animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
          {/* Mission Control Panel */}
          <Card className="mb-8 border-slate-700/50 bg-slate-800/50 backdrop-blur-xl text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Trophy className="h-6 w-6 text-yellow-400" />
                Cosmic Programming Journey
              </CardTitle>
              <CardDescription className="text-slate-300">
                Embark on an interstellar voyage through the universe of competitive programming
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <Badge className="bg-green-400/20 text-green-300 border-green-400/30">Easy</Badge>
                  <span className="text-sm text-slate-300">Asteroid Belt</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">Medium</Badge>
                  <span className="text-sm text-slate-300">Solar System</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <Badge className="bg-red-400/20 text-red-300 border-red-400/30">Hard</Badge>
                  <span className="text-sm text-slate-300">Black Hole</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <Check className="h-4 w-4 text-blue-400" />
                  <span className="text-sm text-slate-300">Auto-Synced</span>
                </div>
              </div>
              <p className="text-sm text-slate-400">
                Navigate through cosmic levels to master competitive programming. Progress automatically syncs with your
                Codeforces submissions.
              </p>
            </CardContent>
          </Card>

          {/* Space Levels */}
          <div className="space-y-32">
            {roadmapData.map((level, levelIndex) => (
              <div key={level.level} className="relative">
                {/* Level Header */}
                <div className="flex items-center justify-center mb-16 relative z-10">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 rounded-full blur-xl opacity-50 animate-pulse" />
                    <div className="relative flex items-center gap-4 rounded-full bg-slate-800/80 backdrop-blur-xl px-8 py-4 border border-slate-600/50">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xl font-bold shadow-lg">
                        {level.level}
                      </div>
                      <div className="text-center">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                          {level.emoji} {level.title}
                        </h2>
                        <p className="text-sm text-slate-300">{level.description}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Topics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-12 lg:gap-16">
                  {level.topics.map((topic, topicIndex) => (
                    <div
                      key={topic.id}
                      className={cn(
                        "transition-all duration-1000 transform",
                        animatedNodes.has(topic.id)
                          ? "translate-y-0 opacity-100 scale-100"
                          : "translate-y-16 opacity-0 scale-75",
                      )}
                      style={{
                        transitionDelay: `${topicIndex * 200}ms`,
                      }}
                    >
                      <div className="relative group">
                        {/* Planet Glow */}
                        <div
                          className={cn(
                            "absolute inset-0 rounded-2xl blur-xl transition-all duration-500",
                            getTopicGlow(topic.progress),
                          )}
                        />

                        {/* Planet Surface */}
                        <Card
                          className={cn(
                            "relative w-full cursor-pointer transition-all duration-500 hover:scale-105 border-slate-600/50 backdrop-blur-xl",
                            topic.progress === 100
                              ? "bg-gradient-to-br from-green-900/50 to-emerald-800/50 border-green-500/50"
                              : topic.progress > 50
                                ? "bg-gradient-to-br from-blue-900/50 to-cyan-800/50 border-blue-500/50"
                                : topic.progress > 0
                                  ? "bg-gradient-to-br from-purple-900/50 to-violet-800/50 border-purple-500/50"
                                  : "bg-gradient-to-br from-slate-900/50 to-slate-800/50 border-slate-600/50",
                            "hover:shadow-2xl group-hover:shadow-[0_0_50px_rgba(59,130,246,0.5)]",
                            !topic.isUnlocked && "opacity-50 cursor-not-allowed",
                          )}
                          onClick={() => {
                            if (topic.isUnlocked) {
                              setSelectedTopic(topic)
                            }
                          }}
                        >
                          <CardHeader className="pb-2">
                            <CardTitle className="text-lg text-white flex items-center gap-2">
                              {topic.isCompleted && <CheckCircle2 className="h-5 w-5 text-green-400" />}
                              {topic.progress > 0 && !topic.isCompleted && (
                                <Circle className="h-5 w-5 text-blue-400 animate-pulse" />
                              )}
                              {topic.progress === 0 && <Circle className="h-5 w-5 text-slate-400" />}
                              {topic.title}
                            </CardTitle>
                            <CardDescription className="line-clamp-2 text-slate-300">
                              {topic.description}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pb-2">
                            <div className="flex items-center justify-between text-sm mb-3 text-slate-400">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-cyan-400" />
                                <span>{topic.estimatedHours}h</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3 text-purple-400" />
                                <span>{topic.resources.length}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Zap className="h-3 w-3 text-amber-400" />
                                <span>{topic.problems.length}</span>
                              </div>
                            </div>
                            <div className="relative">
                              <Progress value={topic.progress} className="h-2 bg-slate-700" />
                              <div
                                className="absolute inset-0 rounded-full opacity-60 animate-pulse"
                                style={{
                                  background:
                                    topic.progress === 100
                                      ? "linear-gradient(to right, #10b981, #059669)"
                                      : topic.progress > 50
                                        ? "linear-gradient(to right, #3b82f6, #1d4ed8)"
                                        : "linear-gradient(to right, #8b5cf6, #7c3aed)",
                                }}
                              />
                            </div>
                          </CardContent>
                          <CardFooter>
                            <div className="flex items-center justify-between w-full text-slate-300">
                              <div className="text-xs">{Math.round(topic.progress)}% mastered</div>
                              <Star
                                className={cn("h-4 w-4", topic.isCompleted ? "text-yellow-400" : "text-slate-500")}
                              />
                            </div>
                          </CardFooter>

                          {/* Orbital Rings */}
                          <div
                            className="absolute inset-0 rounded-2xl border border-slate-500/20 animate-spin"
                            style={{ animationDuration: "20s" }}
                          />
                          <div
                            className="absolute inset-2 rounded-2xl border border-slate-400/10 animate-spin"
                            style={{ animationDuration: "15s", animationDirection: "reverse" }}
                          />
                        </Card>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Detail Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl bg-slate-900 shadow-2xl border border-slate-600/50">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700/50 bg-slate-900 p-6">
              <div>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Star className="h-6 w-6 text-yellow-400" />
                  {selectedTopic.title}
                </h3>
                <p className="text-sm text-slate-400">
                  Sector {selectedTopic.level}: {selectedTopic.levelTitle}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedTopic(null)}
                className="text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="mb-6">
                <h4 className="text-lg font-semibold mb-2 text-white">Mission Briefing</h4>
                <p className="text-slate-300">{selectedTopic.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <div className="flex items-center gap-1 text-sm text-slate-400 bg-slate-800/50 px-3 py-1 rounded-full">
                    <Clock className="h-4 w-4 text-cyan-400" />
                    <span>Duration: {selectedTopic.estimatedHours} hours</span>
                  </div>
                </div>
              </div>

              <Tabs defaultValue="problems" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 border border-slate-700/50">
                  <TabsTrigger
                    value="problems"
                    className="text-slate-300 data-[state=active]:text-white data-[state=active]:bg-slate-700"
                  >
                    Challenges ({selectedTopic.problems.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value="resources"
                    className="text-slate-300 data-[state=active]:text-white data-[state=active]:bg-slate-700"
                  >
                    Resources ({selectedTopic.resources.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="problems" className="mt-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="font-semibold text-white">Practice Problems</h4>
                    <div className="relative">
                      <Progress value={selectedTopic.progress} className="w-32 h-2 bg-slate-800" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedTopic.problems.map((problem) => (
                      <div
                        key={problem.id}
                        className={cn(
                          "flex items-center justify-between rounded-lg border p-4 transition-all duration-300",
                          problem.isCompleted
                            ? "border-green-500/50 bg-green-900/20"
                            : "border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/50",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center">
                            {problem.isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 text-green-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className={cn("font-medium text-white", problem.isCompleted && "text-green-300")}>
                              {problem.title}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={getDifficultyColor(problem.difficulty)}>{problem.difficulty}</Badge>
                              <span className="text-xs text-slate-400">{problem.platform}</span>
                              {problem.isCompleted && (
                                <Badge className="bg-green-400/20 text-green-300 border-green-400/30">✓ Solved</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        {problem.url && (
                          <Link href={problem.url} target="_blank" rel="noopener noreferrer">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
                            >
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Solve
                            </Button>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="resources" className="mt-4">
                  <h4 className="font-semibold mb-4 text-white">Learning Resources</h4>
                  <div className="space-y-3">
                    {selectedTopic.resources.map((resource, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-slate-700/50 p-4 bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-300"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700/50">
                            {resource.type === "article" && <BookOpen className="h-5 w-5 text-blue-400" />}
                            {resource.type === "video" && <Zap className="h-5 w-5 text-purple-400" />}
                            {resource.type === "interactive" && <Star className="h-5 w-5 text-amber-400" />}
                            {resource.type === "book" && <BookOpen className="h-5 w-5 text-orange-400" />}
                            {resource.type === "course" && <AlertTriangle className="h-5 w-5 text-pink-400" />}
                          </div>
                          <div>
                            <div className="font-medium text-white">{resource.title}</div>
                            <Badge className={getResourceTypeColor(resource.type)}>{resource.type}</Badge>
                          </div>
                        </div>
                        {resource.url && (
                          <Link href={resource.url} target="_blank" rel="noopener noreferrer">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
                            >
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Access
                            </Button>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      )}

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-10px) rotate(1deg); }
          66% { transform: translateY(5px) rotate(-1deg); }
        }
      `}</style>
    </>
  )
}
