"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Send, Bot, User, Sparkles, BookOpen, Code, ExternalLink, Lightbulb } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  type: "user" | "bot"
  content: string
  timestamp: Date
  suggestions?: Suggestion[]
}

interface Suggestion {
  type: "tutorial" | "problem" | "resource" | "topic"
  title: string
  description: string
  difficulty?: "easy" | "medium" | "hard"
  url?: string
  platform?: string
  category?: string
}

const quickQuestions = [
  "How should I start learning dynamic programming?",
  "What are the best resources for binary search?",
  "Suggest problems for practicing graph algorithms",
  "How to approach constructive algorithm problems?",
  "What topics should I learn after basic data structures?",
  "Recommend resources for number theory",
  "How to improve my implementation skills?",
  "What's the learning path for advanced graph algorithms?",
]

// Knowledge base inspired by youkn0wwho.academy
const knowledgeBase: Record<string, { content: string; suggestions: Suggestion[] }> = {
  "dynamic programming": {
    content:
      "Dynamic Programming is one of the most important techniques in competitive programming. Start with understanding the core concepts: overlapping subproblems and optimal substructure. Begin with classic 1D DP problems, then move to 2D DP, and finally advanced topics like DP on trees and digit DP.",
    suggestions: [
      {
        type: "tutorial",
        title: "DP for Beginners - USACO Guide",
        description: "Comprehensive introduction to dynamic programming concepts",
        url: "https://usaco.guide/gold/intro-dp",
        category: "Tutorial",
      },
      {
        type: "tutorial",
        title: "Dynamic Programming Patterns",
        description: "Common DP patterns and when to apply them",
        url: "https://leetcode.com/discuss/general-discussion/458695/dynamic-programming-patterns",
        category: "Tutorial",
      },
      {
        type: "problem",
        title: "Fibonacci Number",
        description: "Classic DP problem to understand memoization",
        difficulty: "easy",
        platform: "LeetCode",
        category: "Basic DP",
      },
      {
        type: "problem",
        title: "Climbing Stairs",
        description: "Simple DP problem with clear recurrence relation",
        difficulty: "easy",
        platform: "LeetCode",
        category: "Basic DP",
      },
      {
        type: "problem",
        title: "Coin Change",
        description: "Classic DP problem for understanding bottom-up approach",
        difficulty: "medium",
        platform: "LeetCode",
        category: "Classic DP",
      },
      {
        type: "problem",
        title: "Longest Increasing Subsequence",
        description: "Important DP problem with O(n log n) optimization",
        difficulty: "medium",
        platform: "LeetCode",
        category: "Sequence DP",
      },
    ],
  },
  "binary search": {
    content:
      "Binary Search is a fundamental algorithm that every competitive programmer must master. Start with basic binary search on sorted arrays, then learn binary search on answer (also called parametric search). This technique is crucial for optimization problems where you need to find the minimum or maximum value that satisfies certain conditions.",
    suggestions: [
      {
        type: "tutorial",
        title: "Binary Search - USACO Guide",
        description: "Complete guide to binary search and its applications",
        url: "https://usaco.guide/silver/binary-search",
        category: "Tutorial",
      },
      {
        type: "tutorial",
        title: "Binary Search on Answer",
        description: "Learn the powerful technique of binary search on answer space",
        url: "https://cp-algorithms.com/num_methods/ternary_search.html",
        category: "Advanced Tutorial",
      },
      {
        type: "problem",
        title: "Binary Search",
        description: "Basic binary search implementation",
        difficulty: "easy",
        platform: "LeetCode",
        category: "Basic",
      },
      {
        type: "problem",
        title: "Aggressive Cows",
        description: "Classic binary search on answer problem",
        difficulty: "medium",
        platform: "SPOJ",
        category: "Binary Search on Answer",
      },
      {
        type: "problem",
        title: "Koko Eating Bananas",
        description: "Practice binary search on answer with real-world scenario",
        difficulty: "medium",
        platform: "LeetCode",
        category: "Binary Search on Answer",
      },
    ],
  },
  "graph algorithms": {
    content:
      "Graph algorithms are essential for competitive programming. Start with graph representation (adjacency list vs matrix), then learn DFS and BFS traversals. Master these basics before moving to shortest path algorithms (Dijkstra, Floyd-Warshall), minimum spanning trees (Kruskal, Prim), and advanced topics like network flows.",
    suggestions: [
      {
        type: "tutorial",
        title: "Graph Theory - CP-Algorithms",
        description: "Comprehensive coverage of graph algorithms",
        url: "https://cp-algorithms.com/graph/",
        category: "Tutorial",
      },
      {
        type: "tutorial",
        title: "Graph Algorithms Visualization",
        description: "Interactive visualizations to understand graph algorithms",
        url: "https://visualgo.net/en/graphds",
        category: "Interactive",
      },
      {
        type: "problem",
        title: "Number of Islands",
        description: "Practice DFS/BFS on 2D grid",
        difficulty: "medium",
        platform: "LeetCode",
        category: "Graph Traversal",
      },
      {
        type: "problem",
        title: "Course Schedule",
        description: "Topological sorting and cycle detection",
        difficulty: "medium",
        platform: "LeetCode",
        category: "Topological Sort",
      },
      {
        type: "problem",
        title: "Shortest Path in Binary Matrix",
        description: "BFS for shortest path problems",
        difficulty: "medium",
        platform: "LeetCode",
        category: "Shortest Path",
      },
    ],
  },
  "constructive algorithms": {
    content:
      "Constructive algorithms require you to build a solution step by step rather than finding an existing one. These problems test your logical reasoning and creativity. Focus on understanding the problem constraints, finding patterns, and building solutions incrementally. Practice with simple construction problems first.",
    suggestions: [
      {
        type: "tutorial",
        title: "Constructive Algorithms Guide",
        description: "Strategies for approaching constructive problems",
        url: "https://codeforces.com/blog/entry/57282",
        category: "Tutorial",
      },
      {
        type: "problem",
        title: "Beautiful Matrix",
        description: "Simple construction problem for beginners",
        difficulty: "easy",
        platform: "Codeforces",
        category: "Basic Construction",
      },
      {
        type: "problem",
        title: "Permutation",
        description: "Construct permutations with given properties",
        difficulty: "medium",
        platform: "Codeforces",
        category: "Permutation Construction",
      },
      {
        type: "problem",
        title: "Array Construction",
        description: "Build arrays satisfying specific conditions",
        difficulty: "medium",
        platform: "Codeforces",
        category: "Array Construction",
      },
    ],
  },
  "number theory": {
    content:
      "Number Theory is crucial for many competitive programming problems. Start with basic concepts like GCD, LCM, and prime numbers. Learn the Sieve of Eratosthenes for prime generation, modular arithmetic, and Fermat's Little Theorem. Advanced topics include Chinese Remainder Theorem and multiplicative functions.",
    suggestions: [
      {
        type: "tutorial",
        title: "Number Theory - CP-Algorithms",
        description: "Complete guide to number theory in competitive programming",
        url: "https://cp-algorithms.com/algebra/",
        category: "Tutorial",
      },
      {
        type: "tutorial",
        title: "Modular Arithmetic",
        description: "Essential modular arithmetic concepts and applications",
        url: "https://usaco.guide/gold/modular",
        category: "Tutorial",
      },
      {
        type: "problem",
        title: "GCD and LCM",
        description: "Basic number theory operations",
        difficulty: "easy",
        platform: "GeeksforGeeks",
        category: "Basic Math",
      },
      {
        type: "problem",
        title: "Prime Factorization",
        description: "Efficient prime factorization techniques",
        difficulty: "medium",
        platform: "SPOJ",
        category: "Prime Numbers",
      },
      {
        type: "problem",
        title: "Modular Exponentiation",
        description: "Fast exponentiation with modular arithmetic",
        difficulty: "medium",
        platform: "HackerRank",
        category: "Modular Arithmetic",
      },
    ],
  },
  implementation: {
    content:
      "Implementation problems test your ability to convert problem statements into working code efficiently. Focus on writing clean, readable code with good variable names. Practice common implementation patterns, handle edge cases carefully, and always test with sample inputs. Good implementation skills are fundamental for all other topics.",
    suggestions: [
      {
        type: "tutorial",
        title: "Implementation Tips",
        description: "Best practices for implementation problems",
        url: "https://usaco.guide/bronze/simulation",
        category: "Tutorial",
      },
      {
        type: "problem",
        title: "Watermelon",
        description: "Simple implementation problem for beginners",
        difficulty: "easy",
        platform: "Codeforces",
        category: "Basic Implementation",
      },
      {
        type: "problem",
        title: "Next Round",
        description: "Practice reading input and basic logic",
        difficulty: "easy",
        platform: "Codeforces",
        category: "Basic Implementation",
      },
      {
        type: "problem",
        title: "String Task",
        description: "String manipulation and implementation",
        difficulty: "easy",
        platform: "Codeforces",
        category: "String Implementation",
      },
    ],
  },
  "learning path": {
    content:
      "For competitive programming, follow this structured path: 1) Master fundamentals (time complexity, basic math), 2) Learn implementation and constructive algorithms, 3) Study data structures (arrays, stacks, queues, binary search), 4) Advanced data structures (trees, graphs), 5) Algorithm techniques (greedy, DP), 6) Advanced topics (advanced graphs, number theory, strings). Practice consistently and focus on understanding concepts deeply.",
    suggestions: [
      {
        type: "resource",
        title: "USACO Guide",
        description: "Structured learning path for competitive programming",
        url: "https://usaco.guide",
        category: "Learning Platform",
      },
      {
        type: "resource",
        title: "CP-Algorithms",
        description: "Comprehensive algorithms and data structures reference",
        url: "https://cp-algorithms.com",
        category: "Reference",
      },
      {
        type: "resource",
        title: "Codeforces",
        description: "Practice problems and participate in contests",
        url: "https://codeforces.com",
        category: "Practice Platform",
      },
      {
        type: "topic",
        title: "Start with Fundamentals",
        description: "Begin with time complexity and basic mathematical concepts",
        category: "Learning Path",
      },
    ],
  },
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      content:
        "Hi! I'm your CP Learning Guide, powered by the comprehensive curriculum from youkn0wwho.academy. I can help you understand topics, suggest learning resources, recommend practice problems, and guide your competitive programming journey. What would you like to learn about today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const generateResponse = (userInput: string): { content: string; suggestions: Suggestion[] } => {
    const input = userInput.toLowerCase()

    // Check for keywords in user input
    for (const [keyword, response] of Object.entries(knowledgeBase)) {
      if (input.includes(keyword.replace(/\s+/g, " "))) {
        return response
      }
    }

    // Check for specific topic requests
    if (input.includes("start") || input.includes("begin") || input.includes("beginner")) {
      return {
        content:
          "Great! For beginners, I recommend starting with the fundamentals. Begin with understanding time complexity, then move to basic math concepts, followed by implementation problems. This builds a strong foundation for advanced topics.",
        suggestions: [
          {
            type: "topic",
            title: "Time & Space Complexity",
            description: "Learn Big O notation and algorithm analysis",
            category: "Fundamentals",
          },
          {
            type: "topic",
            title: "Basic Math",
            description: "Essential mathematical concepts for CP",
            category: "Fundamentals",
          },
          {
            type: "topic",
            title: "Implementation",
            description: "Convert problem statements to working code",
            category: "Basic Techniques",
          },
          {
            type: "resource",
            title: "USACO Guide Bronze",
            description: "Beginner-friendly competitive programming guide",
            url: "https://usaco.guide/bronze",
            category: "Learning Resource",
          },
        ],
      }
    }

    if (input.includes("problem") && (input.includes("easy") || input.includes("beginner"))) {
      return {
        content:
          "Here are some excellent beginner-friendly problems to start your CP journey. Focus on implementation and basic problem-solving skills:",
        suggestions: [
          {
            type: "problem",
            title: "A+B Problem",
            description: "Classic first problem - read two numbers and output their sum",
            difficulty: "easy",
            platform: "Various",
            category: "Implementation",
          },
          {
            type: "problem",
            title: "Watermelon",
            description: "Simple logic problem about dividing watermelon",
            difficulty: "easy",
            platform: "Codeforces",
            category: "Implementation",
          },
          {
            type: "problem",
            title: "Way Too Long Words",
            description: "String manipulation and basic implementation",
            difficulty: "easy",
            platform: "Codeforces",
            category: "Strings",
          },
          {
            type: "problem",
            title: "Team",
            description: "Simple counting and decision making",
            difficulty: "easy",
            platform: "Codeforces",
            category: "Implementation",
          },
        ],
      }
    }

    // Default response
    return {
      content:
        "I'd be happy to help you with that! I can provide guidance on various competitive programming topics including data structures, algorithms, problem-solving techniques, and learning resources. Could you be more specific about what you'd like to learn? For example, you could ask about specific topics like dynamic programming, graph algorithms, or request beginner-friendly problems to practice.",
      suggestions: [
        {
          type: "resource",
          title: "youkn0wwho.academy",
          description: "Comprehensive competitive programming curriculum",
          url: "https://youkn0wwho.academy/topic-list",
          category: "Learning Platform",
        },
        {
          type: "topic",
          title: "View Learning Roadmap",
          description: "See the structured learning path for competitive programming",
          category: "Navigation",
        },
        {
          type: "resource",
          title: "CP-Algorithms",
          description: "Detailed algorithms and data structures reference",
          url: "https://cp-algorithms.com",
          category: "Reference",
        },
      ],
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    // Simulate AI thinking time
    setTimeout(
      () => {
        const response = generateResponse(input)
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "bot",
          content: response.content,
          timestamp: new Date(),
          suggestions: response.suggestions,
        }

        setMessages((prev) => [...prev, botMessage])
        setIsTyping(false)
      },
      800 + Math.random() * 1200,
    )
  }

  const handleQuickQuestion = (question: string) => {
    setInput(question)
    inputRef.current?.focus()
  }

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case "tutorial":
        return <BookOpen className="h-4 w-4" />
      case "problem":
        return <Code className="h-4 w-4" />
      case "resource":
        return <ExternalLink className="h-4 w-4" />
      case "topic":
        return <Lightbulb className="h-4 w-4" />
      default:
        return <Sparkles className="h-4 w-4" />
    }
  }

  const getSuggestionColor = (type: string) => {
    switch (type) {
      case "tutorial":
        return "bg-blue-50 hover:bg-blue-100 border-blue-200"
      case "problem":
        return "bg-green-50 hover:bg-green-100 border-green-200"
      case "resource":
        return "bg-purple-50 hover:bg-purple-100 border-purple-200"
      case "topic":
        return "bg-orange-50 hover:bg-orange-100 border-orange-200"
      default:
        return "bg-gray-50 hover:bg-gray-100 border-gray-200"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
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
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">CP Learning Guide</h1>
                <p className="text-sm text-muted-foreground">Powered by youkn0wwho.academy curriculum</p>
              </div>
            </div>
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <div className="mr-2 h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            Ready to Help
          </Badge>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Quick Questions Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  Quick Questions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left h-auto p-3 text-sm leading-relaxed hover:bg-purple-50"
                    onClick={() => handleQuickQuestion(question)}
                  >
                    {question}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-12rem)] flex flex-col border-0 bg-white/60 backdrop-blur-sm">
              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn("flex gap-3", message.type === "user" ? "justify-end" : "justify-start")}
                    >
                      {message.type === "bot" && (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex-shrink-0">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                      )}

                      <div
                        className={cn("max-w-[85%] space-y-3", message.type === "user" ? "items-end" : "items-start")}
                      >
                        <div
                          className={cn(
                            "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                            message.type === "user"
                              ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                              : "bg-white border shadow-sm",
                          )}
                        >
                          {message.content}
                        </div>

                        {message.suggestions && message.suggestions.length > 0 && (
                          <div className="space-y-2 w-full">
                            {message.suggestions.map((suggestion, index) => (
                              <Card
                                key={index}
                                className={cn(
                                  "border transition-all cursor-pointer",
                                  getSuggestionColor(suggestion.type),
                                )}
                              >
                                <CardContent className="p-3">
                                  <div className="flex items-start gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm flex-shrink-0">
                                      {getSuggestionIcon(suggestion.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <h4 className="font-medium text-sm">{suggestion.title}</h4>
                                        {suggestion.difficulty && (
                                          <Badge
                                            className={getDifficultyColor(suggestion.difficulty)}
                                            variant="secondary"
                                          >
                                            {suggestion.difficulty}
                                          </Badge>
                                        )}
                                        {suggestion.platform && (
                                          <Badge variant="outline" className="text-xs">
                                            {suggestion.platform}
                                          </Badge>
                                        )}
                                        {suggestion.category && (
                                          <Badge variant="outline" className="text-xs">
                                            {suggestion.category}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-xs text-muted-foreground leading-relaxed">
                                        {suggestion.description}
                                      </p>
                                    </div>
                                    {suggestion.url && (
                                      <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        )}
                      </div>

                      {message.type === "user" && (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex-shrink-0">
                          <User className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                      <div className="bg-white border rounded-2xl px-4 py-3">
                        <div className="flex gap-1">
                          <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div
                            className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          ></div>
                          <div
                            className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div ref={messagesEndRef} />
              </ScrollArea>

              {/* Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about CP topics, learning paths, problems, or resources..."
                    onKeyPress={(e) => e.key === "Enter" && handleSend()}
                    className="flex-1"
                  />
                  <Button onClick={handleSend} disabled={!input.trim() || isTyping}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Powered by youkn0wwho.academy curriculum • Ask about any CP topic or learning guidance
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
