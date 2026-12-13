import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  Feather,
  HeartHandshake,
  Leaf,
  Lock,
} from 'lucide-react';
import { EMOTION_MAP } from '../../../shared/emotions';
import type {
  CheckInRecord,
  ReflectionRecord,
  SavedActivityRecord,
} from '../../../shared/types';
import { EmotionalAtlasVisual } from '../../components/atlas/EmotionalAtlasVisual';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { useAuth } from '../../context/AuthContext';
import { WELLNESS_ACTIVITIES } from '../../services/activitiesCatalog';
import {
  listCheckIns,
  listReflections,
  listSavedActivities,
} from '../../services/storageService';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function isSameCalendarDay(isoDate: string): boolean {
  const date = new Date(isoDate);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [activities, setActivities] = useState<SavedActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadOverview() {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const [ci, refs, acts] = await Promise.all([
          listCheckIns(user.uid, user.isDemo),
          listReflections(user.uid, user.isDemo),
          listSavedActivities(user.uid, user.isDemo),
        ]);
        if (!active) return;
        setCheckIns(ci);
        setReflections(refs);
        setActivities(acts);
      } catch {
        if (!active) return;
        setError('Could not load your recent overview right now.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadOverview();
    return () => {
      active = false;
    };
  }, [user]);

  const latestCheckIn = checkIns[0] ?? null;
  const checkedInToday = latestCheckIn ? isSameCalendarDay(latestCheckIn.createdAt) : false;

  // Match a gentle activity based on the latest check-in feeling without making clinical claims
  const suggestedActivity = (() => {
    const primary = latestCheckIn?.emotions[0];
    if (primary === 'anxious' || primary === 'overwhelmed') {
      return WELLNESS_ACTIVITIES.find((a) => a.id === 'box-breathing-slow') ?? WELLNESS_ACTIVITIES[0]!;
    }
    if (primary === 'sad' || primary === 'lonely') {
      return (
        WELLNESS_ACTIVITIES.find((a) => a.id === 'self-compassion-letter') ?? WELLNESS_ACTIVITIES[0]!
      );
    }
    if (primary === 'frustrated' || primary === 'exhausted') {
      return WELLNESS_ACTIVITIES.find((a) => a.id === 'evening-unclench') ?? WELLNESS_ACTIVITIES[0]!;
    }
    return WELLNESS_ACTIVITIES.find((a) => a.id === 'grounding-54321') ?? WELLNESS_ACTIVITIES[0]!;
  })();

  const mostFrequentEmotion = (() => {
    if (checkIns.length === 0) return null;
    const counts = new Map<string, number>();
    for (const item of checkIns) {
      for (const emo of item.emotions) {
        counts.set(emo, (counts.get(emo) ?? 0) + 1);
      }
    }
    let topId = '';
    let topCount = 0;
    for (const [id, count] of counts.entries()) {
      if (count > topCount) {
        topId = id;
        topCount = count;
      }
    }
    const def = EMOTION_MAP[topId as keyof typeof EMOTION_MAP];
    return def ? { label: def.label, count: topCount } : null;
  })();

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Greeting Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
            Personal Atlas
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-aubergine">
            {getTimeGreeting()}, {user?.displayName}.
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            Take whatever pace feels steady today. There is no schedule to keep up with here.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/check-in">
            <Button variant="outline">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>{checkedInToday ? 'New check-in' : 'Daily check-in'}</span>
            </Button>
          </Link>
          <Link to="/reflection">
            <Button variant="secondary">
              <Feather className="h-4 w-4" aria-hidden="true" />
              <span>Start Reflection</span>
            </Button>
          </Link>
        </div>
      </header>

      {error && (
        <Card tone="ivory" className="text-sm text-red-800">
          {error}
        </Card>
      )}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <LoadingSkeleton lines={5} />
          </Card>
          <Card className="lg:col-span-5">
            <LoadingSkeleton lines={5} />
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Today's Check-in Status */}
            <Card tone="aubergine" className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-lilac">
                    {checkedInToday ? 'Checked in today' : 'Today’s space is open'}
                  </span>
                  <h2 className="font-editorial text-2xl font-medium text-ivory pt-1">
                    {checkedInToday && latestCheckIn
                      ? `You noted feeling ${latestCheckIn.emotions
                          .map((id) => EMOTION_MAP[id]?.label.toLowerCase() ?? id)
                          .join(' & ')}.`
                      : 'How is your inner landscape right now?'}
                  </h2>
                </div>
              </div>

              {checkedInToday && latestCheckIn ? (
                <div className="space-y-3">
                  <p className="text-sm text-lilac/90">
                    Intensity {latestCheckIn.intensity}/5
                    {latestCheckIn.energyLevel
                      ? ` · Energy ${latestCheckIn.energyLevel}/5`
                      : ''}
                    {latestCheckIn.contextTags.length > 0
                      ? ` · ${latestCheckIn.contextTags.join(', ')}`
                      : ''}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link to={`/reflection?checkInId=${encodeURIComponent(latestCheckIn.id)}`}>
                      <Button variant="secondary" size="sm">
                        <span>Reflect on this check-in</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                    <Link to="/check-in">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-ivory hover:bg-white/10 hover:text-white"
                      >
                        Add another check-in
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-lilac/85">
                    Name one or more feelings in under a minute, or go straight to the Reflection
                    Space whenever you are ready.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link to="/check-in">
                      <Button variant="secondary" size="sm">
                        <span>Complete today’s check-in</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                    <Link to="/reflection">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-ivory hover:bg-white/10 hover:text-white"
                      >
                        Go straight to Reflection Space
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </Card>

            {/* Personal Emotional Insights Preview */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-aubergine">
                  <BarChart3 className="h-5 w-5 text-terracotta" aria-hidden="true" />
                  <h2 className="font-editorial text-xl font-medium">Emotional Insights</h2>
                </div>
                <Link
                  to="/insights"
                  className="text-xs font-semibold text-terracotta-dark hover:underline underline-offset-4"
                >
                  View full insights
                </Link>
              </div>

              {checkIns.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-ivory-warm p-4">
                    <p className="text-xs text-ink-muted">Check-ins saved</p>
                    <p className="mt-1 font-editorial text-2xl font-medium text-aubergine">
                      {checkIns.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-ivory-warm p-4">
                    <p className="text-xs text-ink-muted">Reflections saved</p>
                    <p className="mt-1 font-editorial text-2xl font-medium text-aubergine">
                      {reflections.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-ivory-warm p-4">
                    <p className="text-xs text-ink-muted">Most noted feeling</p>
                    <p className="mt-1 font-editorial text-xl font-medium text-aubergine">
                      {mostFrequentEmotion ? mostFrequentEmotion.label : '—'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-ink-muted">
                  Your insights are built strictly from your own check-ins. Once you save your first
                  check-in, your emotional patterns and energy notes will appear here.
                </p>
              )}
            </Card>

            {/* Recent Check-in Summary */}
            <Card tone="ivory" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-xl font-medium text-aubergine">
                  Recent Check-ins
                </h2>
                <Link
                  to="/journal"
                  className="inline-flex items-center gap-1 text-xs font-medium text-aubergine hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Journal ({reflections.length})</span>
                </Link>
              </div>

              {checkIns.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No check-ins recorded yet. Whenever you check in, your recent moments appear
                  here.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {checkIns.slice(0, 3).map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 border border-aubergine/10 text-sm"
                    >
                      <div>
                        <p className="font-medium text-aubergine">
                          {item.emotions.map((id) => EMOTION_MAP[id]?.label ?? id).join(', ')}
                          {item.isSample && (
                            <span className="ml-2 rounded-full bg-lilac-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-aubergine">
                              Sample Demo
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {new Date(item.createdAt).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          · Intensity {item.intensity}/5
                        </p>
                      </div>
                      <Link
                        to={`/reflection?checkInId=${encodeURIComponent(item.id)}`}
                        className="text-xs font-medium text-terracotta-dark hover:underline"
                      >
                        Reflect
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-6">
            <EmotionalAtlasVisual
              activeEmotions={latestCheckIn?.emotions ?? ['calm']}
              intensity={latestCheckIn?.intensity ?? 2}
              compact
              caption={
                latestCheckIn
                  ? 'Reflecting the feelings from your most recent check-in.'
                  : 'Your Atlas updates naturally as you save check-ins.'
              }
            />

            {/* Suggested Wellness Activity */}
            <Card tone="sage" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-aubergine">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                  <span>Gentle Activity Suggestion</span>
                </span>
                <span className="text-xs font-medium text-aubergine/80">
                  {suggestedActivity.durationMinutes} min
                </span>
              </div>
              <h2 className="font-editorial text-xl font-medium text-aubergine">
                {suggestedActivity.title}
              </h2>
              <p className="text-sm leading-relaxed text-ink">{suggestedActivity.purpose}</p>
              <div className="flex items-center justify-between pt-1">
                <Link to={`/activities?focus=${encodeURIComponent(suggestedActivity.id)}`}>
                  <Button size="sm">Open activity</Button>
                </Link>
                <span className="text-xs text-ink-muted">
                  {activities.length} saved {activities.length === 1 ? 'activity' : 'activities'}
                </span>
              </div>
            </Card>

            {/* Visible Privacy & Safety Entry Points */}
            <Card className="space-y-3">
              <h2 className="font-editorial text-lg font-medium text-aubergine">
                Privacy &amp; Care Pathways
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Link
                  to="/settings"
                  className="flex items-center gap-2 rounded-xl border border-aubergine/15 px-3.5 py-2.5 text-xs font-medium text-aubergine hover:bg-ivory-warm"
                >
                  <Lock className="h-4 w-4 text-sage-dark shrink-0" aria-hidden="true" />
                  <span>AI consent &amp; data controls</span>
                </Link>
                <Link
                  to="/support"
                  className="flex items-center gap-2 rounded-xl border border-aubergine/15 px-3.5 py-2.5 text-xs font-medium text-aubergine hover:bg-ivory-warm"
                >
                  <HeartHandshake className="h-4 w-4 text-terracotta shrink-0" aria-hidden="true" />
                  <span>Human &amp; crisis support</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
