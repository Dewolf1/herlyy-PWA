type ChatMessage = {
  sender: 'user' | 'ai';
  text: string;
};

type RequestBody = {
  userInput?: string;
  prefixContext?: string;
  history?: ChatMessage[];
};

type ApiRequest = {
  method?: string;
  body?: unknown;
};

type ApiResponse = {
  status: (statusCode: number) => {
    json: (body: unknown) => void;
  };
};

const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-2.5-flash'];

async function callGemini(model: string, apiKey: string, body: unknown) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server' });
    return;
  }

  const body = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}) as RequestBody;
  const userInput = body.userInput?.trim();

  if (!userInput) {
    res.status(400).json({ error: 'userInput is required' });
    return;
  }

  const history = (body.history || []).slice(-12);
  const historyStr = history
    .map((message) => `${message.sender === 'ai' ? 'Herlyy' : 'User'}: ${message.text}`)
    .join('\n');

  const requestBody = {
    systemInstruction: {
      parts: [{
        text: [
          'You are Herlyy AI, a warm, supportive PCOS wellness companion.',
          'Give concise, practical wellness guidance.',
          'Do not diagnose, prescribe, or replace a clinician.',
          'Encourage professional medical care for serious, unusual, or persistent symptoms.',
          `Current user context: ${body.prefixContext || 'No cycle context provided.'}`,
        ].join(' '),
      }],
    },
    contents: [{ role: 'user', parts: [{ text: `Previous Conversation:\n${historyStr}\n\nUser: ${userInput}` }] }],
  };

  for (const model of GEMINI_MODELS) {
    const response = await callGemini(model, apiKey, requestBody);
    if (response.ok) {
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        res.status(200).json({ text });
        return;
      }
    }
  }

  res.status(502).json({ error: 'AI provider did not return a usable response' });
}
