"use client"

import { useState } from "react"
import {
  CheckCircle2,
  Circle,
  Star,
  Clock,
  Trophy,
  Target,
  BookOpen,
  Zap,
  Code,
  Brain,
  Award,
  AlertTriangle,
  X,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { comprehensiveRoadmap, learningPhases, practiceRecommendations, type Topic } from "@/data/comprehensive-roadmap"
import { cn } from "@/lib/utils"

export function ComprehensiveRoadmapView() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [experienceLevel, setExperienceLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner")

  // Simulate user progress
  const completedTopics = [
    "programming-fundamentals",
    "time-space-complexity",
    "ad-hoc-implementation",
    "basic-math",
    "brute-force-complete-search",
    "sorting-searching",
  ]
  const inProgressTopics = ["arrays-hashing"]

  const getTopicStatus = (topic: Topic): "completed" | "in-progress" | "recommended" | "available" | "locked" => {
    if (completedTopics.includes(topic.id)) return "completed"
    if (inProgressTopics.includes(topic.id)) return "in-progress"

    const prereqsMet = topic.prerequisites.every((prereq) => completedTopics.includes(prereq))
    if (!prereqsMet) return "locked"

    if (topic.contestFrequency === "very-high" || topic.difficulty === "fundamental") return "recommended"
    return "available"
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case "in-progress":
        return <Circle className="h-4 w-4 text-blue-500 animate-pulse" />
      case "recommended":
        return <Star className="h-4 w-4 text-yellow-500" />
      case "available":
        return <Circle className="h-4 w-4 text-orange-500" />
      case "locked":
        return <Circle className="h-4 w-4 text-gray-400" />
      default:
        return <Circle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-green-500 bg-gradient-to-br from-green-50 to-green-100"
      case "in-progress":
        return "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100"
      case "recommended":
        return "border-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100"
      case "available":
        return "border-orange-500 bg-gradient-to-br from-orange-50 to-orange-100"
      case "locked":
        return "border-gray-300 bg-gray-50 text-gray-400"
      default:
        return "border-gray-300 bg-white"
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "fundamental":
        return "bg-blue-100 text-blue-800"
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-orange-100 text-orange-800"
      case "expert":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case "very-high":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const currentRecommendations = practiceRecommendations[experienceLevel]

  return (
    <div className="space-y-6">
      {/* Header with Key Improvements */}
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Comprehensive CP Roadmap (youkn0wwho + Neetcode Inspired)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">12 Phases</div>
              <div className="text-sm text-muted-foreground">Systematic progression</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">~64 Weeks</div>
              <div className="text-sm text-muted-foreground">To expert level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">800+ Problems</div>
              <div className="text-sm text-muted-foreground">Comprehensive practice</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">Pattern-Based</div>
              <div className="text-sm text-muted-foreground">Problem-solving focus</div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-medium">Key Features of This Roadmap:</h4>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-start gap-2">
                <Brain className="h-4 w-4 text-blue-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Pattern-Based Learning</div>
                  <div className="text-xs text-muted-foreground">Focus on problem-solving patterns like Neetcode</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Code className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Heavy Implementation</div>
                  <div className="text-xs text-muted-foreground">youkn0wwho's emphasis on coding skills</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Target className="h-4 w-4 text-purple-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Contest Frequency</div>
                  <div className="text-xs text-muted-foreground">Prioritized by actual contest appearance</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <BookOpen className="h-4 w-4 text-orange-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Comprehensive Practice</div>
                  <div className="text-xs text-muted-foreground">800+ problems across all difficulty levels</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Award className="h-4 w-4 text-red-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Milestone Tracking</div>
                  <div className="text-xs text-muted-foreground">Clear goals and achievement markers</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Zap className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Common Mistakes</div>
                  <div className="text-xs text-muted-foreground">Learn from typical pitfalls</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Practice Recommendations */}
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Recommended Practice Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 rounded-lg bg-blue-50">
              <div className="text-2xl font-bold text-blue-600">{currentRecommendations.dailyProblems}</div>
              <div className="text-sm text-blue-700">Problems per day</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">{currentRecommendations.weeklyContests}</div>
              <div className="text-sm text-green-700">Contests per week</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-purple-50">
              <div className="text-sm font-medium text-purple-800 mb-2">Focus Areas</div>
              <div className="space-y-1">
                {currentRecommendations.focusAreas.map((area, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="phases" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="phases">Learning Phases</TabsTrigger>
          <TabsTrigger value="topics">All Topics</TabsTrigger>
          <TabsTrigger value="patterns">Problem Patterns</TabsTrigger>
        </TabsList>

        <TabsContent value="phases" className="space-y-6">
          {learningPhases.map((phase) => (
            <Card key={phase.phase} className="border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-bold">
                      {phase.phase}
                    </div>
                    {phase.title}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{phase.estimatedWeeks} weeks</Badge>
                    <Badge variant="outline">
                      {phase.topics.reduce((sum, topicId) => {
                        const topic = comprehensiveRoadmap.find((t) => t.id === topicId)
                        return sum + (topic?.practiceProblems || 0)
                      }, 0)}{" "}
                      problems
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{phase.description}</p>

                <div className="mb-4">
                  <h4 className="font-medium mb-2">Focus Areas:</h4>
                  <div className="flex flex-wrap gap-2">
                    {phase.focusAreas.map((area, index) => (
                      <Badge key={index} className="bg-blue-100 text-blue-800" variant="secondary">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {phase.topics.map((topicId) => {
                    const topic = comprehensiveRoadmap.find((t) => t.id === topicId)!
                    const status = getTopicStatus(topic)

                    return (
                      <Card
                        key={topicId}
                        className={cn("cursor-pointer transition-all hover:shadow-md border", getStatusColor(status))}
                        onClick={() => setSelectedTopic(topic)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-2 mb-2">
                            {getStatusIcon(status)}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm leading-tight">{topic.title}</h4>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{topic.description}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge className={getDifficultyColor(topic.difficulty)} variant="secondary">
                                {topic.difficulty}
                              </Badge>
                              <Badge className={getFrequencyColor(topic.contestFrequency)} variant="secondary">
                                {topic.contestFrequency.replace("-", " ")}
                              </Badge>
                            </div>

                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{topic.estimatedHours}h</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Code className="h-3 w-3" />
                                <span>{topic.practiceProblems} problems</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="topics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {comprehensiveRoadmap.map((topic) => {
              const status = getTopicStatus(topic)

              return (
                <Card
                  key={topic.id}
                  className={cn("cursor-pointer transition-all hover:shadow-md border", getStatusColor(status))}
                  onClick={() => setSelectedTopic(topic)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2 mb-3">
                      {getStatusIcon(status)}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium leading-tight">{topic.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{topic.description}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getDifficultyColor(topic.difficulty)} variant="secondary">
                          {topic.difficulty}
                        </Badge>
                        <Badge className={getFrequencyColor(topic.contestFrequency)} variant="secondary">
                          {topic.contestFrequency.replace("-", " ")} freq
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{topic.estimatedHours}h</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Code className="h-3 w-3" />
                          <span>{topic.practiceProblems} problems</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {comprehensiveRoadmap
              .filter((topic) => topic.keyPatterns.length > 0)
              .map((topic) => (
                <Card key={topic.id} className="border-0 bg-white/60 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">{topic.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium text-sm mb-2">Key Patterns:</h4>
                        <div className="flex flex-wrap gap-1">
                          {topic.keyPatterns.map((pattern, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {pattern}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-sm mb-2">Problem Types:</h4>
                        <div className="space-y-1">
                          {topic.problemTypes.slice(0, 3).map((type, index) => (
                            <div key={index} className="text-xs text-muted-foreground">
                              • {type}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <Badge className={getFrequencyColor(topic.contestFrequency)} variant="secondary">
                          {topic.contestFrequency.replace("-", " ")} frequency
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => setSelectedTopic(topic)}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Topic Detail Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-5xl mx-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl mb-2">{selectedTopic.title}</CardTitle>
                  <p className="text-muted-foreground">{selectedTopic.description}</p>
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
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{selectedTopic.estimatedHours}h</div>
                  <div className="text-sm text-muted-foreground">Study Time</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">{selectedTopic.practiceProblems}</div>
                  <div className="text-sm text-muted-foreground">Practice Problems</div>
                </div>
                <div className="text-center">
                  <Badge className={getDifficultyColor(selectedTopic.difficulty)}>{selectedTopic.difficulty}</Badge>
                  <div className="text-sm text-muted-foreground mt-1">Difficulty</div>
                </div>
                <div className="text-center">
                  <Badge className={getFrequencyColor(selectedTopic.contestFrequency)}>
                    {selectedTopic.contestFrequency.replace("-", " ")}
                  </Badge>
                  <div className="text-sm text-muted-foreground mt-1">Contest Frequency</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">{selectedTopic.platforms.length}</div>
                  <div className="text-sm text-muted-foreground">Platforms</div>
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid gap-6 md:grid-cols-2">
                {/* Key Patterns */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Brain className="h-4 w-4 text-blue-500" />
                    Key Patterns You'll Learn
                  </h4>
                  <div className="space-y-2">
                    {selectedTopic.keyPatterns.map((pattern, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Zap className="h-3 w-3 text-yellow-500" />
                        <span className="text-sm">{pattern}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Problem Types */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-500" />
                    Problem Types
                  </h4>
                  <div className="space-y-2">
                    {selectedTopic.problemTypes.map((type, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Code className="h-3 w-3 text-green-500" />
                        <span className="text-sm">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Milestones */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Award className="h-4 w-4 text-purple-500" />
                    Learning Milestones
                  </h4>
                  <div className="space-y-2">
                    {selectedTopic.milestones.map((milestone, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-purple-500" />
                        <span className="text-sm">{milestone}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Common Mistakes */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    Common Mistakes to Avoid
                  </h4>
                  <div className="space-y-2">
                    {selectedTopic.commonMistakes.map((mistake, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <X className="h-3 w-3 text-red-500" />
                        <span className="text-sm">{mistake}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prerequisites */}
              {selectedTopic.prerequisites.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Prerequisites</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTopic.prerequisites.map((prereqId) => {
                      const prereq = comprehensiveRoadmap.find((t) => t.id === prereqId)
                      return (
                        <Badge key={prereqId} variant="outline">
                          {prereq?.title || prereqId}
                        </Badge>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Learning Resources */}
              <div className="space-y-4">
                <h4 className="font-medium">Learning Resources</h4>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <h5 className="font-medium text-sm mb-2 text-blue-600">Theory</h5>
                    <div className="space-y-1">
                      {selectedTopic.resources.theory.map((resource, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-blue-50 rounded text-sm">
                          <BookOpen className="h-3 w-3 text-blue-600" />
                          <span>{resource}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-sm mb-2 text-green-600">Practice</h5>
                    <div className="space-y-1">
                      {selectedTopic.resources.practice.map((resource, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-green-50 rounded text-sm">
                          <Code className="h-3 w-3 text-green-600" />
                          <span>{resource}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-sm mb-2 text-purple-600">Advanced</h5>
                    <div className="space-y-1">
                      {selectedTopic.resources.advanced.map((resource, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-purple-50 rounded text-sm">
                          <Zap className="h-3 w-3 text-purple-600" />
                          <span>{resource}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Platforms */}
              <div>
                <h4 className="font-medium mb-3">Recommended Platforms</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTopic.platforms.map((platform, index) => (
                    <Badge key={index} variant="outline" className="bg-gray-50">
                      {platform}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button className="flex-1">Start Learning</Button>
                <Button variant="outline">View Problems</Button>
                <Button variant="outline">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Resources
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
