import React, { Component, Suspense, useCallback, useEffect, useState } from 'react';
import media from '../../utils/exerciseMedia.json';
import { getExercise3D } from '../../utils/exercise3d';
import { getEnglishExerciseName, getExerciseTranslation } from '../../utils/exerciseData';
import { useLanguage } from '../../contexts/LanguageContext';
import { useCopy } from '../../hooks/useCopy';

const Exercise3DViewer = React.lazy(() => import('./Exercise3DViewer'));

const labels = {
  en: ['No matching demonstration is bundled for this exercise.', 'Play two-frame demo', 'Pause', 'Two reference positions; not a continuous demonstration.', 'Source', 'Source movement'],
  fr: ['Aucune démonstration correspondante disponible.', 'Animer les deux images', 'Pause', 'Deux positions de référence ; pas une démonstration continue.', 'Source', 'Mouvement de la source'],
  ar: ['لا توجد صور مطابقة لهذا التمرين حالياً.', 'تشغيل الصورتين', 'إيقاف', 'وضعيتان مرجعيتان وليستا عرضاً متصلاً للحركة.', 'المصدر', 'التمرين في المصدر'],
};

type Media2DEntry = {
  source: 'free-exercise-db' | 'workout-guide';
  sourceId: string;
  sourceName: string;
  images: string[];
  revision: string;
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
  const entry2d = (media as Record<string, Media2DEntry>)[englishName];
  const text = labels[language];

  const [mode, setMode] = useState<'3d' | '2d'>(entry3d ? '3d' : '2d');
  const [failed3d, setFailed3d] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [frame, setFrame] = useState(0);
  const [failed2d, setFailed2d] = useState(false);

  useEffect(() => {
    setMode(entry3d ? '3d' : '2d');
    setFailed3d(false);
    setRetryKey(0);
    setPlaying(false);
    setFrame(0);
    setFailed2d(false);
  }, [name, entry3d]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setFrame((f) => 1 - f), 1200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const handle3dFailure = useCallback(() => {
    setFailed3d(true);
  }, []);

  const handleRetry3d = useCallback(() => {
    setFailed3d(false);
    setMode('3d');
    setRetryKey((k) => k + 1);
  }, []);

  if (entry3d && mode === '3d' && !failed3d) {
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
            has2dFallback={Boolean(entry2d)}
            onSwitchTo2d={entry2d ? () => setMode('2d') : undefined}
            onLoadFailed={handle3dFailure}
          />
        </Suspense>
      </ViewerErrorBoundary>
    );
  }

  if (!entry2d || failed2d) {
    if (entry3d && failed3d) {
      return (
        <div className="my-5 space-y-3 rounded-2xl surface-rounded border border-zinc-200 dark:border-zinc-800 surface-border bg-zinc-50 dark:bg-zinc-900/60 surface-soft p-5" role="status">
          <p className="text-sm text-zinc-700 dark:text-zinc-200 surface-ink">{c('demo_3d_unavailable')}</p>
          <button
            type="button"
            onClick={handleRetry3d}
            className="min-h-10 rounded-lg border border-zinc-300 dark:border-zinc-700 surface-border bg-white dark:bg-zinc-900 surface-paper px-3.5 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100 surface-ink hover:border-teal-500"
          >
            {c('demo_3d_retry')}
          </button>
        </div>
      );
    }
    return <p className="my-4 text-sm text-zinc-500 surface-muted surface-ink" role="status">{text[0]}</p>;
  }

  return (
    <figure className="my-5 space-y-3">
      {entry3d && failed3d && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 surface-border bg-zinc-50 dark:bg-zinc-900/60 surface-soft px-3 py-2 text-xs text-zinc-700 dark:text-zinc-200 surface-ink" role="status">
          <span>{c('demo_3d_offline_fallback')}</span>
          <button
            type="button"
            onClick={handleRetry3d}
            className="min-h-8 rounded-lg border border-zinc-300 dark:border-zinc-700 surface-border bg-white dark:bg-zinc-900 surface-paper px-2.5 py-1 font-semibold hover:border-teal-500"
          >
            {c('demo_3d_retry')}
          </button>
        </div>
      )}
      <div className={`flex gap-2 rounded-xl overflow-hidden ${entry2d.source === 'workout-guide' ? 'bg-zinc-900 surface-paper' : 'bg-white'}`}>
        {entry2d.images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={displayName + ' — ' + (i + 1) + '/2'}
            onError={() => setFailed2d(true)}
            style={{ display: playing && i !== frame ? 'none' : 'block', width: playing ? '100%' : '50%' }}
            className="object-contain max-h-72"
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="px-4 py-2 border rounded-lg" onClick={() => setPlaying((p) => !p)}>
          {playing ? text[2] : text[1]}
        </button>
        {entry3d && !failed3d && (
          <button
            type="button"
            onClick={() => setMode('3d')}
            className="ms-auto min-h-10 rounded-lg border border-zinc-300 dark:border-zinc-700 surface-border bg-white dark:bg-zinc-900 surface-paper px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100 surface-ink hover:border-teal-500"
          >
            {c('demo_3d_view')}
          </button>
        )}
      </div>
      <figcaption className="text-xs text-zinc-500 surface-muted surface-ink">
        {text[3]}{' '}
        {entry2d.sourceName !== englishName && <span>{text[5]}: {entry2d.sourceName}. </span>}
        {entry2d.source === 'workout-guide' ? (
          <>
            <a className="underline" href={'https://github.com/bryllim/workout-guide/blob/' + entry2d.revision + '/packages/workout-guide/assets/' + entry2d.sourceId + '/frame-1.svg'} target="_blank" rel="noreferrer">{text[4]}: Workout Guide</a>
            {' · '}
            <a className="underline" href={'https://github.com/bryllim/workout-guide/blob/' + entry2d.revision + '/ATTRIBUTION.md'} target="_blank" rel="noreferrer">Bryl Lim; Everkinetic where credited (CC BY-SA 4.0)</a>
          </>
        ) : (
          <a className="underline" href={'https://github.com/yuhonas/free-exercise-db/blob/' + entry2d.revision + '/exercises/' + entry2d.sourceId + '.json'} target="_blank" rel="noreferrer">{text[4]}: free-exercise-db (Unlicense)</a>
        )}
      </figcaption>
    </figure>
  );
}
