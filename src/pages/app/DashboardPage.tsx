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
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-up">
      {/* Greeting Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
            Personal Atlas
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
            {getTimeGreeting()}, <span className="italic font-normal text-berry">{user?.displayName}</span>.
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            Take whatever pace feels steady today. There is no streak or schedule to keep up with here.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/check-in">
            <Button variant="outline">
              <Compass className="h-4 w-4 text-deep-pink" aria-hidden="true" />
              <span>{checkedInToday ? 'New check-in' : 'Daily check-in'}</span>
            </Button>
          </Link>
          <Link to="/reflection">
            <Button>
              <Feather className="h-4 w-4" aria-hidden="true" />
              <span>Start Reflection</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Quick Navigation Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/check-in', label: 'Emotional Check-in', sub: 'Name feelings', icon: Compass },
          { to: '/reflection', label: 'Reflection Space', sub: 'Guided writing', icon: Feather },
          { to: '/insights', label: 'Mood Insights', sub: 'View patterns', icon: BarChart3 },
          { to: '/activities', label: 'Wellness Resets', sub: 'Calm practices', icon: Leaf },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-atlas border border-charcoal/10 bg-white px-4 py-3.5 transition-all hover:border-deep-pink/35 hover:bg-pale-rose/50 shadow-atlas-soft"
            >
              <div className="flex items-center justify-between">
                <Icon
                  className="h-4 w-4 text-deep-pink transition-transform group-hover:scale-110"
                  aria-hidden="true"
                />
                <ArrowRight
                  className="h-3.5 w-3.5 text-mauve group-hover:text-deep-pink transition-colors"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-sm font-semibold text-charcoal">{item.label}</p>
              <p className="text-[11px] text-ink-muted">{item.sub}</p>
            </Link>
          );
        })}
      </div>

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
            <Card tone="berry" className="space-y-4 p-7">
              <div className="space-y-1.5">
                <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blush">
                  {checkedInToday ? 'Checked in today' : 'Today’s space is open'}
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-ivory pt-1">
                  {checkedInToday && latestCheckIn
                    ? `You noted feeling ${latestCheckIn.emotions
                        .map((id) => EMOTION_MAP[id]?.label.toLowerCase() ?? id)
                        .join(' & ')}.`
                    : 'How is your inner landscape right now?'}
                </h2>
              </div>

              {checkedInToday && latestCheckIn ? (
                <div className="space-y-4">
                  <p className="text-sm text-blush/90">
                    Intensity {latestCheckIn.intensity}/5
                    {latestCheckIn.energyLevel
                      ? ` · Energy ${latestCheckIn.energyLevel}/5`
                      : ''}
                    {latestCheckIn.contextTags.length > 0
                      ? ` · ${latestCheckIn.contextTags.join(', ')}`
                      : ''}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link to={`/reflection?checkInId=${encodeURIComponent(latestCheckIn.id)}`}>
                      <Button size="sm">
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
                <div className="space-y-4">
                  <p className="text-sm text-blush/90">
                    Name one or more feelings in under a minute, or step directly into the
                    Reflection Space whenever you are ready.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link to="/check-in">
                      <Button size="sm">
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

            {/* Personal Emotional Growth Insights */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-charcoal">
                  <BarChart3 className="h-5 w-5 text-deep-pink" aria-hidden="true" />
                  <h2 className="font-editorial text-xl font-medium">Mood Overview &amp; Insights</h2>
                </div>
                <Link
                  to="/insights"
                  className="text-xs font-semibold text-deep-pink hover:text-berry hover:underline underline-offset-4"
                >
                  View full insights
                </Link>
              </div>

              {checkIns.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-pale-rose p-4 border border-deep-pink/10">
                    <p className="text-xs text-ink-muted">Check-ins saved</p>
                    <p className="mt-1 font-editorial text-2xl font-medium text-charcoal">
                      {checkIns.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-pale-rose p-4 border border-deep-pink/10">
                    <p className="text-xs text-ink-muted">Reflections saved</p>
                    <p className="mt-1 font-editorial text-2xl font-medium text-charcoal">
                      {reflections.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-pale-rose p-4 border border-deep-pink/10">
                    <p className="text-xs text-ink-muted">Most noted feeling</p>
                    <p className="mt-1 font-editorial text-xl font-medium text-berry">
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

            {/* Recent Reflections & Check-ins */}
            <div className="grid gap-6 sm:grid-cols-2">
              <Card tone="ivory" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-lg font-medium text-charcoal">
                    Recent Check-ins
                  </h2>
                  <Link
                    to="/check-in"
                    className="text-xs font-semibold text-deep-pink hover:underline"
                  >
                    + New
                  </Link>
                </div>

                {checkIns.length === 0 ? (
                  <p className="text-xs text-ink-muted leading-relaxed">
                    No check-ins recorded yet. Whenever you check in, recent moments appear here.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {checkIns.slice(0, 3).map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl bg-white px-3.5 py-2.5 border border-charcoal/10 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-charcoal truncate">
                            {item.emotions.map((id) => EMOTION_MAP[id]?.label ?? id).join(', ')}
                          </span>
                          <Link
                            to={`/reflection?checkInId=${encodeURIComponent(item.id)}`}
                            className="font-semibold text-deep-pink hover:underline shrink-0"
                          >
                            Reflect
                          </Link>
                        </div>
                        <p className="text-[11px] text-ink-muted mt-0.5">
                          {new Date(item.createdAt).toLocaleDateString()} · Intensity {item.intensity}/5
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card tone="ivory" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-lg font-medium text-charcoal">
                    Recent Reflections
                  </h2>
                  <Link
                    to="/journal"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-deep-pink hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Journal ({reflections.length})</span>
                  </Link>
                </div>

                {reflections.length === 0 ? (
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Your saved reflections appear here privately once you store one from the
                    Reflection Space.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {reflections.slice(0, 3).map((refItem) => (
                      <li
                        key={refItem.id}
                        className="rounded-xl bg-white px-3.5 py-2.5 border border-charcoal/10 text-xs"
                      >
                        <Link to="/journal" className="block group">
                          <p className="font-semibold text-charcoal group-hover:text-deep-pink truncate">
                            {refItem.title}
                          </p>
                          <p className="text-[11px] text-ink-muted line-clamp-1 mt-0.5">
                            {refItem.userEntry}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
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
            <Card tone="pale-rose" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-berry">
                  <Leaf className="h-4 w-4 text-deep-pink" aria-hidden="true" />
                  <span>Gentle Activity Suggestion</span>
                </span>
                <span className="text-xs font-semibold text-berry">
                  {suggestedActivity.durationMinutes} min
                </span>
              </div>
              <h2 className="font-editorial text-xl font-medium text-charcoal">
                {suggestedActivity.title}
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">{suggestedActivity.purpose}</p>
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
              <h2 className="font-editorial text-lg font-medium text-charcoal">
                Privacy &amp; Care Pathways
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Link
                  to="/settings"
                  className="flex items-center gap-2 rounded-xl border border-charcoal/15 px-3.5 py-2.5 text-xs font-semibold text-charcoal hover:border-deep-pink/35 hover:bg-pale-rose"
                >
                  <Lock className="h-4 w-4 text-deep-pink shrink-0" aria-hidden="true" />
                  <span>AI consent &amp; data</span>
                </Link>
                <Link
                  to="/support"
                  className="flex items-center gap-2 rounded-xl border border-charcoal/15 px-3.5 py-2.5 text-xs font-semibold text-charcoal hover:border-deep-pink/35 hover:bg-pale-rose"
                >
                  <HeartHandshake className="h-4 w-4 text-berry shrink-0" aria-hidden="true" />
                  <span>Human support</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
