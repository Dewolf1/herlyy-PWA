import { auth } from '../lib/firebase';

interface ChatRequest {
  userInput: string;
  prefixContext: string;
  history: Array<{ sender: 'user' | 'ai'; text: string }>;
}

interface ChatResponse {
  text?: string;
  error?: string;
}

export async function fetchAiChatResponse(request: ChatRequest): Promise<string> {
  const endpoint = import.meta.env.VITE_AI_BACKEND_URL || '/api/ai-chat';
  const token = await auth.currentUser?.getIdToken();

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(request),
  });

  const data = await response.json().catch(() => ({})) as ChatResponse;

  if (!response.ok) {
    throw new Error(data.error || 'AI service request failed');
  }

  if (!data.text) {
    throw new Error('AI service returned an empty response');
  }

  return data.text;
}
