import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Edit3, Feather, Search, Sparkles, Trash2 } from 'lucide-react';
import { EMOTION_CATALOG, EMOTION_MAP } from '../../../shared/emotions';
import type { EmotionId, ReflectionRecord } from '../../../shared/types';
import { journalUpdateSchema } from '../../../shared/validation';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';
import {
  deleteReflection,
  listReflections,
  updateReflection,
} from '../../services/storageService';

export const JournalPage: React.FC = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<ReflectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [emotionFilter, setEmotionFilter] = useState<'all' | EmotionId>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Edit mode state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editEntry, setEditEntry] = useState('');
  const [editNextStep, setEditNextStep] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<ReflectionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function fetchJournal() {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const list = await listReflections(user.uid, user.isDemo);
        if (!active) return;
        setEntries(list);
        if (list[0]) {
          setSelectedId(list[0].id);
        }
      } catch {
        if (!active) return;
        setError('Could not load your saved journal entries right now.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchJournal();
    return () => {
      active = false;
    };
  }, [user]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((item) => {
      const matchesEmotion =
        emotionFilter === 'all' || item.emotions.includes(emotionFilter);
      if (!matchesEmotion) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.userEntry.toLowerCase().includes(q) ||
        (item.selectedNextStep?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, searchQuery, emotionFilter]);

  const selectedEntry =
    filteredEntries.find((e) => e.id === selectedId) ?? filteredEntries[0] ?? null;

  const beginEdit = (entry: ReflectionRecord) => {
    setEditTitle(entry.title);
    setEditEntry(entry.userEntry);
    setEditNextStep(entry.selectedNextStep ?? '');
    setEditing(true);
    setError(null);
    setStatusMessage(null);
  };

  const handleSaveEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !selectedEntry) return;
    setError(null);

    const parsed = journalUpdateSchema.safeParse({
      title: editTitle,
      userEntry: editEntry,
      selectedNextStep: editNextStep.trim() || undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your edited journal fields.');
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await updateReflection(user.uid, user.isDemo, selectedEntry.id, {
        title: parsed.data.title,
        userEntry: parsed.data.userEntry,
        selectedNextStep: parsed.data.selectedNextStep,
      });
      if (updated) {
        setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      }
      setEditing(false);
      setStatusMessage('Journal entry updated.');
    } catch {
      setError('Could not update this journal entry. Please try again.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user || !deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteReflection(user.uid, user.isDemo, deleteTarget.id);
      const remaining = entries.filter((item) => item.id !== deleteTarget.id);
      setEntries(remaining);
      if (selectedId === deleteTarget.id) {
        setSelectedId(remaining[0]?.id ?? null);
        setEditing(false);
      }
      setDeleteTarget(null);
      setStatusMessage('Reflection deleted permanently.');
    } catch {
      setError('Could not delete that entry right now.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
            My Journal
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-aubergine">
            Your private archive of reflections
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            Only visible under your account. Read, edit, or delete entries whenever you choose.
          </p>
        </div>

        <Link to="/reflection">
          <Button variant="secondary">
            <Feather className="h-4 w-4" aria-hidden="true" />
            <span>New Reflection</span>
          </Button>
        </Link>
      </header>

      {error && <StatusBanner kind="error" message={error} />}
      {statusMessage && <StatusBanner kind="success" message={statusMessage} />}

      {loading ? (
        <Card>
          <LoadingSkeleton lines={6} />
        </Card>
      ) : entries.length === 0 ? (
        <Card tone="ivory" className="p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-lilac-soft text-aubergine">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-editorial text-2xl font-medium text-aubergine">
            Your journal is ready whenever you are
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
            Nothing has been saved here yet. Head to the Reflection Space when you want to capture a
            thought or reflection privately.
          </p>
          <Link to="/reflection" className="inline-block pt-1">
            <Button variant="secondary">Open Reflection Space</Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Search and Filter Controls */}
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-7 relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search journal reflections"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, words, or next step..."
                className="w-full rounded-full border border-aubergine/15 bg-white pl-10 pr-4 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <select
                aria-label="Filter journal by feeling"
                value={emotionFilter}
                onChange={(e) => setEmotionFilter(e.target.value as 'all' | EmotionId)}
                className="w-full rounded-full border border-aubergine/15 bg-white px-4 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              >
                <option value="all">All feelings ({entries.length})</option>
                {EMOTION_CATALOG.map((emo) => (
                  <option key={emo.id} value={emo.id}>
                    {emo.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <Card tone="ivory" className="p-8 text-center space-y-2">
              <p className="font-medium text-aubergine">No reflections match your filter</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setEmotionFilter('all');
                }}
                className="text-sm font-medium text-terracotta-dark underline"
              >
                Clear search &amp; filter
              </button>
            </Card>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              {/* Entry List */}
              <div className="lg:col-span-5 space-y-3">
                {filteredEntries.map((item) => {
                  const isActive = selectedEntry?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setEditing(false);
                      }}
                      className={`w-full rounded-atlas border p-4 text-left transition-all ${
                        isActive
                          ? 'border-aubergine bg-aubergine text-ivory shadow-atlas-soft'
                          : 'border-aubergine/10 bg-white text-ink hover:border-aubergine/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className={isActive ? 'text-lilac' : 'text-ink-muted'}>
                          {new Date(item.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {item.aiResponse && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                isActive
                                  ? 'bg-white/15 text-ivory'
                                  : 'bg-lilac-soft text-aubergine'
                              }`}
                            >
                              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                              AI
                            </span>
                          )}
                          {item.isSample && (
                            <span className="rounded-full bg-terracotta/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-terracotta-light">
                              Sample
                            </span>
                          )}
                        </div>
                      </div>
                      <h2 className="mt-1.5 font-editorial text-lg font-medium line-clamp-1">
                        {item.title}
                      </h2>
                      <p
                        className={`mt-1 text-xs line-clamp-2 ${
                          isActive ? 'text-ivory/80' : 'text-ink-muted'
                        }`}
                      >
                        {item.userEntry}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Detail / Edit Pane */}
              {selectedEntry && (
                <Card className="lg:col-span-7 p-6 sm:p-8 space-y-6">
                  {editing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-editorial text-2xl font-medium text-aubergine">
                          Edit reflection
                        </h2>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditing(false)}
                        >
                          Cancel
                        </Button>
                      </div>

                      <div>
                        <label
                          htmlFor="edit-journal-title"
                          className="block text-xs font-medium text-ink-muted mb-1"
                        >
                          Title
                        </label>
                        <input
                          id="edit-journal-title"
                          type="text"
                          maxLength={120}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-xl border border-aubergine/20 px-3.5 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-journal-body"
                          className="block text-xs font-medium text-ink-muted mb-1"
                        >
                          Reflection text
                        </label>
                        <textarea
                          id="edit-journal-body"
                          rows={6}
                          maxLength={4000}
                          value={editEntry}
                          onChange={(e) => setEditEntry(e.target.value)}
                          className="w-full rounded-xl border border-aubergine/20 px-3.5 py-2.5 text-sm leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-journal-step"
                          className="block text-xs font-medium text-ink-muted mb-1"
                        >
                          Selected next step (optional)
                        </label>
                        <input
                          id="edit-journal-step"
                          type="text"
                          maxLength={260}
                          value={editNextStep}
                          onChange={(e) => setEditNextStep(e.target.value)}
                          className="w-full rounded-xl border border-aubergine/20 px-3.5 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button type="submit" isLoading={savingEdit} loadingText="Saving...">
                          Save changes
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setEditing(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-aubergine/10 pb-4">
                        <div>
                          <p className="text-xs text-ink-muted">
                            {new Date(selectedEntry.createdAt).toLocaleString(undefined, {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </p>
                          <h2 className="mt-1 font-editorial text-2xl font-medium text-aubergine">
                            {selectedEntry.title}
                          </h2>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {selectedEntry.emotions.map((emo) => (
                              <span
                                key={emo}
                                className="rounded-full bg-ivory-warm px-2.5 py-0.5 text-xs font-medium text-aubergine"
                              >
                                {EMOTION_MAP[emo]?.label ?? emo}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => beginEdit(selectedEntry)}
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-700 hover:bg-red-50"
                            onClick={() => setDeleteTarget(selectedEntry)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          Your words
                        </p>
                        <p className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed text-ink">
                          {selectedEntry.userEntry}
                        </p>
                      </div>

                      {selectedEntry.followUpAnswer && (
                        <div className="rounded-xl bg-ivory-warm p-4 space-y-1">
                          <p className="text-xs font-semibold text-aubergine">
                            {selectedEntry.followUpQuestion || 'Follow-up reflection'}
                          </p>
                          <p className="text-sm text-ink-muted">{selectedEntry.followUpAnswer}</p>
                        </div>
                      )}

                      {selectedEntry.selectedNextStep && (
                        <div className="rounded-xl bg-sage-soft/70 p-4 space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-aubergine">
                            Chosen next step
                          </p>
                          <p className="text-sm font-medium text-aubergine">
                            {selectedEntry.selectedNextStep}
                          </p>
                        </div>
                      )}

                      {selectedEntry.aiResponse && (
                        <div className="rounded-xl border border-lilac bg-lilac-soft/40 p-5 space-y-3 text-sm">
                          <p className="text-xs font-semibold uppercase tracking-wider text-aubergine">
                            Saved AI Perspective
                          </p>
                          <p className="font-medium text-aubergine">
                            {selectedEntry.aiResponse.acknowledgement}
                          </p>
                          <p className="text-ink-muted leading-relaxed">
                            {selectedEntry.aiResponse.reflection}
                          </p>
                          <p className="text-xs italic text-ink-muted">
                            {selectedEntry.aiResponse.gentleQuestion}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </Card>
              )}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete this reflection?"
        description="This permanently removes the reflection from your journal and cannot be undone."
        confirmLabel="Delete reflection"
        isProcessing={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
