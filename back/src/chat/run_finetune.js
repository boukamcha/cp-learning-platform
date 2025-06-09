import fs from 'fs';
import axios from 'axios';

async function runFineTune() {
  const apiKey = process.env.GROQ_API_KEY;
  const upload = await axios.post(
    'https://api.groq.com/v1/files',
    fs.createReadStream('cp_coach_ft.jsonl'),
    { headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type':'application/jsonl' } }
  );
  const fileId = upload.data.id;
  console.log('Uploaded training file ID:', fileId);

  const res = await axios.post(
    'https://api.groq.com/v1/fine-tunes',
    { training_file: fileId, model: 'llama-3.1-8b-instant', suffix: 'cp-coach' },
    { headers: { Authorization: `Bearer ${apiKey}` } }
  );
  console.log('Fine-tune started:', res.data);
}

runFineTune();
