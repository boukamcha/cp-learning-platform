export interface Message {
  id: string
  type: "user" | "bot"
  content: string
  timestamp: Date
  suggestions?: Suggestion[]
}

export interface Suggestion {
  type: "tutorial" | "problem" | "resource" | "topic"
  title: string
  description: string
  difficulty?: "easy" | "medium" | "hard"
  url?: string
  platform?: string
  category?: string
}

export interface QuickQuestion {
  question: string
  icon?: React.ReactNode
}

export interface KnowledgeBaseItem {
  content: string
  suggestions: Suggestion[]
}