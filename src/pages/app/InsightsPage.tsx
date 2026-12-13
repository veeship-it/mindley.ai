import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { BarChart3, BookOpen, Compass, Info, Sparkles } from 'lucide-react';
import { EMOTION_MAP } from '../../../shared/emotions';
import type { CheckInRecord, ReflectionRecord } from '../../../shared/types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';
import {
  computeInsightsFromCheckIns,
  type InsightsWindow,
} from '../../services/insightsAnalytics';
import {
  listCheckIns,
  listReflections,
  loadSampleDataIntoDemoStore,
} from '../../services/storageService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

export const InsightsPage: React.FC = () => {
  const { user } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [windowSize, setWindowSize] = useState<InsightsWindow>('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [ci, refs] = await Promise.all([
        listCheckIns(user.uid, user.isDemo),
        listReflections(user.uid, user.isDemo),
      ]);
      setCheckIns(ci);
      setReflections(refs);
    } catch {
      setError('Could not load your emotional insights right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const insights = useMemo(
    () => computeInsightsFromCheckIns(checkIns, windowSize),
    [checkIns, windowSize],
  );

  const hasSampleData = checkIns.some((c) => c.isSample);

  const handleLoadDemoSample = async () => {
    if (!user?.isDemo) return;
    loadSampleDataIntoDemoStore();
    await loadData();
  };

  const frequencyChartData = {
    labels: insights.emotionFrequencies.map((item) => item.label),
    datasets: [
      {
        label: 'Times noted',
        data: insights.emotionFrequencies.map((item) => item.count),
        backgroundColor: insights.emotionFrequencies.map((item) => item.color),
        borderRadius: 8,
      },
    ],
  };

  const trendChartData = {
    labels: insights.trendPoints.map((p) => p.label),
    datasets: [
      {
        label: 'Emotional intensity (1-5)',
        data: insights.trendPoints.map((p) => p.intensity),
        borderColor: '#C96E54',
        backgroundColor: 'rgba(201, 110, 84, 0.15)',
        tension: 0.3,
        pointRadius: 4,
      },
      {
        label: 'Energy level (1-5)',
        data: insights.trendPoints.map((p) => p.energyLevel),
        borderColor: '#798971',
        backgroundColor: 'rgba(168, 182, 160, 0.2)',
        tension: 0.3,
        spanGaps: true,
        pointRadius: 4,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
            Emotional Insights
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-aubergine">
            Patterns in your own landscape
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl">
            Generated solely from your self-reported check-ins and reflections — never invented data
            or medical diagnoses.
          </p>
        </div>

        <div
          role="group"
          aria-label="Timeframe filter"
          className="inline-flex rounded-full border border-aubergine/15 bg-white p-1 self-start"
        >
          {(
            [
              { id: '7d', label: 'Weekly (7d)' },
              { id: '30d', label: 'Monthly (30d)' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={windowSize === option.id}
              onClick={() => setWindowSize(option.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                windowSize === option.id
                  ? 'bg-aubergine text-ivory'
                  : 'text-ink-muted hover:text-aubergine'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      {hasSampleData && (
        <StatusBanner
          kind="info"
          title="Sample Demo Data Included"
          message="Some entries below are clearly labelled sample demo records loaded for demonstration. You can clear them anytime in Settings."
        />
      )}

      {error && <StatusBanner kind="error" message={error} />}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <LoadingSkeleton lines={6} />
          </Card>
          <Card>
            <LoadingSkeleton lines={6} />
          </Card>
        </div>
      ) : insights.filteredCheckIns.length === 0 ? (
        <Card tone="ivory" className="p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-lilac-soft text-aubergine">
            <BarChart3 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-2xl font-medium text-aubergine">
            More check-ins needed for {windowSize === '7d' ? 'weekly' : 'monthly'} charts
          </h2>
          <p className="text-sm text-ink-muted max-w-lg mx-auto leading-relaxed">
            MINDELY AI never invents placeholder mood charts as if they were your own history. Save
            one or more emotional check-ins to start seeing your emotion frequency, intensity, and
            energy patterns here.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/check-in">
              <Button variant="secondary">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Complete a Check-in</span>
              </Button>
            </Link>
            {user?.isDemo && (
              <Button variant="outline" onClick={() => void handleLoadDemoSample()}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Load Sample Demo Data</span>
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          {/* Summary Banner */}
          <Card tone="lilac" className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-aubergine">
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>Observed Pattern Summary</span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-ink">
              {insights.patternSummary}
            </p>
          </Card>

          {/* Key Figures */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="text-xs text-ink-muted">Check-ins in timeframe</p>
              <p className="mt-1 font-editorial text-3xl font-medium text-aubergine">
                {insights.filteredCheckIns.length}
              </p>
            </Card>
            <Card>
              <p className="text-xs text-ink-muted">Average intensity</p>
              <p className="mt-1 font-editorial text-3xl font-medium text-aubergine">
                {insights.averageIntensity ?? '—'}
                <span className="text-sm font-sans text-ink-muted"> / 5</span>
              </p>
            </Card>
            <Card>
              <p className="text-xs text-ink-muted">Average energy</p>
              <p className="mt-1 font-editorial text-3xl font-medium text-aubergine">
                {insights.averageEnergy ?? '—'}
                {insights.averageEnergy !== null && (
                  <span className="text-sm font-sans text-ink-muted"> / 5</span>
                )}
              </p>
            </Card>
            <Card>
              <p className="text-xs text-ink-muted">Saved reflections</p>
              <p className="mt-1 font-editorial text-3xl font-medium text-aubergine">
                {reflections.length}
              </p>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-medium text-aubergine">
                  Emotion Frequency
                </h2>
                <p className="text-xs text-ink-muted">
                  How often each feeling appeared in your check-ins.
                </p>
              </div>
              <div className="h-64">
                <Bar
                  data={frequencyChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, ticks: { stepSize: 1 } },
                    },
                  }}
                />
              </div>
            </Card>

            <Card className="space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-medium text-aubergine">
                  Intensity &amp; Energy Trend
                </h2>
                <p className="text-xs text-ink-muted">
                  Comparing self-reported emotional intensity and energy over time.
                </p>
              </div>
              <div className="h-64">
                <Line
                  data={trendChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: { min: 1, max: 5, ticks: { stepSize: 1 } },
                    },
                  }}
                />
              </div>
            </Card>
          </div>

          {/* Context Tags & Mood/Reflection History */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card tone="ivory" className="lg:col-span-5 space-y-4">
              <h2 className="font-editorial text-xl font-medium text-aubergine">
                Recurring Contexts
              </h2>
              {insights.topContexts.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No optional context tags were attached to check-ins in this period.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {insights.topContexts.map((ctx) => (
                    <li
                      key={ctx.tag}
                      className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm border border-aubergine/10"
                    >
                      <span className="font-medium text-aubergine">{ctx.tag}</span>
                      <span className="text-xs text-ink-muted">{ctx.count}×</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-aubergine/10">
                Co-occurring feelings and contexts are helpful prompts for personal reflection,
                never proof of cause or a clinical finding.
              </p>
            </Card>

            <Card className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-xl font-medium text-aubergine">
                  Recent Mood &amp; Reflection History
                </h2>
                <Link
                  to="/journal"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-dark hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Journal</span>
                </Link>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {insights.filteredCheckIns
                  .slice()
                  .reverse()
                  .map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-aubergine/10 bg-ivory/40 px-4 py-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-aubergine">
                          {item.emotions.map((id) => EMOTION_MAP[id]?.label ?? id).join(', ')}
                          {item.isSample && (
                            <span className="ml-2 rounded-full bg-lilac-soft px-2 py-0.5 text-[10px] font-semibold uppercase text-aubergine">
                              Sample Demo
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-ink-muted">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted mt-1">
                        Intensity {item.intensity}/5
                        {item.energyLevel ? ` · Energy ${item.energyLevel}/5` : ''}
                        {item.note ? ` · "${item.note}"` : ''}
                      </p>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
