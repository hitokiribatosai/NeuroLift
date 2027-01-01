import React, { Component, Suspense, useCallback, useEffect, useState } from 'react';
import { getExercise3D } from '../../utils/exercise3d';
import { getEnglishExerciseName, getExerciseTranslation } from '../../utils/exerciseData';
import { useLanguage } from '../../contexts/LanguageContext';
import { useCopy } from '../../hooks/useCopy';

const Exercise3DViewer = React.lazy(() => import('./Exercise3DViewer'));

const unavailableLabels = {
  en: 'No matching 3D demonstration is available for this exercise.',
  fr: 'Aucune démonstration 3D correspondante disponible pour cet exercice.',
  ar: 'لا يوجد عرض ثلاثي الأبعاد مطابق لهذا التمرين حالياً.',
};

class ViewerErrorBoundary extends Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function ExerciseDemo({ name }: { name: string }) {
  const { language } = useLanguage();
  const c = useCopy();
  const englishName = getEnglishExerciseName(name);
  const displayName = getExerciseTranslation(name, language);
  const entry3d = getExercise3D(name);

  const [failed3d, setFailed3d] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setFailed3d(false);
    setRetryKey(0);
  }, [name, entry3d?.id]);

  const handle3dFailure = useCallback(() => {
    setFailed3d(true);
  }, []);

  const handleRetry3d = useCallback(() => {
    setFailed3d(false);
    setRetryKey((k) => k + 1);
  }, []);

  if (!entry3d) {
    return (
      <p className="my-4 text-sm text-zinc-500 surface-muted surface-ink" role="status">
        {unavailableLabels[language]}
      </p>
    );
  }

  if (failed3d) {
    return (
      <div
        className="my-5 space-y-3 rounded-2xl surface-rounded border border-zinc-200 dark:border-zinc-800 surface-border bg-zinc-50 dark:bg-zinc-900/60 surface-soft p-5"
        role="status"
      >
        <p className="text-sm text-zinc-700 dark:text-zinc-200 surface-ink">{c('demo_3d_unavailable')}</p>
        <button
          type="button"
          onClick={handleRetry3d}
          className="min-h-10 rounded-lg border surface-border surface-paper px-3.5 py-2 text-xs font-semibold surface-ink hover:border-teal-500"
        >
          {c('demo_3d_retry')}
        </button>
      </div>
    );
  }

  return (
    <ViewerErrorBoundary key={`${entry3d.id}-${retryKey}`} onError={handle3dFailure}>
      <Suspense
        fallback={
          <div
            role="status"
            className="my-5 flex h-72 w-full flex-col items-center justify-center gap-2 rounded-2xl surface-rounded border border-zinc-200 dark:border-zinc-800 surface-border bg-zinc-50 dark:bg-zinc-900/70 surface-soft text-sm font-medium text-zinc-700 dark:text-zinc-200 surface-ink sm:h-80"
          >
            <span
              className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-teal-500 dark:border-zinc-700 dark:border-t-teal-400"
              aria-hidden="true"
            />
            <span>{c('demo_3d_loading')}</span>
          </div>
        }
      >
        <Exercise3DViewer
          entry={entry3d}
          englishName={englishName}
          displayName={displayName}
          onLoadFailed={handle3dFailure}
        />
      </Suspense>
    </ViewerErrorBoundary>
  );
}
