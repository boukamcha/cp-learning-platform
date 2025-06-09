const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

interface ChatResponse {
  response: string
  conversationId: string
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
    throw new Error("Failed to send message")
  }

  return response.json()
}

export async function getAdvice(handle: string): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/coach/advice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      handle,
    }),
    credentials: "include",
  })

  if (!response.ok) {
    throw new Error("Failed to get advice")
  }

  return response.json()
}

function extractHandle(text: string): string | null {
  const handleRegex = /(?:handle|cf|codeforces)[:\s]*([a-zA-Z0-9_-]+)/i
  const matches = text.match(handleRegex)
  return matches ? matches[1] : null
}

function parseSuggestions(response: string): any[] {
  try {
    const suggestionsMatch = response.match(/SUGGESTIONS:([\s\S]*)/)
    if (suggestionsMatch) {
      return JSON.parse(suggestionsMatch[1].trim())
    }
    return []
  } catch {
    return []
  }
}
export const  api = {
  sendChatMessage,
  getAdvice,
  extractHandle,
  parseSuggestions
}