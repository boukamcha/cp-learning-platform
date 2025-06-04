"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Star, Clock, Trophy, Target, BookOpen, Zap } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { improvedRoadmap, learningPhases, type Topic } from "@/data/improved-roadmap"
import { cn } from "@/lib/utils"

export function ImprovedRoadmapView() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [experienceLevel, setExperienceLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner")

  const getTopicStatus = (topic: Topic): "completed" | "in-progress" | "recommended" | "available" | "locked" => {
    // Simulate user progress - in real app this would come from user data
    const completedTopics = ["time-complexity", "basic-math", "implementation", "brute-force", "sorting-searching"]
    const inProgressTopics = ["two-pointers"]

    if (completedTopics.includes(topic.id)) return "completed"
    if (inProgressTopics.includes(topic.id)) return "in-progress"

    // Check if prerequisites are met
    const prereqsMet = topic.prerequisites.every((prereq) => completedTopics.includes(prereq))
    if (!prereqsMet) return "locked"

    // Recommend based on priority and experience level
    if (topic.priority === "essential") return "recommended"
    if (experienceLevel === "advanced" || topic.difficulty !== "advanced") return "available"

    return "locked"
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "essential":
        return "bg-red-100 text-red-800"
      case "important":
        return "bg-orange-100 text-orange-800"
      case "advanced":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case "very-high":
        return "bg-green-100 text-green-800"
      case "high":
        return "bg-blue-100 text-blue-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Improved CP Learning Path
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">8 Phases</div>
              <div className="text-sm text-muted-foreground">Structured progression</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">~34 Weeks</div>
              <div className="text-sm text-muted-foreground">To advanced level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">Contest-Ready</div>
              <div className="text-sm text-muted-foreground">Practical focus</div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-medium">Key Improvements:</h4>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Better Topic Ordering</div>
                  <div className="text-xs text-muted-foreground">
                    Two pointers before binary search, prefix sums early
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Contest Frequency</div>
                  <div className="text-xs text-muted-foreground">Prioritizes topics that appear often in contests</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Missing Fundamentals</div>
                  <div className="text-xs text-muted-foreground">Adds brute force, prefix sums, two pointers early</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Realistic Time Estimates</div>
                  <div className="text-xs text-muted-foreground">Based on actual learning curves</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="phases" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="phases">Learning Phases</TabsTrigger>
          <TabsTrigger value="topics">All Topics</TabsTrigger>
        </TabsList>

        <TabsContent value="phases" className="space-y-6">
          {learningPhases.map((phase) => (
            <Card key={phase.phase} className="border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-sm font-bold">
                      {phase.phase}
                    </div>
                    {phase.title}
                  </CardTitle>
                  <Badge variant="outline">{phase.estimatedWeeks} weeks</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{phase.description}</p>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {phase.topics.map((topicId) => {
                    const topic = improvedRoadmap.find((t) => t.id === topicId)!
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
                              <p className="text-xs text-muted-foreground mt-1">{topic.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <Badge className={getPriorityColor(topic.priority)} variant="secondary">
                              {topic.priority}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {topic.estimatedHours}h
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
            {improvedRoadmap.map((topic) => {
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
                        <p className="text-sm text-muted-foreground mt-1">{topic.description}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getPriorityColor(topic.priority)} variant="secondary">
                          {topic.priority}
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
                          <Target className="h-3 w-3" />
                          <span className="capitalize">{topic.difficulty}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Topic Detail Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{selectedTopic.estimatedHours}h</div>
                  <div className="text-sm text-muted-foreground">Estimated Time</div>
                </div>
                <div className="text-center">
                  <Badge className={getPriorityColor(selectedTopic.priority)}>{selectedTopic.priority}</Badge>
                  <div className="text-sm text-muted-foreground mt-1">Priority</div>
                </div>
                <div className="text-center">
                  <Badge className={getFrequencyColor(selectedTopic.contestFrequency)}>
                    {selectedTopic.contestFrequency.replace("-", " ")}
                  </Badge>
                  <div className="text-sm text-muted-foreground mt-1">Contest Frequency</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600 capitalize">{selectedTopic.difficulty}</div>
                  <div className="text-sm text-muted-foreground">Difficulty</div>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-3">Key Skills You'll Learn</h4>
                  <div className="space-y-2">
                    {selectedTopic.keySkills.map((skill, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Zap className="h-3 w-3 text-yellow-500" />
                        <span className="text-sm">{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Problem Types</h4>
                  <div className="space-y-2">
                    {selectedTopic.problemTypes.map((type, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Target className="h-3 w-3 text-green-500" />
                        <span className="text-sm">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {selectedTopic.prerequisites.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Prerequisites</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTopic.prerequisites.map((prereqId) => {
                      const prereq = improvedRoadmap.find((t) => t.id === prereqId)
                      return (
                        <Badge key={prereqId} variant="outline">
                          {prereq?.title || prereqId}
                        </Badge>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-medium mb-3">Learning Resources</h4>
                <div className="grid gap-2">
                  {selectedTopic.resources.map((resource, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <BookOpen className="h-3 w-3" />
                      <span className="text-sm">{resource}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="flex-1">Start Learning</Button>
                <Button variant="outline">View Problems</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
