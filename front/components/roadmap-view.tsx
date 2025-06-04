"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Lock } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Define the roadmap data structure
interface RoadmapNode {
  id: string
  title: string
  status: "completed" | "in-progress" | "locked"
  xp: number
  description: string
  connections: string[]
}

// Sample roadmap data
const roadmapData: RoadmapNode[] = [
  {
    id: "intro",
    title: "Introduction to CP",
    status: "completed",
    xp: 100,
    description: "Learn the basics of competitive programming",
    connections: ["arrays", "complexity"],
  },
  {
    id: "arrays",
    title: "Arrays & Strings",
    status: "completed",
    xp: 150,
    description: "Master fundamental data structures",
    connections: ["sorting", "searching"],
  },
  {
    id: "complexity",
    title: "Time & Space Complexity",
    status: "completed",
    xp: 120,
    description: "Understand algorithm efficiency",
    connections: ["sorting"],
  },
  {
    id: "sorting",
    title: "Sorting Algorithms",
    status: "completed",
    xp: 200,
    description: "Learn various sorting techniques",
    connections: ["searching", "greedy"],
  },
  {
    id: "searching",
    title: "Searching Algorithms",
    status: "in-progress",
    xp: 180,
    description: "Master binary search and more",
    connections: ["greedy", "trees"],
  },
  {
    id: "greedy",
    title: "Greedy Algorithms",
    status: "in-progress",
    xp: 250,
    description: "Solve problems with greedy approach",
    connections: ["dp"],
  },
  {
    id: "trees",
    title: "Trees & Graphs",
    status: "in-progress",
    xp: 300,
    description: "Learn tree and graph algorithms",
    connections: ["dp", "advanced-graphs"],
  },
  {
    id: "dp",
    title: "Dynamic Programming",
    status: "locked",
    xp: 350,
    description: "Master DP problem solving",
    connections: ["advanced-dp"],
  },
  {
    id: "advanced-graphs",
    title: "Advanced Graph Algorithms",
    status: "locked",
    xp: 400,
    description: "Learn advanced graph techniques",
    connections: [],
  },
  {
    id: "advanced-dp",
    title: "Advanced DP",
    status: "locked",
    xp: 450,
    description: "Master complex DP problems",
    connections: [],
  },
]

export function RoadmapView() {
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null)

  // Calculate node positions (simplified layout)
  const nodePositions: Record<string, { x: number; y: number }> = {
    intro: { x: 50, y: 50 },
    arrays: { x: 200, y: 25 },
    complexity: { x: 200, y: 75 },
    sorting: { x: 350, y: 50 },
    searching: { x: 500, y: 50 },
    greedy: { x: 650, y: 25 },
    trees: { x: 650, y: 75 },
    dp: { x: 800, y: 25 },
    "advanced-graphs": { x: 800, y: 75 },
    "advanced-dp": { x: 950, y: 50 },
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "in-progress":
        return <Circle className="h-5 w-5 text-blue-500" />
      case "locked":
        return <Lock className="h-5 w-5 text-gray-400" />
      default:
        return <Circle className="h-5 w-5" />
    }
  }

  const getNodeColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-green-500 bg-green-50 hover:bg-green-100"
      case "in-progress":
        return "border-blue-500 bg-blue-50 hover:bg-blue-100"
      case "locked":
        return "border-gray-300 bg-gray-50 text-gray-400"
      default:
        return "border-gray-300 bg-white"
    }
  }

  return (
    <div className="relative h-[400px] w-full overflow-auto rounded-lg border bg-white p-4">
      <svg className="absolute inset-0 h-full w-full" style={{ zIndex: 1 }}>
        {roadmapData.map((node) =>
          node.connections.map((targetId) => {
            const source = nodePositions[node.id]
            const target = nodePositions[targetId]

            if (!source || !target) return null

            const isLocked = roadmapData.find((n) => n.id === targetId)?.status === "locked" || node.status === "locked"

            return (
              <line
                key={`${node.id}-${targetId}`}
                x1={source.x + 75}
                y1={source.y + 25}
                x2={target.x}
                y2={target.y + 25}
                stroke={isLocked ? "#d1d5db" : "#6366f1"}
                strokeWidth={2}
                strokeDasharray={isLocked ? "5,5" : ""}
              />
            )
          }),
        )}
      </svg>

      <div className="relative" style={{ zIndex: 2 }}>
        <TooltipProvider>
          {roadmapData.map((node) => {
            const position = nodePositions[node.id]
            if (!position) return null

            return (
              <div
                key={node.id}
                className={cn(
                  "absolute flex items-center gap-2 rounded-md border-2 p-2 transition-colors",
                  getNodeColor(node.status),
                  node.status !== "locked" ? "cursor-pointer" : "cursor-not-allowed",
                )}
                style={{
                  left: `${position.x}px`,
                  top: `${position.y}px`,
                  width: "150px",
                }}
                onClick={() => node.status !== "locked" && setSelectedNode(node)}
              >
                {getStatusIcon(node.status)}
                <span className="text-sm font-medium">{node.title}</span>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="ml-auto rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium">
                      {node.xp} XP
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Experience points earned for completing this topic</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            )
          })}
        </TooltipProvider>
      </div>

      {selectedNode && (
        <div className="absolute bottom-4 right-4 w-64 rounded-lg border bg-white p-4 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="font-medium">{selectedNode.title}</h4>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setSelectedNode(null)}>
              ×
            </Button>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">{selectedNode.description}</p>
          <div className="mb-3 flex items-center justify-between rounded-md bg-muted p-2">
            <span className="text-sm">Reward:</span>
            <span className="font-medium">{selectedNode.xp} XP</span>
          </div>
          <Button size="sm" className="w-full" disabled={selectedNode.status === "locked"}>
            {selectedNode.status === "completed"
              ? "Review Topic"
              : selectedNode.status === "in-progress"
                ? "Continue Learning"
                : "Locked"}
          </Button>
        </div>
      )}
    </div>
  )
}
