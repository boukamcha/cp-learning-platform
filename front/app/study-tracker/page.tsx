"use client"

import Link from "next/link"
import { ArrowLeft, Clock, BarChart3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StudyTimeTracker } from "@/components/study-time-tracker"
import { StudyAnalytics } from "@/components/study-analytics"

export default function StudyTrackerPage() {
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
              <h1 className="text-xl font-bold">Study Tracker</h1>
              <p className="text-sm text-muted-foreground">Track and analyze your learning time</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Tabs defaultValue="tracker" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="tracker" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Study Timer
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tracker" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <StudyTimeTracker
                  topic="Binary Search"
                  type="learning"
                  onSessionComplete={(session) => {
                    console.log("Session completed:", session)
                    // Refresh analytics or show success message
                  }}
                />
              </div>
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">How Study Time is Measured</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border">
                      <h4 className="font-medium mb-2">⏱️ Active Tracking</h4>
                      <p className="text-sm text-muted-foreground">
                        Timer runs only when you're actively studying. Pause anytime for breaks.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border">
                      <h4 className="font-medium mb-2">📊 Session-Based</h4>
                      <p className="text-sm text-muted-foreground">
                        Each study session is recorded with topic, duration, and type.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border">
                      <h4 className="font-medium mb-2">🎯 Goal Tracking</h4>
                      <p className="text-sm text-muted-foreground">
                        Set weekly goals and track progress automatically.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border">
                      <h4 className="font-medium mb-2">📱 Persistent Storage</h4>
                      <p className="text-sm text-muted-foreground">
                        Sessions are saved locally and persist across browser sessions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <StudyAnalytics />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
