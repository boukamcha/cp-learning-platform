"use client"

import { useState, useEffect } from "react"
import { Code, ExternalLink, Star } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface Problem {
  title: string
  platform: string
  difficulty: string
  topic: string
  url: string
  description: string
  estimatedTime: string
}

const problemSets = {
  "Binary Search": [
    {
      title: "Binary Search",
      platform: "LeetCode",
      difficulty: "Easy",
      topic: "Binary Search",
      url: "https://leetcode.com/problems/binary-search/",
      description: "Implement binary search in a sorted array",
      estimatedTime: "15 min",
    },
    {
      title: "Aggressive Cows",
      platform: "SPOJ",
      difficulty: "Medium",
      topic: "Binary Search on Answer",
      url: "https://www.spoj.com/problems/AGGRCOW/",
      description: "Place cows with maximum minimum distance",
      estimatedTime: "30 min",
    },
    {
      title: "Allocate Books",
      platform: "GeeksforGeeks",
      difficulty: "Hard",
      topic: "Binary Search on Answer",
      url: "https://www.geeksforgeeks.org/allocate-minimum-number-pages/",
      description: "Allocate books to students minimizing max pages",
      estimatedTime: "45 min",
    },
  ],
  Implementation: [
    {
      title: "Beautiful Matrix",
      platform: "Codeforces",
      difficulty: "Easy",
      topic: "Implementation",
      url: "https://codeforces.com/problem/263/A",
      description: "Move 1 to center of 5x5 matrix",
      estimatedTime: "10 min",
    },
    {
      title: "Petya and Strings",
      platform: "Codeforces",
      difficulty: "Easy",
      topic: "String Implementation",
      url: "https://codeforces.com/problem/112/A",
      description: "Compare two strings lexicographically",
      estimatedTime: "10 min",
    },
    {
      title: "Queue at the School",
      platform: "Codeforces",
      difficulty: "Easy",
      topic: "Implementation",
      url: "https://codeforces.com/problemset/problem/266/B",
      description: "Simulate queue rearrangement",
      estimatedTime: "15 min",
    },
    {
      title: "Helpful Maths",
      platform: "Codeforces",
      difficulty: "Easy",
      topic: "Implementation",
      url: "https://codeforces.com/problemset/problem/339/A",
      description: "Rearrange sum of numbers",
      estimatedTime: "15 min",
    },
  ],
  Math: [
    {
      title: "GCD and LCM",
      platform: "GeeksforGeeks",
      difficulty: "Easy",
      topic: "Number Theory",
      url: "https://practice.geeksforgeeks.org/problems/lcm-and-gcd4516/1",
      description: "Find GCD and LCM of two numbers",
      estimatedTime: "15 min",
    },
    {
      title: "Prime Numbers",
      platform: "HackerRank",
      difficulty: "Medium",
      topic: "Sieve of Eratosthenes",
      url: "https://www.hackerrank.com/challenges/prime-checker/problem",
      description: "Check if a number is prime efficiently",
      estimatedTime: "25 min",
    },
    {
      title: "Power Function",
      platform: "LeetCode",
      difficulty: "Medium",
      topic: "Math",
      url: "https://leetcode.com/problems/powx-n/",
      description: "Implement pow(x, n), which calculates x raised to the power n (i.e., xn).",
      estimatedTime: "30 min",
    },
  ],
}

interface DailyProblemsProps {
  experienceLevel: "Beginner" | "Intermediate" | "Advanced"
}

export function DailyProblems({ experienceLevel }: DailyProblemsProps) {
  const [currentTopic, setCurrentTopic] = useState("Binary Search")
  const [problems, setProblems] = useState<Problem[]>([])
  const [challengeMode, setChallengeMode] = useState(false)

  useEffect(() => {
    // Simulate getting current topic from user progress
    // In real app, this would come from user's current learning state
    const topics = Object.keys(problemSets)
    const today = new Date()
    const topicIndex = today.getDate() % topics.length
    const topic = topics[topicIndex]

    setCurrentTopic(topic)

    let filteredProblems = problemSets[topic as keyof typeof problemSets] || []

    if (experienceLevel === "Beginner") {
      filteredProblems = filteredProblems.filter((problem) => problem.difficulty === "Easy")
    } else if (experienceLevel === "Intermediate") {
      filteredProblems = filteredProblems.filter(
        (problem) => problem.difficulty === "Easy" || problem.difficulty === "Medium",
      )
    }

    if (challengeMode) {
      filteredProblems = problemSets[topic as keyof typeof problemSets] || []
      filteredProblems = filteredProblems.sort((a, b) => {
        const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3 }
        return (
          difficultyOrder[b.difficulty as keyof typeof difficultyOrder] -
          difficultyOrder[a.difficulty as keyof typeof difficultyOrder]
        )
      })
    }

    setProblems(filteredProblems)
  }, [experienceLevel, challengeMode])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800"
      case "Medium":
        return "bg-yellow-100 text-yellow-800"
      case "Hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case "Codeforces":
        return "bg-blue-100 text-blue-800"
      case "LeetCode":
        return "bg-orange-100 text-orange-800"
      case "SPOJ":
        return "bg-purple-100 text-purple-800"
      case "HackerRank":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card className="border-0 bg-gradient-to-br from-blue-50 to-purple-100">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Code className="h-5 w-5 text-blue-600" />
          Today's Practice Problems
        </CardTitle>
        <p className="text-sm text-blue-700">Based on your current topic: {currentTopic}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="challengeMode">Challenge Mode</Label>
          <Switch id="challengeMode" checked={challengeMode} onCheckedChange={setChallengeMode} />
        </div>
        {problems.map((problem, index) => (
          <div key={index} className="p-3 rounded-lg bg-white/60 backdrop-blur-sm border border-white/20">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h4 className="font-medium text-blue-800 mb-1">{problem.title}</h4>
                <p className="text-xs text-blue-600 mb-2">{problem.description}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={getPlatformColor(problem.platform)} variant="secondary">
                    {problem.platform}
                  </Badge>
                  <Badge className={getDifficultyColor(problem.difficulty)} variant="secondary">
                    {problem.difficulty}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {problem.estimatedTime}
                  </Badge>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-100">
                <ExternalLink className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}

        <Button variant="outline" className="w-full mt-3 text-blue-700 border-blue-200 hover:bg-blue-50">
          <Star className="mr-2 h-4 w-4" />
          View More Problems
        </Button>
      </CardContent>
    </Card>
  )
}
