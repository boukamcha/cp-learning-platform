// Génère des dialogues JSONL pour fine-tuning
import fs from 'fs';
import axios from 'axios';

async function makeDataset(handle) {
  const { result: [user] } = (await axios.get(`https://codeforces.com/api/user.info?handles=${handle}`)).data;
  const subs = (await axios.get(`https://codeforces.com/api/user.status?handle=${handle}&count=20`)).data.result;
  const solved = subs.filter(s=>s.verdict==='OK').slice(-5)
                    .map(s=>`${s.problem.name} (${s.problem.rating})`)
                    .join(', ') || 'aucun';
  const msgUser = `Utilisateur ${handle}, rating ${user.rating}. Résolus récemment : ${solved}.`;
  const msgAssist = solved === 'aucun'
    ? "Commence par résoudre des problèmes simples sur les structures de données."
    : "Je recommande des exercices de DP et de graphes intermédiaires.";
  const obj = {
    messages: [
      { role: 'system', content: 'Tu es CP Coach, expert en Competitive Programming.' },
      { role: 'user', content: msgUser },
      { role: 'assistant', content: msgAssist }
    ]
  };
  fs.writeFileSync('cp_coach_ft.jsonl', JSON.stringify(obj) + '\n');
}

makeDataset(process.argv[2] || 'tourist');
