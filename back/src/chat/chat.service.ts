import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ChatService {
  private base = 'https://api.groq.com/openai/v1';
  private apiKey = process.env.GROQ_API_KEY!;
  private model = process.env.GROQ_MODEL_NAME!;  // e.g. "llama-3.1-8b-instant:ft-cp-coach-..."

  async getRecommendations(handle: string): Promise<string> {
    const [{ data: ui }, { data: sr }] = await Promise.all([
      axios.get(`https://codeforces.com/api/user.info?handles=${handle}`),
      axios.get(`https://codeforces.com/api/user.status?handle=${handle}&count=10`)
    ]);
    const user = ui.result[0];
    const solved = sr.result.filter(s=>s.verdict==='OK')
                     .map(s=>s.problem.name).join(', ') || 'aucun';
    const messages = [
      { role: 'system', content: 'Tu es CP Coach, expert en Competitive Programming.' },
      { role: 'user', content: `Utilisateur ${handle}, rating ${user.rating}. Récents : ${solved}.`} 
    ];
    const resp = await axios.post(
      `${this.base}/chat/completions`,
      { model: this.model, messages, max_tokens:256, temperature:0.7 },
      { headers: { Authorization: `Bearer ${this.apiKey}` } }
    );
    return resp.data.choices[0].message.content;
  }
}
