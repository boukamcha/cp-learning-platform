"use client"

import { useState } from "react"
import { User } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Progress } from "@/components/ui/progress"

interface UserProgressProps {
  level: number
  xp: number
  nextLevelXp: number
}

export function UserProgress({ level, xp, nextLevelXp }: UserProgressProps) {
  const [isHovered, setIsHovered] = useState(false)
  const progressPercentage = (xp / nextLevelXp) * 100

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div
          className="flex items-center gap-2 cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="text-sm font-medium">Level {level}</div>
            {isHovered && <Progress value={progressPercentage} className="h-1 w-16" />}
          </div>
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="text-lg">
                <User className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="text-sm font-semibold">Coder</h4>
              <p className="text-sm text-muted-foreground">Joined 3 months ago</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Level {level}</span>
              <span className="text-sm font-medium">
                {xp}/{nextLevelXp} XP
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {nextLevelXp - xp} XP needed to reach Level {level + 1}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md border p-2">
              <div className="font-medium">42</div>
              <div className="text-xs text-muted-foreground">Problems Solved</div>
            </div>
            <div className="rounded-md border p-2">
              <div className="font-medium">7 days</div>
              <div className="text-xs text-muted-foreground">Current Streak</div>
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
