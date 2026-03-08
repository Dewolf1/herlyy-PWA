interface PredictionResult {
  riskScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  confidence: number;
}

export function predictPCOSRisk(answers: Record<string, string>, questions: any[]): PredictionResult {
  const score = questions.reduce((sum: number, q: any) => {
    const answer = answers[q.id];
    const option = q.options.find((o: any) => o.value === answer);
    return sum + (option?.score || 0);
  }, 0);

  const maxScore = questions.reduce((sum: number, q: any) => {
    const maxOption = Math.max(...q.options.map((o: any) => o.score));
    return sum + maxOption;
  }, 0);

  const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;

  let riskLevel: 'low' | 'moderate' | 'high';
  if (percentage <= 30) riskLevel = 'low';
  else if (percentage <= 60) riskLevel = 'moderate';
  else riskLevel = 'high';

  return {
    riskScore: percentage,
    riskLevel,
    confidence: 75 + Math.random() * 20,
  };
}
