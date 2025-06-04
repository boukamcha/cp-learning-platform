"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Circle, Star, Trophy, Zap, BookOpen, Clock, AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface TopicNode {
  id: string
  title: string
  description: string
  status: "completed" | "in-progress" | "recommended" | "available" | "advanced"
  difficulty: "beginner" | "intermediate" | "advanced"
  xp: number
  estimatedTime: string
  prerequisites: string[]
  problems: string[]
  resources: string[]
  level: number
  position: number
  category: string
}

// Based on youkn0wwho.academy topic structure
const roadmapData: TopicNode[] = [
  // Level 1 - Fundamentals
  {
    id: "time-complexity",
    title: "Time & Space Complexity",
    description: "Understanding Big O notation and analyzing algorithm efficiency",
    status: "completed",
    difficulty: "beginner",
    xp: 100,
    estimatedTime: "2-3 hours",
    prerequisites: [],
    problems: ["Simple complexity analysis problems"],
    resources: ["Big O Cheat Sheet", "Complexity Analysis Guide"],
    level: 1,
    position: 0,
    category: "Fundamentals",
  },
  {
    id: "basic-math",
    title: "Basic Math",
    description: "Essential mathematical concepts for competitive programming",
    status: "completed",
    difficulty: "beginner",
    xp: 120,
    estimatedTime: "3-4 hours",
    prerequisites: [],
    problems: ["GCD/LCM problems", "Modular arithmetic"],
    resources: ["Number Theory Basics", "Mathematical Foundations"],
    level: 1,
    position: 1,
    category: "Fundamentals",
  },

  // Level 2 - Basic Techniques
  {
    id: "implementation",
    title: "Implementation",
    description: "Converting problem statements into working code efficiently",
    status: "completed",
    difficulty: "beginner",
    xp: 150,
    estimatedTime: "4-5 hours",
    prerequisites: ["time-complexity"],
    problems: ["CF Implementation problems", "Basic simulation"],
    resources: ["Implementation Techniques", "Code Style Guide"],
    level: 2,
    position: 0,
    category: "Techniques",
  },
  {
    id: "constructive",
    title: "Constructive Algorithms",
    description: "Building solutions step by step with logical reasoning",
    status: "in-progress",
    difficulty: "beginner",
    xp: 140,
    estimatedTime: "3-4 hours",
    prerequisites: ["implementation"],
    problems: ["CF Constructive problems", "Pattern construction"],
    resources: ["Constructive Thinking", "Problem Solving Strategies"],
    level: 2,
    position: 1,
    category: "Techniques",
  },

  // Level 3 - Data Structures
  {
    id: "arrays-strings",
    title: "Arrays & Strings",
    description: "Fundamental data structures and string manipulation",
    status: "completed",
    difficulty: "beginner",
    xp: 180,
    estimatedTime: "5-6 hours",
    prerequisites: ["constructive"],
    problems: ["Two pointers", "Sliding window", "String algorithms"],
    resources: ["Array Techniques", "String Processing"],
    level: 3,
    position: 0,
    category: "Data Structures",
  },
  {
    id: "stack-queue",
    title: "Stack & Queue",
    description: "LIFO and FIFO data structures with applications",
    status: "completed",
    difficulty: "beginner",
    xp: 160,
    estimatedTime: "4-5 hours",
    prerequisites: ["arrays-strings"],
    problems: ["Balanced parentheses", "Next greater element"],
    resources: ["Stack Applications", "Queue Operations"],
    level: 3,
    position: 1,
    category: "Data Structures",
  },
  {
    id: "binary-search",
    title: "Binary Search",
    description: "Efficient searching in sorted arrays and search space",
    status: "recommended",
    difficulty: "intermediate",
    xp: 200,
    estimatedTime: "6-7 hours",
    prerequisites: ["stack-queue"],
    problems: ["Binary search on arrays", "Binary search on answer"],
    resources: ["Binary Search Guide", "Search Space Analysis"],
    level: 3,
    position: 2,
    category: "Data Structures",
  },

  // Level 4 - Advanced Data Structures
  {
    id: "trees",
    title: "Trees",
    description: "Tree data structures, traversals, and tree algorithms",
    status: "available",
    difficulty: "intermediate",
    xp: 250,
    estimatedTime: "8-10 hours",
    prerequisites: ["binary-search"],
    problems: ["Tree traversals", "LCA", "Tree DP"],
    resources: ["Tree Algorithms", "Binary Tree Guide"],
    level: 4,
    position: 0,
    category: "Data Structures",
  },
  {
    id: "graphs",
    title: "Graph Theory",
    description: "Graph representation, traversals, and basic algorithms",
    status: "available",
    difficulty: "intermediate",
    xp: 300,
    estimatedTime: "10-12 hours",
    prerequisites: ["trees"],
    problems: ["DFS/BFS", "Connected components", "Bipartite graphs"],
    resources: ["Graph Theory Basics", "Graph Algorithms"],
    level: 4,
    position: 1,
    category: "Data Structures",
  },

  // Level 5 - Advanced Algorithms
  {
    id: "greedy",
    title: "Greedy Algorithms",
    description: "Making locally optimal choices for global optimization",
    status: "advanced",
    difficulty: "intermediate",
    xp: 280,
    estimatedTime: "7-8 hours",
    prerequisites: ["graphs"],
    problems: ["Activity selection", "Huffman coding", "Fractional knapsack"],
    resources: ["Greedy Techniques", "Optimization Strategies"],
    level: 5,
    position: 0,
    category: "Algorithms",
  },
  {
    id: "dynamic-programming",
    title: "Dynamic Programming",
    description: "Solving complex problems by breaking them into subproblems",
    status: "advanced",
    difficulty: "advanced",
    xp: 400,
    estimatedTime: "15-20 hours",
    prerequisites: ["greedy"],
    problems: ["Classic DP", "DP on trees", "Digit DP"],
    resources: ["DP Patterns", "DP Optimization"],
    level: 5,
    position: 1,
    category: "Algorithms",
  },

  // Level 6 - Expert Topics
  {
    id: "advanced-graphs",
    title: "Advanced Graph Algorithms",
    description: "Shortest paths, minimum spanning trees, and network flows",
    status: "advanced",
    difficulty: "advanced",
    xp: 450,
    estimatedTime: "12-15 hours",
    prerequisites: ["dynamic-programming"],
    problems: ["Dijkstra", "Floyd-Warshall", "Max flow"],
    resources: ["Advanced Graph Theory", "Network Algorithms"],
    level: 6,
    position: 0,
    category: "Algorithms",
  },
  {
    id: "number-theory",
    title: "Number Theory",
    description: "Advanced mathematical concepts for competitive programming",
    status: "advanced",
    difficulty: "advanced",
    xp: 380,
    estimatedTime: "10-12 hours",
    prerequisites: ["dynamic-programming"],
    problems: ["Prime factorization", "Modular exponentiation", "Chinese remainder theorem"],
    resources: ["Number Theory Guide", "Mathematical Algorithms"],
    level: 6,
    position: 1,
    category: "Math",
  },
  {
    id: "string-algorithms",
    title: "String Algorithms",
    description: "Advanced string processing and pattern matching",
    status: "advanced",
    difficulty: "advanced",
    xp: 420,
    estimatedTime: "12-14 hours",
    prerequisites: ["number-theory"],
    problems: ["KMP", "Z-algorithm", "Suffix arrays"],
    resources: ["String Processing", "Pattern Matching"],
    level: 6,
    position: 2,
    category: "Algorithms",
  },
]

export default function RoadmapPage() {
  const [selectedTopic, setSelectedTopic] = useState<TopicNode | null>(null)
  const [animatedNodes, setAnimatedNodes] = useState<Set<string>>(new Set())
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [experienceLevel, setExperienceLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner")

  useEffect(() => {
    // Animate nodes on load
    const timer = setTimeout(() => {
      roadmapData.forEach((node, index) => {
        setTimeout(() => {
          setAnimatedNodes((prev) => new Set([...prev, node.id]))
        }, index * 100)
      })
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "in-progress":
        return <Circle className="h-5 w-5 text-blue-500 animate-pulse" />
      case "recommended":
        return <Star className="h-5 w-5 text-yellow-500" />
      case "available":
        return <Circle className="h-5 w-5 text-orange-500" />
      case "advanced":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      default:
        return <Circle className="h-5 w-5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-green-500 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 shadow-green-100"
      case "in-progress":
        return "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 shadow-blue-100"
      case "recommended":
        return "border-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100 hover:from-yellow-100 hover:to-yellow-200 shadow-yellow-100"
      case "available":
        return "border-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 shadow-orange-100"
      case "advanced":
        return "border-red-500 bg-gradient-to-br from-red-50 to-red-100 text-red-400"
      default:
        return "border-gray-300 bg-white"
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Fundamentals":
        return "bg-blue-100 text-blue-800"
      case "Techniques":
        return "bg-purple-100 text-purple-800"
      case "Data Structures":
        return "bg-green-100 text-green-800"
      case "Algorithms":
        return "bg-orange-100 text-orange-800"
      case "Math":
        return "bg-pink-100 text-pink-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const groupedByLevel = roadmapData.reduce(
    (acc, node) => {
      if (!acc[node.level]) acc[node.level] = []
      acc[node.level].push(node)
      return acc
    },
    {} as Record<number, TopicNode[]>,
  )

  const levelTitles = {
    1: "Fundamentals",
    2: "Basic Techniques",
    3: "Data Structures",
    4: "Advanced Data Structures",
    5: "Advanced Algorithms",
    6: "Expert Topics",
  }

  const completedTopics = roadmapData.filter((node) => node.status === "completed").length
  const totalTopics = roadmapData.length
  const progressPercentage = (completedTopics / totalTopics) * 100

  const visibleRoadmapData = roadmapData.filter((node) => {
    if (experienceLevel === "Beginner") {
      return node.status !== "advanced"
    }
    if (experienceLevel === "Intermediate") {
      return true
    }
    return showAdvanced || node.status !== "advanced"
  })

  const visibleGroupedByLevel = visibleRoadmapData.reduce(
    (acc, node) => {
      if (!acc[node.level]) acc[node.level] = []
      acc[node.level].push(node)
      return acc
    },
    {} as Record<number, TopicNode[]>,
  )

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
            <Select
              value={experienceLevel}
              onValueChange={(value) => setExperienceLevel(value as "Beginner" | "Intermediate" | "Advanced")}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
            <div className="text-right">
              <div className="text-sm font-medium">Progress</div>
              <div className="text-xs text-muted-foreground">
                {completedTopics}/{totalTopics} topics completed
              </div>
            </div>
            <Progress value={progressPercentage} className="w-24" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Legend */}
        <Card className="mb-8 border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Learning Path Guide
            </CardTitle>
            <CardDescription>
              Follow this structured curriculum based on competitive programming fundamentals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle className="h-4 w-4 text-blue-500" />
                <span className="text-sm">In Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Recommended</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle className="h-4 w-4 text-orange-500" />
                <span className="text-sm">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="text-sm">Advanced</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Complete topics in order to unlock advanced concepts. Each topic includes curated problems and resources.
            </p>
          </CardContent>
        </Card>

        {/* Tree Roadmap */}
        <div className="relative">
          {/* Connecting Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
            {Object.entries(visibleGroupedByLevel).map(([level, nodes]) => {
              const currentLevel = Number.parseInt(level)
              const nextLevel = currentLevel + 1
              const nextLevelNodes = visibleGroupedByLevel[nextLevel]

              if (!nextLevelNodes) return null

              return nodes.map((node, nodeIndex) =>
                nextLevelNodes.map((nextNode, nextNodeIndex) => {
                  const isRecommendedPath = nextNode.prerequisites.includes(node.id)

                  if (!isRecommendedPath && experienceLevel === "Beginner") return null

                  const startY = (currentLevel - 1) * 320 + 160
                  const endY = currentLevel * 320 + 160
                  const startX = (nodeIndex - (nodes.length - 1) / 2) * 350 + 400
                  const endX = (nextNodeIndex - (nextLevelNodes.length - 1) / 2) * 350 + 400

                  const isActive = node.status === "completed" || node.status === "in-progress"

                  return (
                    <g key={`${node.id}-${nextNode.id}`}>
                      <defs>
                        <linearGradient id={`gradient-${node.id}-${nextNode.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor={isActive ? "#3b82f6" : "#d1d5db"} />
                          <stop offset="100%" stopColor={isActive ? "#1d4ed8" : "#9ca3af"} />
                        </linearGradient>
                      </defs>
                      <path
                        d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2 - 60} ${endX} ${endY}`}
                        stroke={`url(#gradient-${node.id}-${nextNode.id})`}
                        strokeWidth={isActive ? "3" : "2"}
                        fill="none"
                        strokeDasharray={isRecommendedPath ? "0" : "5,5"}
                        className="transition-all duration-500"
                      />
                      {isActive && (
                        <circle r="3" fill="#3b82f6" className="animate-pulse">
                          <animateMotion
                            dur="4s"
                            repeatCount="indefinite"
                            path={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2 - 60} ${endX} ${endY}`}
                          />
                        </circle>
                      )}
                    </g>
                  )
                }),
              )
            })}
          </svg>

          {/* Level Nodes */}
          <div className="relative" style={{ zIndex: 2 }}>
            {Object.entries(visibleGroupedByLevel).map(([level, nodes]) => (
              <div key={level} className="mb-20">
                {/* Level Header */}
                <div className="text-center mb-12">
                  <div className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-3 text-white font-medium shadow-lg">
                    <Trophy className="h-5 w-5" />
                    <span className="text-lg">
                      Level {level}: {levelTitles[level as keyof typeof levelTitles]}
                    </span>
                  </div>
                </div>

                {/* Nodes */}
                <div className="flex justify-center">
                  <div className="flex gap-8 flex-wrap justify-center max-w-6xl">
                    {nodes.map((node, index) => (
                      <div
                        key={node.id}
                        className={cn(
                          "relative transition-all duration-500 transform",
                          animatedNodes.has(node.id) ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
                        )}
                        style={{ transitionDelay: `${index * 150}ms` }}
                      >
                        <Card
                          className={cn(
                            "w-80 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl border-2",
                            getStatusColor(node.status),
                            node.status === "advanced" && experienceLevel === "Beginner"
                              ? "cursor-not-allowed"
                              : "hover:shadow-2xl",
                          )}
                          onClick={() => {
                            if (node.status === "advanced" && experienceLevel === "Beginner") {
                              return
                            }
                            setSelectedTopic(node)
                          }}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(node.status)}
                                <CardTitle className="text-lg leading-tight">{node.title}</CardTitle>
                              </div>
                              <Badge className={getDifficultyColor(node.difficulty)} variant="secondary">
                                {node.difficulty}
                              </Badge>
                            </div>
                            <Badge className={getCategoryColor(node.category)} variant="secondary" size="sm">
                              {node.category}
                            </Badge>
                            <CardDescription className="text-sm leading-relaxed mt-2">
                              {node.description}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-1">
                                  <Zap className="h-3 w-3 text-yellow-500" />
                                  <span className="font-medium">{node.xp} XP</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-blue-500" />
                                  <span className="text-muted-foreground">{node.estimatedTime}</span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">{node.problems.length} problem sets</span>
                                {node.status === "in-progress" && (
                                  <Badge variant="outline" className="text-xs animate-pulse">
                                    In Progress
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Topic Detail Modal */}
        {selectedTopic && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-2xl">{selectedTopic.title}</CardTitle>
                      <Badge className={getCategoryColor(selectedTopic.category)} variant="secondary">
                        {selectedTopic.category}
                      </Badge>
                    </div>
                    <CardDescription className="text-base">{selectedTopic.description}</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedTopic(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Difficulty</div>
                    <Badge className={getDifficultyColor(selectedTopic.difficulty)}>{selectedTopic.difficulty}</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Estimated Time</div>
                    <div className="text-sm text-muted-foreground">{selectedTopic.estimatedTime}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">XP Reward</div>
                    <div className="flex items-center gap-1">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <span className="font-medium">{selectedTopic.xp} XP</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Problem Sets</div>
                    <div className="text-sm text-muted-foreground">{selectedTopic.problems.length} sets</div>
                  </div>
                </div>

                {selectedTopic.prerequisites.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Prerequisites</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedTopic.prerequisites.map((prereq) => {
                        const prereqTopic = roadmapData.find((t) => t.id === prereq)
                        return (
                          <Badge key={prereq} variant="outline">
                            {prereqTopic?.title || prereq}
                          </Badge>
                        )
                      })}
                      {selectedTopic.status === "advanced" && (
                        <p className="text-sm text-orange-500">
                          Recommended to learn prerequisites first, but you can start anyway.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-sm font-medium">Key Problem Types</div>
                  <div className="grid gap-2">
                    {selectedTopic.problems.map((problem, index) => (
                      <div key={index} className="text-sm text-muted-foreground bg-muted/50 rounded p-2">
                        • {problem}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Learning Resources</div>
                  <div className="grid gap-2">
                    {selectedTopic.resources.map((resource, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded p-2"
                      >
                        <BookOpen className="h-3 w-3" />
                        {resource}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button className="flex-1">
                    {selectedTopic.status === "completed"
                      ? "Review Topic"
                      : selectedTopic.status === "in-progress"
                        ? "Continue Learning"
                        : selectedTopic.status === "recommended"
                          ? "Start Learning"
                          : selectedTopic.status === "available"
                            ? "Start Learning"
                            : "Start Anyway"}
                  </Button>
                  {selectedTopic.status !== "advanced" && (
                    <Link href="/chatbot">
                      <Button variant="outline">
                        <BookOpen className="mr-2 h-4 w-4" />
                        Get Guidance
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
