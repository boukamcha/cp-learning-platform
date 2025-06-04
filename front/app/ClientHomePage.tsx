"use client"

import Link from "next/link"
import { ArrowRight, Award, BookOpen, Code, Trophy, Lightbulb, Target, Calendar } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { UserProgress } from "@/components/user-progress"
import { DailyTip } from "@/components/daily-tip"
import { DailyProblems } from "@/components/daily-problems"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { OnboardingGuard } from "@/components/onboarding-guard"
import { StudyTimeWidget } from "@/components/study-time-widget"

export default function ClientHomePage() {
  const [experienceLevel, setExperienceLevel] = useState("beginner")
  const [showAllTopics, setShowAllTopics] = useState(false)

  return (
    <OnboardingGuard>
      <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md">
          <div className="container mx-auto flex h-16 items-center justify-between px-4 max-w-7xl">
            <div className="flex items-center gap-2 font-bold">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                <Code className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl">CP Academy</span>
            </div>
            <nav className="hidden md:flex gap-6">
              <Link href="#" className="text-sm font-medium transition-colors hover:text-primary">
                Dashboard
              </Link>
              <Link
                href="/roadmap"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Learning Path
              </Link>
              <Link
                href="/chatbot"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Learning Guide
              </Link>
              <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                Resources
              </Link>
              <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                Progress
              </Link>
            </nav>
            <div className="flex items-center gap-4">
              <Select value={experienceLevel} onValueChange={setExperienceLevel}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Experience Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <UserProgress level={3} xp={280} nextLevelXp={400} />
              <Button
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Continue Learning
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            {/* Welcome Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, Learner!</h1>
                  <p className="text-muted-foreground">
                    Continue your structured journey to competitive programming mastery.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" className="hidden sm:flex">
                    <Calendar className="mr-2 h-4 w-4" />
                    Study Schedule
                  </Button>
                  <Link href="/roadmap">
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      View Learning Path
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Daily Highlights */}
              <div className="grid gap-4 md:grid-cols-3 mb-8">
                <DailyTip />
                <DailyProblems />
                <StudyTimeWidget />
              </div>
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="current">Current Topic</TabsTrigger>
                <TabsTrigger value="progress">Progress</TabsTrigger>
                <TabsTrigger value="achievements">Achievements</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Current Level</CardTitle>
                      <Award className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-700">Level 3</div>
                      <p className="text-xs text-blue-600">Intermediate Learner</p>
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Topics Completed</CardTitle>
                      <Trophy className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-700">12/35</div>
                      <Progress value={34} className="mt-2 h-2" />
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Problems Studied</CardTitle>
                      <Code className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-purple-700">89</div>
                      <p className="text-xs text-purple-600">+7 this week</p>
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-gradient-to-br from-orange-50 to-orange-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
                      <Target className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-orange-700">12 days</div>
                      <p className="text-xs text-orange-600">Keep it up!</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Learning Categories</h2>
                  <div className="flex items-center space-x-2">
                    <Switch id="show-all" checked={showAllTopics} onCheckedChange={setShowAllTopics} />
                    <Label htmlFor="show-all">Show All Topics</Label>
                  </div>
                </div>

                {/* Learning Categories */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <Card className="border-0 bg-white/60 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green-500"></div>
                        Fundamentals
                      </CardTitle>
                      <CardDescription>Core concepts and basic techniques</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Time Complexity</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Completed
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Basic Math</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Completed
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Implementation</span>
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            In Progress
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Constructive</span>
                          <Badge variant="outline">Available</Badge>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button size="sm" className="w-full" variant="outline">
                        Continue Learning
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card className="border-0 bg-white/60 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                        Data Structures
                      </CardTitle>
                      <CardDescription>Essential data structures for CP</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Arrays & Strings</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Completed
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Stack & Queue</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Completed
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Binary Search</span>
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            In Progress
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Trees</span>
                          <Badge variant="outline">Next</Badge>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button size="sm" className="w-full">
                        Continue Learning
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card className="border-0 bg-white/60 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-purple-500"></div>
                        Advanced Topics
                      </CardTitle>
                      <CardDescription>Advanced algorithms and techniques</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Dynamic Programming</span>
                          <Badge variant="destructive">Challenging</Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Graph Algorithms</span>
                          <Badge variant="destructive">Challenging</Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Number Theory</span>
                          <Badge variant="destructive">Challenging</Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>String Algorithms</span>
                          <Badge variant="destructive">Challenging</Badge>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button size="sm" variant="outline" className="w-full">
                        View Advanced Topics
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="current" className="space-y-6">
                <Card className="border-0 bg-white/60 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-xl">Currently Learning: Binary Search</CardTitle>
                    <CardDescription>Master the art of efficient searching in sorted arrays</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Progress value={65} className="flex-1" />
                      <span className="text-sm font-medium">65% Complete</span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <h4 className="font-medium">What you'll learn:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>• Binary search on arrays</li>
                          <li>• Binary search on answer</li>
                          <li>• Lower and upper bounds</li>
                          <li>• Ternary search basics</li>
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-medium">Recommended problems:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>• CF 1201C - Maximum Median</li>
                          <li>• CF 1486C2 - Guessing the Greatest</li>
                          <li>• SPOJ AGGRCOW - Aggressive Cows</li>
                          <li>• CF 1201B - Permutation</li>
                        </ul>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button className="flex-1">Continue Learning</Button>
                      <Button variant="outline">View All Problems</Button>
                      <Link href="/chatbot">
                        <Button variant="outline">
                          <Lightbulb className="mr-2 h-4 w-4" />
                          Get Help
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="progress" className="space-y-6">
                <Card className="border-0 bg-white/60 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle>Learning Progress</CardTitle>
                    <CardDescription>Track your journey through competitive programming concepts</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Overall Progress</span>
                        <span className="text-sm text-muted-foreground">34% Complete</span>
                      </div>
                      <Progress value={34} className="h-3" />
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium">Recent Activity</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                          <div>
                            <div className="font-medium text-green-800">Completed: Stack and Queue</div>
                            <div className="text-sm text-green-600">Learned LIFO and FIFO operations</div>
                          </div>
                          <div className="text-sm text-green-600">Yesterday</div>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
                          <div>
                            <div className="font-medium text-blue-800">Started: Binary Search</div>
                            <div className="text-sm text-blue-600">Learning efficient searching techniques</div>
                          </div>
                          <div className="text-sm text-blue-600">Today</div>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50 border border-purple-200">
                          <div>
                            <div className="font-medium text-purple-800">Studied: 5 Problems</div>
                            <div className="text-sm text-purple-600">Practiced implementation techniques</div>
                          </div>
                          <div className="text-sm text-purple-600">2 days ago</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="achievements" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <Card className="border-0 bg-white/60 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle>Learning Milestones</CardTitle>
                      <CardDescription>Celebrate your achievements</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                            <Trophy className="h-6 w-6 text-green-600" />
                          </div>
                          <span className="mt-2 text-xs text-center">First Topic</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                            <Code className="h-6 w-6 text-blue-600" />
                          </div>
                          <span className="mt-2 text-xs text-center">Problem Solver</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                            <Target className="h-6 w-6 text-purple-600" />
                          </div>
                          <span className="mt-2 text-xs text-center">Consistent</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-white/60 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle>Study Statistics</CardTitle>
                      <CardDescription>Your learning metrics</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Total Study Time</span>
                        <span className="font-medium">47 hours</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Average Session</span>
                        <span className="font-medium">1.2 hours</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Favorite Topic</span>
                        <span className="font-medium">Data Structures</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </OnboardingGuard>
  )
}
