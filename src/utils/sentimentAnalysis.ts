interface SentimentResult {
  score: number;
  label: 'positive' | 'neutral' | 'negative';
  emoji: string;
  color: string;
  bgColor: string;
}

export function analyzeSentiment(text: string): SentimentResult {
  const positiveWords = ['normal', 'healthy', 'good', 'improvement', 'stable', 'great'];
  const negativeWords = ['elevated', 'high', 'concern', 'abnormal', 'risk'];

  const lower = text.toLowerCase();
  const posCount = positiveWords.filter(w => lower.includes(w)).length;
  const negCount = negativeWords.filter(w => lower.includes(w)).length;

  if (posCount > negCount) {
    return { score: 0.7, label: 'positive', emoji: '😊', color: 'text-green-600', bgColor: 'bg-green-50' };
  } else if (negCount > posCount) {
    return { score: -0.3, label: 'negative', emoji: '⚠️', color: 'text-orange-600', bgColor: 'bg-orange-50' };
  }
  return { score: 0, label: 'neutral', emoji: '📊', color: 'text-blue-600', bgColor: 'bg-blue-50' };
}
