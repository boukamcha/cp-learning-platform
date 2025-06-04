"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  ArrowLeft,
  Code,
  Target,
  Clock,
  Trophy,
  BookOpen,
  Zap,
  CheckCircle,
  Calendar,
  Brain,
  Lightbulb,
  Users,
  TrendingUp,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

interface OnboardingData {
  goals: string[]
  experience: string
  timeCommitment: number
  preferredTopics: string[]
  learningStyle: string
  motivation: string
  skillAssessment: Record<string, number>
}

const steps = [
  { id: 1, title: "Welcome", description: "Let's get you started" },
  { id: 2, title: "Goals", description: "What do you want to achieve?" },
  { id: 3, title: "Experience", description: "Tell us about your background" },
  { id: 4, title: "Schedule", description: "How much time can you dedicate?" },
  { id: 5, title: "Interests", description: "What topics interest you most?" },
  { id: 6, title: "Learning Style", description: "How do you learn best?" },
  { id: 7, title: "Assessment", description: "Quick skill check" },
  { id: 8, title: "Complete", description: "You're all set!" },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    goals: [],
    experience: "",
    timeCommitment: 30,
    preferredTopics: [],
    learningStyle: "",
    motivation: "",
    skillAssessment: {},
  })

  const updateData = (field: keyof OnboardingData, value: any) => {
    setOnboardingData((prev) => ({ ...prev, [field]: value }))
  }

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const completeOnboarding = async () => {
    setIsLoading(true)

    // Simulate API call to save onboarding data
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Save to localStorage for demo purposes
    localStorage.setItem("onboarding_completed", "true")
    localStorage.setItem("user_preferences", JSON.stringify(onboardingData))

    router.push("/")
  }

  const progress = (currentStep / steps.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 max-w-4xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
              <Code className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold">CP Academy</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Step {currentStep} of {steps.length}
            </div>
            <Progress value={progress} className="w-32" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all",
                    currentStep >= step.id
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-400",
                  )}
                >
                  {currentStep > step.id ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <span className="text-sm font-medium">{step.id}</span>
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn("h-1 w-16 transition-all", currentStep > step.id ? "bg-blue-600" : "bg-gray-300")}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <h2 className="text-2xl font-bold">{steps[currentStep - 1].title}</h2>
            <p className="text-muted-foreground">{steps[currentStep - 1].description}</p>
          </div>
        </div>

        {/* Step Content */}
        <Card className="border-0 bg-white/60 backdrop-blur-sm shadow-xl min-h-[500px]">
          <CardContent className="p-8">
            {currentStep === 1 && <WelcomeStep />}
            {currentStep === 2 && <GoalsStep data={onboardingData} updateData={updateData} />}
            {currentStep === 3 && <ExperienceStep data={onboardingData} updateData={updateData} />}
            {currentStep === 4 && <ScheduleStep data={onboardingData} updateData={updateData} />}
            {currentStep === 5 && <InterestsStep data={onboardingData} updateData={updateData} />}
            {currentStep === 6 && <LearningStyleStep data={onboardingData} updateData={updateData} />}
            {currentStep === 7 && <AssessmentStep data={onboardingData} updateData={updateData} />}
            {currentStep === 8 && <CompleteStep data={onboardingData} />}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={prevStep} disabled={currentStep === 1} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {currentStep < steps.length ? (
            <Button
              onClick={nextStep}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={completeOnboarding}
              disabled={isLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              {isLoading ? "Setting up..." : "Complete Setup"}
              <CheckCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function WelcomeStep() {
  return (
    <div className="text-center space-y-6">
      <div className="flex justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600">
          <Trophy className="h-10 w-10 text-white" />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-3xl font-bold">Welcome to CP Academy!</h3>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          We're excited to help you master competitive programming. This quick setup will personalize your learning
          experience and create a roadmap tailored just for you.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-8">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h4 className="font-medium">Structured Learning</h4>
          <p className="text-sm text-muted-foreground">Follow a proven curriculum designed by experts</p>
        </div>

        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <h4 className="font-medium">Personalized Path</h4>
          <p className="text-sm text-muted-foreground">Get recommendations based on your goals and level</p>
        </div>

        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h4 className="font-medium">Track Progress</h4>
          <p className="text-sm text-muted-foreground">Monitor your improvement with detailed analytics</p>
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-4 mt-8">
        <p className="text-sm text-blue-800">
          <strong>Takes 3-5 minutes:</strong> Answer a few questions to get your personalized learning plan
        </p>
      </div>
    </div>
  )
}

function GoalsStep({ data, updateData }: { data: OnboardingData; updateData: Function }) {
  const goals = [
    {
      id: "contests",
      label: "Participate in Programming Contests",
      icon: Trophy,
      description: "Compete in Codeforces, AtCoder, etc.",
    },
    {
      id: "interviews",
      label: "Ace Technical Interviews",
      icon: Users,
      description: "Prepare for FAANG and top tech companies",
    },
    { id: "skills", label: "Improve Problem-Solving Skills", icon: Brain, description: "Develop algorithmic thinking" },
    { id: "career", label: "Advance My Career", icon: TrendingUp, description: "Stand out as a software engineer" },
    { id: "learning", label: "Learn for Fun", icon: Lightbulb, description: "Enjoy the challenge of algorithms" },
    { id: "academic", label: "Academic Requirements", icon: BookOpen, description: "Course assignments and projects" },
  ]

  const toggleGoal = (goalId: string) => {
    const currentGoals = data.goals || []
    const newGoals = currentGoals.includes(goalId)
      ? currentGoals.filter((g) => g !== goalId)
      : [...currentGoals, goalId]
    updateData("goals", newGoals)
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">What are your learning goals?</h3>
        <p className="text-muted-foreground">Select all that apply - this helps us customize your experience</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {goals.map((goal) => {
          const Icon = goal.icon
          const isSelected = data.goals?.includes(goal.id)

          return (
            <Card
              key={goal.id}
              className={cn(
                "cursor-pointer transition-all hover:shadow-md",
                isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200",
              )}
              onClick={() => toggleGoal(goal.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-lg",
                      isSelected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600",
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{goal.label}</h4>
                      {isSelected && <CheckCircle className="h-4 w-4 text-blue-600" />}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {data.goals?.length > 0 && (
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-green-800">
            <strong>Great choice!</strong> We'll tailor your learning path to focus on these goals.
          </p>
        </div>
      )}
    </div>
  )
}

function ExperienceStep({ data, updateData }: { data: OnboardingData; updateData: Function }) {
  const experienceLevels = [
    {
      id: "complete-beginner",
      title: "Complete Beginner",
      description: "New to programming and algorithms",
      details: "Perfect if you're just starting your coding journey",
      icon: "🌱",
    },
    {
      id: "some-programming",
      title: "Some Programming Experience",
      description: "Know basic programming but new to competitive programming",
      details: "You can write simple programs but haven't done algorithmic problems",
      icon: "🌿",
    },
    {
      id: "some-algorithms",
      title: "Some Algorithm Knowledge",
      description: "Familiar with basic data structures and algorithms",
      details: "You know arrays, loops, basic sorting but want to go deeper",
      icon: "🌳",
    },
    {
      id: "intermediate",
      title: "Intermediate",
      description: "Comfortable with most data structures and algorithms",
      details: "You've solved problems but want to improve systematically",
      icon: "🚀",
    },
    {
      id: "advanced",
      title: "Advanced",
      description: "Strong algorithmic background, looking to master advanced topics",
      details: "You're comfortable with complex algorithms and want expert-level skills",
      icon: "⭐",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">What's your current experience level?</h3>
        <p className="text-muted-foreground">This helps us recommend the right starting point for you</p>
      </div>

      <RadioGroup
        value={data.experience}
        onValueChange={(value) => updateData("experience", value)}
        className="space-y-3"
      >
        {experienceLevels.map((level) => (
          <div key={level.id} className="flex items-center space-x-3">
            <RadioGroupItem value={level.id} id={level.id} />
            <Label htmlFor={level.id} className="flex-1 cursor-pointer">
              <Card
                className={cn(
                  "transition-all hover:shadow-md",
                  data.experience === level.id ? "border-blue-500 bg-blue-50" : "border-gray-200",
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{level.icon}</span>
                    <div className="flex-1">
                      <h4 className="font-medium">{level.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{level.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">{level.details}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Label>
          </div>
        ))}
      </RadioGroup>

      {data.experience && (
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Perfect!</strong> We'll start you with content appropriate for your level and gradually increase
            difficulty.
          </p>
        </div>
      )}
    </div>
  )
}

function ScheduleStep({ data, updateData }: { data: OnboardingData; updateData: Function }) {
  const timeCommitment = data.timeCommitment || 30

  const getTimeDescription = (minutes: number) => {
    if (minutes <= 15) return "Quick daily practice"
    if (minutes <= 30) return "Focused learning sessions"
    if (minutes <= 60) return "Deep dive sessions"
    if (minutes <= 120) return "Intensive study periods"
    return "Marathon learning sessions"
  }

  const getWeeklyHours = (dailyMinutes: number) => {
    return Math.round(((dailyMinutes * 7) / 60) * 10) / 10
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">How much time can you dedicate daily?</h3>
        <p className="text-muted-foreground">We'll create a schedule that fits your lifestyle</p>
      </div>

      <div className="space-y-6">
        <div className="text-center">
          <div className="text-4xl font-bold text-blue-600 mb-2">{timeCommitment} minutes</div>
          <p className="text-muted-foreground">{getTimeDescription(timeCommitment)}</p>
          <p className="text-sm text-muted-foreground mt-1">≈ {getWeeklyHours(timeCommitment)} hours per week</p>
        </div>

        <div className="px-4">
          <Slider
            value={[timeCommitment]}
            onValueChange={(value) => updateData("timeCommitment", value[0])}
            max={180}
            min={10}
            step={5}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>10 min</span>
            <span>3 hours</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card
            className={cn(
              "cursor-pointer transition-all",
              timeCommitment <= 20 ? "border-blue-500 bg-blue-50" : "border-gray-200",
            )}
            onClick={() => updateData("timeCommitment", 15)}
          >
            <CardContent className="p-4 text-center">
              <Clock className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <h4 className="font-medium">Quick Learner</h4>
              <p className="text-sm text-muted-foreground">10-20 min/day</p>
              <p className="text-xs text-muted-foreground mt-1">Perfect for busy schedules</p>
            </CardContent>
          </Card>

          <Card
            className={cn(
              "cursor-pointer transition-all",
              timeCommitment > 20 && timeCommitment <= 60 ? "border-blue-500 bg-blue-50" : "border-gray-200",
            )}
            onClick={() => updateData("timeCommitment", 45)}
          >
            <CardContent className="p-4 text-center">
              <Target className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <h4 className="font-medium">Steady Progress</h4>
              <p className="text-sm text-muted-foreground">30-60 min/day</p>
              <p className="text-xs text-muted-foreground mt-1">Recommended for most learners</p>
            </CardContent>
          </Card>

          <Card
            className={cn(
              "cursor-pointer transition-all",
              timeCommitment > 60 ? "border-blue-500 bg-blue-50" : "border-gray-200",
            )}
            onClick={() => updateData("timeCommitment", 90)}
          >
            <CardContent className="p-4 text-center">
              <Zap className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <h4 className="font-medium">Intensive</h4>
              <p className="text-sm text-muted-foreground">1+ hours/day</p>
              <p className="text-xs text-muted-foreground mt-1">For serious competitors</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-green-50 rounded-lg p-4">
        <p className="text-sm text-green-800">
          <strong>Great!</strong> Consistency is more important than duration. We'll help you build a sustainable
          learning habit.
        </p>
      </div>
    </div>
  )
}

function InterestsStep({ data, updateData }: { data: OnboardingData; updateData: Function }) {
  const topics = [
    { id: "arrays", label: "Arrays & Strings", description: "Fundamental data structures", difficulty: "Beginner" },
    { id: "math", label: "Mathematics", description: "Number theory, combinatorics", difficulty: "Beginner" },
    { id: "greedy", label: "Greedy Algorithms", description: "Optimization techniques", difficulty: "Intermediate" },
    { id: "dp", label: "Dynamic Programming", description: "Complex optimization problems", difficulty: "Advanced" },
    { id: "graphs", label: "Graph Theory", description: "Networks and relationships", difficulty: "Intermediate" },
    { id: "trees", label: "Trees", description: "Hierarchical data structures", difficulty: "Intermediate" },
    { id: "strings", label: "String Algorithms", description: "Pattern matching, processing", difficulty: "Advanced" },
    { id: "geometry", label: "Computational Geometry", description: "Geometric algorithms", difficulty: "Advanced" },
  ]

  const toggleTopic = (topicId: string) => {
    const currentTopics = data.preferredTopics || []
    const newTopics = currentTopics.includes(topicId)
      ? currentTopics.filter((t) => t !== topicId)
      : [...currentTopics, topicId]
    updateData("preferredTopics", newTopics)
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
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Which topics interest you most?</h3>
        <p className="text-muted-foreground">Select 3-5 topics you'd like to focus on initially</p>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {topics.map((topic) => {
          const isSelected = data.preferredTopics?.includes(topic.id)

          return (
            <Card
              key={topic.id}
              className={cn(
                "cursor-pointer transition-all hover:shadow-md",
                isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200",
              )}
              onClick={() => toggleTopic(topic.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{topic.label}</h4>
                      {isSelected && <CheckCircle className="h-4 w-4 text-blue-600" />}
                    </div>
                    <p className="text-sm text-muted-foreground">{topic.description}</p>
                  </div>
                  <Badge className={getDifficultyColor(topic.difficulty)} variant="secondary">
                    {topic.difficulty}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {data.preferredTopics?.length > 0 && (
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Selected {data.preferredTopics.length} topics.</strong> We'll prioritize these in your learning
            path.
          </p>
        </div>
      )}
    </div>
  )
}

function LearningStyleStep({ data, updateData }: { data: OnboardingData; updateData: Function }) {
  const learningStyles = [
    {
      id: "visual",
      title: "Visual Learner",
      description: "I learn best with diagrams, animations, and visual explanations",
      icon: "👁️",
      features: ["Interactive visualizations", "Flowcharts and diagrams", "Step-by-step animations"],
    },
    {
      id: "hands-on",
      title: "Hands-on Learner",
      description: "I prefer to learn by doing and practicing immediately",
      icon: "✋",
      features: ["Immediate coding practice", "Interactive exercises", "Trial and error approach"],
    },
    {
      id: "theoretical",
      title: "Theoretical Learner",
      description: "I like to understand the theory and concepts first",
      icon: "📚",
      features: ["Detailed explanations", "Mathematical proofs", "Conceptual understanding"],
    },
    {
      id: "example-driven",
      title: "Example-driven Learner",
      description: "I learn best through worked examples and case studies",
      icon: "💡",
      features: ["Detailed walkthroughs", "Multiple examples", "Pattern recognition"],
    },
  ]

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">How do you learn best?</h3>
        <p className="text-muted-foreground">We'll adapt our teaching style to match your preferences</p>
      </div>

      <RadioGroup
        value={data.learningStyle}
        onValueChange={(value) => updateData("learningStyle", value)}
        className="space-y-4"
      >
        {learningStyles.map((style) => (
          <div key={style.id} className="flex items-center space-x-3">
            <RadioGroupItem value={style.id} id={style.id} />
            <Label htmlFor={style.id} className="flex-1 cursor-pointer">
              <Card
                className={cn(
                  "transition-all hover:shadow-md",
                  data.learningStyle === style.id ? "border-blue-500 bg-blue-50" : "border-gray-200",
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{style.icon}</span>
                    <div className="flex-1">
                      <h4 className="font-medium mb-1">{style.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{style.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {style.features.map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

function AssessmentStep({ data, updateData }: { data: OnboardingData; updateData: Function }) {
  const questions = [
    {
      id: "arrays",
      question: "How comfortable are you with array operations?",
      topic: "Arrays & Basic Data Structures",
    },
    {
      id: "complexity",
      question: "How well do you understand time complexity (Big O)?",
      topic: "Algorithm Analysis",
    },
    {
      id: "recursion",
      question: "How comfortable are you with recursive algorithms?",
      topic: "Recursion",
    },
    {
      id: "sorting",
      question: "How familiar are you with sorting algorithms?",
      topic: "Sorting & Searching",
    },
  ]

  const skillLevels = [
    { value: 1, label: "Never heard of it", color: "text-red-600" },
    { value: 2, label: "Heard of it", color: "text-orange-600" },
    { value: 3, label: "Basic understanding", color: "text-yellow-600" },
    { value: 4, label: "Comfortable", color: "text-blue-600" },
    { value: 5, label: "Very confident", color: "text-green-600" },
  ]

  const updateSkill = (questionId: string, value: number) => {
    const newAssessment = { ...data.skillAssessment, [questionId]: value }
    updateData("skillAssessment", newAssessment)
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Quick skill assessment</h3>
        <p className="text-muted-foreground">Help us understand your current knowledge level</p>
      </div>

      <div className="space-y-6">
        {questions.map((question) => (
          <Card key={question.id} className="border-gray-200">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-1">{question.question}</h4>
                  <p className="text-sm text-muted-foreground">{question.topic}</p>
                </div>

                <RadioGroup
                  value={data.skillAssessment[question.id]?.toString() || ""}
                  onValueChange={(value) => updateSkill(question.id, Number.parseInt(value))}
                  className="flex flex-wrap gap-2"
                >
                  {skillLevels.map((level) => (
                    <div key={level.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={level.value.toString()} id={`${question.id}-${level.value}`} />
                      <Label
                        htmlFor={`${question.id}-${level.value}`}
                        className={cn("cursor-pointer text-sm", level.color)}
                      >
                        {level.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {Object.keys(data.skillAssessment).length === questions.length && (
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-green-800">
            <strong>Assessment complete!</strong> We'll use this to customize your starting point and difficulty
            progression.
          </p>
        </div>
      )}
    </div>
  )
}

function CompleteStep({ data }: { data: OnboardingData }) {
  const getPersonalizedPlan = () => {
    const experience = data.experience
    const timeCommitment = data.timeCommitment
    const goals = data.goals || []

    const plan = {
      startingLevel: "Beginner",
      weeklyGoal: "3 topics",
      estimatedCompletion: "6 months",
      focusAreas: ["Implementation", "Basic Math"],
    }

    if (experience === "intermediate" || experience === "advanced") {
      plan.startingLevel = "Intermediate"
      plan.focusAreas = ["Dynamic Programming", "Graph Theory"]
      plan.estimatedCompletion = "4 months"
    }

    if (timeCommitment > 60) {
      plan.weeklyGoal = "5 topics"
      plan.estimatedCompletion = plan.estimatedCompletion.replace(/\d+/, (match) =>
        Math.max(1, Number.parseInt(match) - 2).toString(),
      )
    }

    if (goals.includes("contests")) {
      plan.focusAreas.push("Contest Strategies")
    }

    return plan
  }

  const plan = getPersonalizedPlan()

  return (
    <div className="text-center space-y-6">
      <div className="flex justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-green-600 to-blue-600">
          <CheckCircle className="h-10 w-10 text-white" />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-3xl font-bold">You're all set! 🎉</h3>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Based on your responses, we've created a personalized learning plan just for you.
        </p>
      </div>

      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-xl text-blue-800">Your Personalized Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{plan.startingLevel}</div>
              <div className="text-sm text-blue-700">Starting Level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{plan.weeklyGoal}</div>
              <div className="text-sm text-blue-700">Weekly Goal</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{plan.estimatedCompletion}</div>
              <div className="text-sm text-blue-700">To Proficiency</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{data.timeCommitment}min</div>
              <div className="text-sm text-blue-700">Daily Practice</div>
            </div>
          </div>

          <div className="text-center">
            <h4 className="font-medium text-blue-800 mb-2">Focus Areas</h4>
            <div className="flex flex-wrap justify-center gap-2">
              {plan.focusAreas.map((area, index) => (
                <Badge key={index} className="bg-blue-600 text-white">
                  {area}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h4 className="font-medium">Personalized Roadmap</h4>
          <p className="text-sm text-muted-foreground">Topics ordered by your goals and level</p>
        </div>

        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h4 className="font-medium">Daily Recommendations</h4>
          <p className="text-sm text-muted-foreground">Problems and tips tailored to your schedule</p>
        </div>

        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <h4 className="font-medium">Progress Tracking</h4>
          <p className="text-sm text-muted-foreground">Monitor your improvement over time</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
        <h4 className="font-medium mb-2">What's Next?</h4>
        <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-md mx-auto">
          <li>• Explore your personalized roadmap</li>
          <li>• Start with today's recommended problems</li>
          <li>• Join our community for support and tips</li>
          <li>• Track your progress and celebrate milestones</li>
        </ul>
      </div>
    </div>
  )
}
