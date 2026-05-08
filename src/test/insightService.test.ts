import { describe, it, expect } from 'vitest';
import { generateDailyInsights, getDailyTip, getPhaseRecommendations } from '../services/insightService';

describe('insightService', () => {
  it('generateDailyInsights returns valid strings', () => {
    const insights = generateDailyInsights(1, 'menstrual', { estrogen: 'low', progesterone: 'low' }, []);
    expect(insights.length).toBeGreaterThan(0);
  });

  it('getDailyTip returns specific text for phase', () => {
    expect(getDailyTip('follicular')).toBeTypeOf('string');
  });

  it('getPhaseRecommendations returns diet, exercise, wellness', () => {
    const recs = getPhaseRecommendations('ovulation');
    expect(recs.diet.length).toBeGreaterThan(0);
    expect(recs.exercise.length).toBeGreaterThan(0);
    expect(recs.wellness.length).toBeGreaterThan(0);
  });
});
