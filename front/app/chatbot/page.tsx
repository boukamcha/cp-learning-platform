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
import { Message, Suggestion, QuickQuestion, KnowledgeBaseItem } from "../types"
import { api } from "@/lib/api"

const quickQuestions: QuickQuestion[] = [
  { question: "How should I start learning dynamic programming?" },
  { question: "What are the best resources for binary search?" },
  { question: "Suggest problems for practicing graph algorithms" },
  { question: "How to approach constructive algorithm problems?" },
  { question: "What topics should I learn after basic data structures?" },
  { question: "Recommend resources for number theory" },
  { question: "How to improve my implementation skills?" },
  { question: "What's the learning path for advanced graph algorithms?" },
]

const knowledgeBase: Record<string, KnowledgeBaseItem> = {
  "dynamic programming": {
    content: "Dynamic Programming is one of the most important techniques in competitive programming...",
    suggestions: [
      {
        type: "tutorial",
        title: "DP for Beginners - USACO Guide",
        description: "Comprehensive introduction to dynamic programming concepts",
        url: "https://usaco.guide/gold/intro-dp",
        category: "Tutorial",
      }
    ]
  }
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      content: "Hi! I'm your CP Learning Guide. What would you like to learn about today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [handle, setHandle] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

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

    try {
      
      const response = await api.sendChatMessage( input)
      console.log("API Response:", response)

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: response.response,
        timestamp: new Date(),
        suggestions: api.parseSuggestions(response.response),
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: "Sorry, I encountered an error. Please try again later.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleQuickQuestion = (question: string) => {
    setInput(question)
    inputRef.current?.focus()
  }

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800"
      case "medium": return "bg-yellow-100 text-yellow-800"
      case "hard": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case "tutorial": return <BookOpen className="h-4 w-4" />
      case "problem": return <Code className="h-4 w-4" />
      case "resource": return <ExternalLink className="h-4 w-4" />
      case "topic": return <Lightbulb className="h-4 w-4" />
      default: return <Sparkles className="h-4 w-4" />
    }
  }

  const getSuggestionColor = (type: string) => {
    switch (type) {
      case "tutorial": return "bg-blue-50 hover:bg-blue-100 border-blue-200"
      case "problem": return "bg-green-50 hover:bg-green-100 border-green-200"
      case "resource": return "bg-purple-50 hover:bg-purple-100 border-purple-200"
      case "topic": return "bg-orange-50 hover:bg-orange-100 border-orange-200"
      default: return "bg-gray-50 hover:bg-gray-100 border-gray-200"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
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
          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  Quick Questions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickQuestions.map((q, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left h-auto p-3 text-sm leading-relaxed hover:bg-purple-50"
                    onClick={() => handleQuickQuestion(q.question)}
                  >
                    {q.question}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-12rem)] flex flex-col border-0 bg-white/60 backdrop-blur-sm">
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

                      <div className={cn("max-w-[85%] space-y-3", message.type === "user" ? "items-end" : "items-start")}>
                        <div className={cn(
                          "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                          message.type === "user"
                            ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                            : "bg-white border shadow-sm",
                        )}>
                          {message.content}
                        </div>

                        {message.suggestions && message.suggestions.length > 0 && (
                          <div className="space-y-2 w-full">
                            {message.suggestions.map((suggestion, index) => (
                              <Card key={index} className={cn("border transition-all cursor-pointer", getSuggestionColor(suggestion.type))}>
                                <CardContent className="p-3">
                                  <div className="flex items-start gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm flex-shrink-0">
                                      {getSuggestionIcon(suggestion.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <h4 className="font-medium text-sm">{suggestion.title}</h4>
                                        {suggestion.difficulty && (
                                          <Badge className={getDifficultyColor(suggestion.difficulty)} variant="secondary">
                                            {suggestion.difficulty}
                                          </Badge>
                                        )}
                                        {suggestion.platform && (
                                          <Badge variant="outline" className="text-xs">
                                            {suggestion.platform}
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
                          <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                          <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div ref={messagesEndRef} />
              </ScrollArea>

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