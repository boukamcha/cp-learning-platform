"use client"

import { useState, useEffect } from "react"
import { Code, ExternalLink } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { getRecommendations, type RecommendedProblem } from "@/lib/api"

const PROBLEM_COUNT = 3

export function DailyProblems() {
  const [problems, setProblems] = useState<RecommendedProblem[]>([])
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  const [challengeMode, setChallengeMode] = useState(false)

  useEffect(() => {
    let isCurrent = true
    setStatus("loading")
    getRecommendations(challengeMode ? "challenge" : "normal", PROBLEM_COUNT)
      .then(({ problems }) => {
        if (!isCurrent) return
        setProblems(problems)
        setStatus("ready")
      })
      .catch((error) => {
        console.error("Failed to fetch recommendations:", error)
        if (isCurrent) setStatus("error")
      })
    return () => {
      isCurrent = false
    }
  }, [challengeMode])

  return (
    <Card className="border-0 bg-gradient-to-br from-blue-50 to-purple-100">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Code className="h-5 w-5 text-blue-600" />
          Recommended for You
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="challengeMode">Challenge Mode</Label>
          <Switch id="challengeMode" checked={challengeMode} onCheckedChange={setChallengeMode} />
        </div>
        {status === "loading" && <p className="text-sm text-blue-600">Finding problems for you...</p>}
        {status === "error" && <p className="text-sm text-blue-600">Recommendations could not be loaded.</p>}
        {status === "ready" && problems.length === 0 && (
          <p className="text-sm text-blue-600">No unsolved problems at your rating right now.</p>
        )}
        {status === "ready" &&
          problems.map((problem) => (
            <a
              key={problem.link}
              href={problem.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 p-3 rounded-lg bg-white/60 backdrop-blur-sm border border-white/20 hover:bg-white/90"
            >
              <div>
                <h4 className="font-medium text-blue-800 mb-1">{problem.name}</h4>
                <p className="text-xs text-blue-600">
                  Rated {problem.rating}
                  {problem.focusTags.length > 0 && ` • Works on: ${problem.focusTags.slice(0, 2).join(", ")}`}
                </p>
              </div>
              <ExternalLink className="h-3 w-3 flex-shrink-0 text-blue-600" />
            </a>
          ))}
      </CardContent>
    </Card>
  )
}
