import { API_BASE_URL } from "./config"

/** The reason the API gave for a failed request. Validation errors come as a list. */
export async function getErrorMessage(response: Response, fallback: string): Promise<string> {
  const message = (await response.json().catch(() => null))?.message
  if (Array.isArray(message) && message.length > 0) return message.join(". ")
  return typeof message === "string" ? message : fallback
}

/** A roadmap resource the answer cites as [id]. */
export interface ChatSource {
  id: number
  title: string
  url: string
  topic: string
}

interface ChatResponse {
  response: string
  sources: ChatSource[]
}

export async function sendChatMessage( message: string): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/coach/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
    }),
    credentials: "include"
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Failed to send message"))
  }

  return response.json()
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { credentials: "include" })
  if (!response.ok) {
    throw new Error(`Request to ${path} failed with status ${response.status}`)
  }
  return response.json()
}

export interface RecommendedProblem {
  name: string
  link: string
  rating: number
  tags: string[]
  focusTags: string[]
}

export function getRecommendations(mode: "normal" | "challenge", limit: number) {
  return getJson<{ problems: RecommendedProblem[] }>(`/recommendation?mode=${mode}&limit=${limit}`)
}

export type Timeframe = "all-time" | "monthly" | "weekly"

export interface LeaderboardUser {
  id: number
  name: string
  xp: number
  level: number
  rank: number
  codeforcesHandle: string
  codeforcesRating: number
  problemsSolved: number
  topicsCompleted: number
  studyStreak: number
  weeklyXp: number
  monthlyXp: number
}

export interface Leaderboard {
  users: LeaderboardUser[]
  currentUser: LeaderboardUser | null
  totals: { users: number; problemsSolved: number; activeThisWeek: number }
}

export function getLeaderboard(timeframe: Timeframe) {
  return getJson<Leaderboard>(`/leaderboard?timeframe=${timeframe}`)
}

export const api = {
  sendChatMessage,
}
