"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Circle, Star, Trophy, Zap, BookOpen, Clock, AlertTriangle, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { cpRoadmap, type Topic } from "@/data/roadmap"

export default function RoadmapPage() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [animatedNodes, setAnimatedNodes] = useState<Set<string>>(new Set())
  const [completedProblems, setCompletedProblems] = useState<Record<string, boolean>>({})

  useEffect(() => {
    // Animate nodes on load
    const timer = setTimeout(() => {
      cpRoadmap.forEach((level) => {
        level.topics.forEach((topic, index) => {
          setTimeout(() => {
            setAnimatedNodes((prev) => new Set([...prev, topic.id]))
          }, index * 100)
        })
      })
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const toggleProblemCompletion = (problemId: string) => {
    setCompletedProblems((prev) => ({
      ...prev,
      [problemId]: !prev[problemId],
    }))
  }

  const getTopicProgress = (topic: Topic) => {
    const totalProblems = topic.problems.length
    if (totalProblems === 0) return 0

    const completed = topic.problems.filter((problem) => completedProblems[problem.id]).length
    return (completed / totalProblems) * 100
  }

  const getLevelProgress = (level: number) => {
    const levelTopics = cpRoadmap.find((l) => l.level === level)?.topics || []
    const totalProblems = levelTopics.reduce((sum, topic) => sum + topic.problems.length, 0)
    if (totalProblems === 0) return 0

    const completed = levelTopics.reduce(
      (sum, topic) => sum + topic.problems.filter((problem) => completedProblems[problem.id]).length,
      0,
    )
    return (completed / totalProblems) * 100
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getResourceTypeColor = (type: string) => {
    switch (type) {
      case "article":
        return "bg-blue-100 text-blue-800"
      case "video":
        return "bg-purple-100 text-purple-800"
      case "interactive":
        return "bg-green-100 text-green-800"
      case "book":
        return "bg-orange-100 text-orange-800"
      case "course":
        return "bg-pink-100 text-pink-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 max-w-7xl">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Learning Roadmap</h1>
              <p className="text-sm text-muted-foreground">Your structured path to CP mastery</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium">Overall Progress</div>
              <div className="text-xs text-muted-foreground">
                {Object.values(completedProblems).filter(Boolean).length} problems completed
              </div>
            </div>
            <Progress
              value={
                (Object.values(completedProblems).filter(Boolean).length /
                  cpRoadmap.reduce(
                    (sum, level) => sum + level.topics.reduce((sum, topic) => sum + topic.problems.length, 0),
                    0,
                  )) *
                100
              }
              className="w-24"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Legend */}
        <Card className="mb-8 border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Competitive Programming Roadmap
            </CardTitle>
            <CardDescription>A comprehensive learning path from fundamentals to advanced topics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Badge className="bg-green-100 text-green-800">Easy</Badge>
                <span className="text-sm">Beginner-friendly problems</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                <span className="text-sm">Intermediate difficulty</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-red-100 text-red-800">Hard</Badge>
                <span className="text-sm">Challenging problems</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-sm">Track your progress</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Complete topics in order to build a strong foundation. Each topic includes curated problems and resources.
            </p>
          </CardContent>
        </Card>

        {/* Roadmap Levels */}
        <div className="space-y-12">
          {cpRoadmap.map((level) => (
            <div key={level.level} className="space-y-6">
              {/* Level Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-bold">
                    {level.level}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      {level.emoji} {level.title}
                    </h2>
                    <p className="text-sm text-muted-foreground">{level.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-medium">Level Progress</div>
                    <div className="text-xs text-muted-foreground">
                      {Math.round(getLevelProgress(level.level))}% complete
                    </div>
                  </div>
                  <Progress value={getLevelProgress(level.level)} className="w-24" />
                </div>
              </div>

              {/* Topics Grid */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {level.topics.map((topic) => {
                  const progress = getTopicProgress(topic)

                  return (
                    <div
                      key={topic.id}
                      className={cn(
                        "transition-all duration-500 transform",
                        animatedNodes.has(topic.id) ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
                      )}
                    >
                      <Card
                        className="h-full cursor-pointer transition-all duration-300 hover:shadow-lg border hover:border-blue-300"
                        onClick={() => setSelectedTopic(topic)}
                      >
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">{topic.title}</CardTitle>
                          <CardDescription className="line-clamp-2">{topic.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="pb-2">
                          <div className="flex items-center justify-between text-sm mb-3">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-blue-500" />
                              <span className="text-muted-foreground">{topic.estimatedHours}h</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <BookOpen className="h-3 w-3 text-purple-500" />
                              <span className="text-muted-foreground">{topic.resources.length} resources</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Zap className="h-3 w-3 text-amber-500" />
                              <span className="text-muted-foreground">{topic.problems.length} problems</span>
                            </div>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </CardContent>
                        <CardFooter>
                          <div className="flex items-center justify-between w-full">
                            <div className="text-xs text-muted-foreground">{Math.round(progress)}% complete</div>
                            <div>
                              {progress === 100 ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <Circle className="h-5 w-5 text-gray-300" />
                              )}
                            </div>
                          </div>
                        </CardFooter>
                      </Card>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Topic Detail Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-lg bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-4">
              <div>
                <h3 className="text-xl font-bold">{selectedTopic.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Level {selectedTopic.level}: {selectedTopic.levelTitle}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedTopic(null)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Roadmap
              </Button>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <h4 className="text-lg font-semibold mb-2">Description</h4>
                <p className="text-gray-700">{selectedTopic.description}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <div className="flex items-center gap-1 text-sm">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span>Estimated time: {selectedTopic.estimatedHours} hours</span>
                  </div>
                </div>
              </div>

              <Tabs defaultValue="problems">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="problems">Problems ({selectedTopic.problems.length})</TabsTrigger>
                  <TabsTrigger value="resources">Resources ({selectedTopic.resources.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="problems" className="mt-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="font-semibold">Practice Problems</h4>
                    <Progress value={getTopicProgress(selectedTopic)} className="w-32" />
                  </div>

                  <div className="space-y-3">
                    {selectedTopic.problems.map((problem) => (
                      <div
                        key={problem.id}
                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <Checkbox
                            id={problem.id}
                            checked={!!completedProblems[problem.id]}
                            onCheckedChange={() => toggleProblemCompletion(problem.id)}
                          />
                          <div>
                            <label
                              htmlFor={problem.id}
                              className={cn(
                                "font-medium cursor-pointer",
                                completedProblems[problem.id] && "line-through text-gray-500",
                              )}
                            >
                              {problem.title}
                            </label>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={getDifficultyColor(problem.difficulty)}>{problem.difficulty}</Badge>
                              <span className="text-xs text-gray-500">{problem.platform}</span>
                            </div>
                          </div>
                        </div>
                        {problem.url && (
                          <Link href={problem.url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline">
                              Solve
                            </Button>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="resources" className="mt-4">
                  <h4 className="font-semibold mb-4">Learning Resources</h4>
                  <div className="space-y-3">
                    {selectedTopic.resources.map((resource, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                            {resource.type === "article" && <BookOpen className="h-4 w-4 text-blue-700" />}
                            {resource.type === "video" && <Zap className="h-4 w-4 text-purple-700" />}
                            {resource.type === "interactive" && <Star className="h-4 w-4 text-amber-700" />}
                            {resource.type === "book" && <BookOpen className="h-4 w-4 text-orange-700" />}
                            {resource.type === "course" && <AlertTriangle className="h-4 w-4 text-pink-700" />}
                          </div>
                          <div>
                            <div className="font-medium">{resource.title}</div>
                            <Badge className={getResourceTypeColor(resource.type)}>{resource.type}</Badge>
                          </div>
                        </div>
                        {resource.url && (
                          <Link href={resource.url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline">
                              View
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
    </div>
  )
}
