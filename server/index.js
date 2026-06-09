import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { analyzeChart, chat } from './analyze.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.post('/api/analyze', async (req, res) => {
  try {
    const { image, images, note } = req.body;
    const imageList = images || (image ? [image] : []);

    if (imageList.length === 0) {
      return res.status(400).json({ error: 'No chart image provided.' });
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
      return res.status(500).json({ error: 'OPENAI_API_KEY is not configured. Add it to .env file.' });
    }

    const result = await analyzeChart(imageList, note);
    res.json({ analysis: result });
  } catch (err) {
    console.error('Analysis error:', err.message);
    res.status(500).json({ error: err.message || 'Analysis failed.' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'No messages provided.' });
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
      return res.status(500).json({ error: 'OPENAI_API_KEY is not configured. Add it to .env file.' });
    }

    const result = await chat(messages);
    res.json({ reply: result });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: err.message || 'Chat failed.' });
  }
});

app.listen(PORT, () => {
  console.log(`🛡️  Roje server running on http://localhost:${PORT}`);
});
