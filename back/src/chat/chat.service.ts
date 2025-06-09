import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

type Message = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly apiKey = process.env.GROQ_API_KEY;
  private conversationHistory = new Map<string, Message[]>(); // Explicit type

  constructor(private readonly http: HttpService) {}

  private async fetchUserData(handle: string) {
    try {
      const [profile, submissions] = await Promise.all([
        firstValueFrom(this.http.get(`https://codeforces.com/api/user.info?handles=${handle}`)),
        firstValueFrom(this.http.get(`https://codeforces.com/api/user.status?handle=${handle}&count=10`))
      ]);

      return {
        rating: profile.data.result[0]?.rating || 'unrated',
        solved: submissions.data.result
          .filter((s: any) => s.verdict === 'OK')
          .slice(0, 5)
          .map((s: any) => ({
            name: s.problem.name,
            rating: s.problem.rating || '?',
            tags: s.problem.tags.join(', ')
          }))
      };
    } catch (error) {
      this.logger.error(`Codeforces API error: ${error.message}`);
      throw new Error('Failed to fetch user data');
    }
  }

  private async initConversation(handle: string): Promise<Message[]> {
    const { rating, solved } = await this.fetchUserData(handle);
    const problemList = solved.length > 0 
      ? solved.map(p => `- ${p.name} (${p.rating}) [${p.tags}]`).join('\n')
      : 'No recently solved problems';

    const initialPrompt: Message[] = [
      {
        role: "system",
        content: `You are CP_Coach...` // (keep your existing prompt)
      },
      {
        role: "user",
        content: `**My Handle**: ${handle}\n**Current Rating**: ${rating}\n**Recent Problems Solved**:\n${problemList}`
      }
    ];

    this.conversationHistory.set(handle, initialPrompt);
    return initialPrompt;
  }

  async chat(handle: string, userMessage: string) {
    try {
      let conversation = this.conversationHistory.get(handle);
      
      if (!conversation) {
        conversation = await this.initConversation(handle);
      }

      // Add user message
      const updatedConversation = [...conversation, { role: "user", content: userMessage } as Message];

      const response = await firstValueFrom(this.http.post(
        this.GROQ_URL,
        {
          model: 'llama3-8b-8192',
          messages: updatedConversation,
          temperature: 0.7,
          max_tokens: 1000
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      ));

      const aiResponse = response.data.choices[0].message.content;
      
      // Update conversation with AI response
      const finalConversation = [...updatedConversation, { role: "assistant", content: aiResponse } as Message];
      this.conversationHistory.set(handle, finalConversation);

      return {
        response: aiResponse,
        conversationId: handle
      };
    } catch (error) {
      this.logger.error(`Chat error: ${error.message}`);
      throw new Error('Failed to process chat message');
    }
  }

  async getAdvice(handle: string) {
    const response = await this.chat(handle, "Give me personalized practice recommendations");
    return response;
  }
}