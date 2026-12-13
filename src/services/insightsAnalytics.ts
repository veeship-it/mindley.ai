import { EMOTION_MAP } from '../../shared/emotions';
import type { CheckInRecord, EmotionId } from '../../shared/types';

export type InsightsWindow = '7d' | '30d';

export interface EmotionFrequencyItem {
  emotionId: EmotionId;
  label: string;
  count: number;
  color: string;
}

export interface TrendPoint {
  label: string;
  intensity: number;
  energyLevel: number | null;
}

export interface ComputedInsights {
  filteredCheckIns: CheckInRecord[];
  emotionFrequencies: EmotionFrequencyItem[];
  trendPoints: TrendPoint[];
  averageIntensity: number | null;
  averageEnergy: number | null;
  topContexts: { tag: string; count: number }[];
  patternSummary: string;
}

export function computeInsightsFromCheckIns(
  checkIns: CheckInRecord[],
  windowSize: InsightsWindow,
  now = new Date(),
): ComputedInsights {
  const days = windowSize === '7d' ? 7 : 30;
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);

  const filtered = [...checkIns]
    .filter((item) => new Date(item.createdAt).getTime() >= cutoff.getTime())
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  if (filtered.length === 0) {
    return {
      filteredCheckIns: [],
      emotionFrequencies: [],
      trendPoints: [],
      averageIntensity: null,
      averageEnergy: null,
      topContexts: [],
      patternSummary:
        'Not enough check-ins in this window yet to observe patterns. Saving a few check-ins over several days will reveal gentle trends here.',
    };
  }

  const emotionCounts = new Map<EmotionId, number>();
  const contextCounts = new Map<string, number>();
  let intensitySum = 0;
  let energySum = 0;
  let energyCount = 0;

  for (const item of filtered) {
    intensitySum += item.intensity;
    if (typeof item.energyLevel === 'number') {
      energySum += item.energyLevel;
      energyCount += 1;
    }
    for (const emotion of item.emotions) {
      emotionCounts.set(emotion, (emotionCounts.get(emotion) ?? 0) + 1);
    }
    for (const tag of item.contextTags) {
      contextCounts.set(tag, (contextCounts.get(tag) ?? 0) + 1);
    }
  }

  const emotionFrequencies: EmotionFrequencyItem[] = Array.from(emotionCounts.entries())
    .map(([emotionId, count]) => ({
      emotionId,
      label: EMOTION_MAP[emotionId]?.label ?? emotionId,
      count,
      color: EMOTION_MAP[emotionId]?.contourColor ?? '#30243D',
    }))
    .sort((a, b) => b.count - a.count);

  const trendPoints: TrendPoint[] = filtered.map((item) => ({
    label: new Date(item.createdAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    }),
    intensity: item.intensity,
    energyLevel: typeof item.energyLevel === 'number' ? item.energyLevel : null,
  }));

  const averageIntensity = Number((intensitySum / filtered.length).toFixed(1));
  const averageEnergy =
    energyCount > 0 ? Number((energySum / energyCount).toFixed(1)) : null;

  const topContexts = Array.from(contextCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const topEmotion = emotionFrequencies[0];
  const topContext = topContexts[0];
  const windowLabel = windowSize === '7d' ? 'past 7 days' : 'past 30 days';

  let patternSummary = `Across ${filtered.length} self-reported ${
    filtered.length === 1 ? 'check-in' : 'check-ins'
  } in the ${windowLabel}, `;

  if (topEmotion) {
    patternSummary += `${topEmotion.label.toLowerCase()} appeared most often (${topEmotion.count} ${
      topEmotion.count === 1 ? 'time' : 'times'
    })`;
  }
  if (averageEnergy !== null) {
    patternSummary += `, with an average reported energy of ${averageEnergy}/5`;
  }
  if (topContext) {
    patternSummary += `. "${topContext.tag}" was the most frequently noted context`;
  }
  patternSummary +=
    '. These are self-reported observations only, never clinical conclusions.';

  return {
    filteredCheckIns: filtered,
    emotionFrequencies,
    trendPoints,
    averageIntensity,
    averageEnergy,
    topContexts,
    patternSummary,
  };
}
