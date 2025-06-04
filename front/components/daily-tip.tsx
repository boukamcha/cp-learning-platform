"use client"

import { useState, useEffect } from "react"
import { Lightbulb, RefreshCw } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const cppTips = [
  {
    title: "Fast I/O in C++",
    content:
      "Use `ios_base::sync_with_stdio(false); cin.tie(NULL);` at the beginning of main() for faster input/output operations.",
    category: "Performance",
    difficulty: "Beginner",
  },
  {
    title: "Vector vs Array",
    content:
      "Use `vector<int> v(n)` instead of `int arr[n]` for dynamic sizing and built-in functions like sort(), reverse().",
    category: "Data Structures",
    difficulty: "Beginner",
  },
  {
    title: "Avoid TLE with endl",
    content:
      "Use '\\n' instead of `endl` for line breaks. `endl` flushes the buffer which can cause Time Limit Exceeded.",
    category: "Performance",
    difficulty: "Beginner",
  },
  {
    title: "STL Lower Bound",
    content:
      "`lower_bound(v.begin(), v.end(), x)` returns iterator to first element >= x. Use for binary search on sorted arrays.",
    category: "STL",
    difficulty: "Intermediate",
  },
  {
    title: "Modular Arithmetic",
    content:
      "When dealing with large numbers, use `(a + b) % MOD` instead of `(a % MOD + b % MOD) % MOD` for addition.",
    category: "Math",
    difficulty: "Intermediate",
  },
  {
    title: "Pair Comparisons",
    content:
      "`pair<int,int>` compares first element first, then second. Use for custom sorting: `sort(v.begin(), v.end())`.",
    category: "STL",
    difficulty: "Beginner",
  },
  {
    title: "Set vs Unordered Set",
    content:
      "Use `set` for ordered elements (O(log n)), `unordered_set` for faster operations (O(1) average) when order doesn't matter.",
    category: "Data Structures",
    difficulty: "Intermediate",
  },
  {
    title: "Lambda Functions",
    content:
      "Use lambda for custom comparators: `sort(v.begin(), v.end(), [](int a, int b){ return a > b; });` for descending order.",
    category: "Advanced",
    difficulty: "Advanced",
  },
]

export function DailyTip() {
  const [currentTip, setCurrentTip] = useState(cppTips[0])
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    // Get today's tip based on date
    const today = new Date()
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000)
    const tipIndex = dayOfYear % cppTips.length
    setCurrentTip(cppTips[tipIndex])
  }, [])

  const getRandomTip = () => {
    setIsRefreshing(true)
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * cppTips.length)
      setCurrentTip(cppTips[randomIndex])
      setIsRefreshing(false)
    }, 500)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800"
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "Advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card className="border-0 bg-gradient-to-br from-yellow-50 to-orange-100">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="h-5 w-5 text-yellow-600" />
            Daily C++ Tip
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={getRandomTip}
            disabled={isRefreshing}
            className="text-yellow-700 hover:text-yellow-800 hover:bg-yellow-200"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {currentTip.category}
          </Badge>
          <Badge className={getDifficultyColor(currentTip.difficulty)} variant="secondary">
            {currentTip.difficulty}
          </Badge>
        </div>
        <div>
          <h4 className="font-medium text-yellow-800 mb-2">{currentTip.title}</h4>
          <p className="text-sm text-yellow-700 leading-relaxed">{currentTip.content}</p>
        </div>
      </CardContent>
    </Card>
  )
}
