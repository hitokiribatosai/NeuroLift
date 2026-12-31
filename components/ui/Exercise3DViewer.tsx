import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useCopy } from '../../hooks/useCopy';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Exercise3DEntry,
  TALKTOFIT_DATA_URL,
  TALKTOFIT_REVISION,
  localize3DMuscle,
} from '../../utils/exercise3d';
import { ExercisePlayer, type Sex } from '../../utils/exercise3dPlayer';

const BODY_STORAGE_KEY = 'neuroLift_3d_body';

function readPreferredBody(): Sex {
  try {
    const saved = window.localStorage.getItem(BODY_STORAGE_KEY);
    return saved === 'female' ? 'female' : 'male';
  } catch {
    return 'male';
  }
}

function savePreferredBody(sex: Sex) {
  try {
    window.localStorage.setItem(BODY_STORAGE_KEY, sex);
  } catch {
    // Ignore restricted storage errors.
  }
}

function getActiveAccentColor(): string {
  if (typeof document === 'undefined') return '#14b8a6';
  switch (document.documentElement.dataset.accent) {
    case 'pink':
      return '#ec4899';
    case 'red':
      return '#f97316';
    case 'yellow':
      return '#eab308';
    default:
      return '#14b8a6';
  }
}

export interface Exercise3DViewerProps {
  entry: Exercise3DEntry;
  englishName: string;
  displayName: string;
  has2dFallback: boolean;
  onSwitchTo2d?: () => void;
  onLoadFailed: () => void;
}

export default function Exercise3DViewer({
  entry,
  englishName,
  displayName,
  has2dFallback,
  onSwitchTo2d,
  onLoadFailed,
}: Exercise3DViewerProps) {
  const { language } = useLanguage();
  const c = useCopy();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef<ExercisePlayer | null>(null);
  const onLoadFailedRef = useRef(onLoadFailed);
  onLoadFailedRef.current = onLoadFailed;

  const [body, setBody] = useState<Sex>(() => readPreferredBody());
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const speedRef = useRef<0.5 | 1>(1);
  speedRef.current = speed;
  const [loading, setLoading] = useState(true);
  const [selectedMuscle, setSelectedMuscle] = useState(0);
  const [selectedMistakeId, setSelectedMistakeId] = useState<string | null>(null);
  const [showWrongForm, setShowWrongForm] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) onLoadFailedRef.current();
    };

    let player: ExercisePlayer;
    try {
      player = new ExercisePlayer(canvas, {
        data: TALKTOFIT_DATA_URL,
        accent: getActiveAccentColor(),
        background: null,
        onMuscle: (muscle) => {
          if (disposed) return;
          setSelectedMistakeId(null);
          setSelectedMuscle((prev) => (prev === muscle ? 0 : muscle));
        },
      });
    } catch {
      onLoadFailedRef.current();
      return;
    }

    canvas.addEventListener('webglcontextlost', handleContextLost);
    playerRef.current = player;

    const observer = new MutationObserver(() => {
      player.setColors(getActiveAccentColor(), null);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-accent', 'class'],
    });

    return () => {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      playerRef.current = null;
      player.dispose();
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    let cancelled = false;
    setLoading(true);
    setSelectedMuscle(0);
    setSelectedMistakeId(null);
    setShowWrongForm(true);
    setPlaying(true);

    const opacity = entry.muscles.map((m) => m.share);
    player
      .load(entry.id, body, opacity)
      .then((loaded) => {
        if (cancelled || !loaded) return;
        player.speed = speedRef.current;
        player.play();
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        onLoadFailedRef.current();
      });

    return () => {
      cancelled = true;
    };
  }, [entry, body]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    player.speed = speed;
  }, [speed]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    player.select(selectedMuscle);
  }, [selectedMuscle]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    setPlaying((prev) => {
      const next = !prev;
      if (next) player.play();
      else player.pause();
      return next;
    });
  }, []);

  const toggleSpeed = useCallback(() => {
    setSpeed((prev) => (prev === 1 ? 0.5 : 1));
  }, []);

  const selectBody = useCallback((next: Sex) => {
    setBody(next);
    savePreferredBody(next);
  }, []);

  const handleMuscleClick = useCallback((index: number) => {
    const player = playerRef.current;
    setSelectedMistakeId(null);
    if (player) player.compare(null);
    setSelectedMuscle((prev) => (index !== 0 && prev === index ? 0 : index));
  }, []);

  const handleMistakeClick = useCallback(
    (mistakeId: string) => {
      const player = playerRef.current;
      if (!player) return;
      if (selectedMistakeId === mistakeId) {
        setSelectedMistakeId(null);
        setShowWrongForm(true);
        player.compare(null);
        return;
      }
      const mistake = entry.mistakes.find((m) => m.id === mistakeId);
      if (!mistake) return;
      setSelectedMuscle(0);
      setSelectedMistakeId(mistake.id);
      setShowWrongForm(true);
      player.compare({ id: mistake.id, region: mistake.region }, true);
    },
    [entry.mistakes, selectedMistakeId]
  );

  const toggleFormComparison = useCallback(
    (wrong: boolean) => {
      const player = playerRef.current;
      const mistake = entry.mistakes.find((m) => m.id === selectedMistakeId);
      if (!player || !mistake) return;
      setShowWrongForm(wrong);
      player.compare({ id: mistake.id, region: mistake.region }, wrong);
    },
    [entry.mistakes, selectedMistakeId]
  );

  const resetComparison = useCallback(() => {
    const player = playerRef.current;
    setSelectedMistakeId(null);
    setShowWrongForm(true);
    setSelectedMuscle(0);
    if (player) {
      player.compare(null);
      player.select(0);
    }
  }, []);

  const activeMistake = entry.mistakes.find((m) => m.id === selectedMistakeId) ?? null;

  const chipBase =
    'min-h-9 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400';
  const chipInactive =
    'surface-border surface-paper surface-ink hover:border-teal-500';
  const chipActive =
    'surface-accent border-zinc-900/20 font-bold';

  return (
    <figure className="my-5 space-y-3">
      <div className="relative h-72 w-full overflow-hidden rounded-2xl surface-rounded border border-zinc-200 dark:border-zinc-800 surface-border bg-zinc-50 dark:bg-zinc-900/70 surface-soft sm:h-80">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none cursor-grab active:cursor-grabbing"
          aria-label={displayName}
        />
        {loading && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-50/85 dark:bg-zinc-950/80 surface-paper text-sm font-medium text-zinc-700 dark:text-zinc-200 surface-ink"
          >
            <span
              className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-teal-500 dark:border-zinc-700 dark:border-t-teal-400"
              aria-hidden="true"
            />
            <span>{c('demo_3d_loading')}</span>
          </div>
        )}
        <span className="pointer-events-none absolute bottom-2.5 start-3 rounded-md bg-white/80 dark:bg-zinc-950/75 surface-paper px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 surface-muted surface-ink">
          {c('demo_3d_drag_hint')}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-pressed={!playing}
          className={`${chipBase} ${chipInactive}`}
        >
          {playing ? c('demo_3d_pause') : c('demo_3d_play')}
        </button>

        <button
          type="button"
          onClick={toggleSpeed}
          aria-label={`${c('demo_3d_speed')}: ${speed === 1 ? '1×' : '0.5×'}`}
          className={`${chipBase} ${speed === 0.5 ? chipActive : chipInactive}`}
        >
          {speed === 1 ? '1×' : '0.5×'}
        </button>

        <div className="flex overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700 surface-border" role="group">
          <button
            type="button"
            aria-pressed={body === 'male'}
            onClick={() => selectBody('male')}
            className={`min-h-9 px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400 ${
              body === 'male' ? 'surface-accent font-bold' : 'surface-paper surface-ink'
            }`}
          >
            {c('demo_3d_male')}
          </button>
          <button
            type="button"
            aria-pressed={body === 'female'}
            onClick={() => selectBody('female')}
            className={`min-h-9 border-s surface-border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400 ${
              body === 'female' ? 'surface-accent font-bold' : 'surface-paper surface-ink'
            }`}
          >
            {c('demo_3d_female')}
          </button>
        </div>

        {has2dFallback && onSwitchTo2d && (
          <button
            type="button"
            onClick={onSwitchTo2d}
            className={`${chipBase} ${chipInactive} ms-auto`}
          >
            {c('demo_2d_view')}
          </button>
        )}
      </div>

      {entry.muscles.length > 0 && (
        <div className="space-y-1.5" role="group" aria-label={c('demo_3d_muscles')}>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 surface-muted surface-ink">
            {c('demo_3d_muscles')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={selectedMuscle === 0 && !activeMistake}
              onClick={() => handleMuscleClick(0)}
              className={`${chipBase} ${selectedMuscle === 0 && !activeMistake ? chipActive : chipInactive}`}
            >
              {c('demo_3d_all_muscles')}
            </button>
            {entry.muscles.map((muscle, idx) => {
              const groupIndex = idx + 1;
              const isSelected = selectedMuscle === groupIndex && !activeMistake;
              return (
                <button
                  key={muscle.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleMuscleClick(groupIndex)}
                  className={`${chipBase} ${isSelected ? chipActive : chipInactive}`}
                >
                  {localize3DMuscle(muscle.name, language)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {entry.mistakes.length > 0 && (
        <div className="space-y-2" role="group" aria-label={c('demo_3d_mistakes')}>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 surface-muted surface-ink">
            {c('demo_3d_mistakes')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {entry.mistakes.map((mistake) => {
              const isSelected = selectedMistakeId === mistake.id;
              return (
                <button
                  key={mistake.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleMistakeClick(mistake.id)}
                  className={`${chipBase} ${isSelected ? chipActive : chipInactive}`}
                >
                  {mistake.label}
                </button>
              );
            })}
          </div>
          {activeMistake && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 surface-border bg-zinc-50 dark:bg-zinc-900/60 surface-soft p-2.5 text-xs">
              <button
                type="button"
                aria-pressed={showWrongForm}
                onClick={() => toggleFormComparison(true)}
                className={`${chipBase} ${showWrongForm ? chipActive : chipInactive}`}
              >
                {c('demo_3d_showing_mistake')}
              </button>
              <button
                type="button"
                aria-pressed={!showWrongForm}
                onClick={() => toggleFormComparison(false)}
                className={`${chipBase} ${!showWrongForm ? chipActive : chipInactive}`}
              >
                {c('demo_3d_good_form')}
              </button>
              <button
                type="button"
                onClick={resetComparison}
                className={`${chipBase} ${chipInactive} ms-auto`}
              >
                {c('demo_3d_reset_view')}
              </button>
            </div>
          )}
        </div>
      )}

      <figcaption className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400 surface-muted surface-ink">
        {c('demo_3d_caption')}{' '}
        {entry.sourceName !== englishName && (
          <span>
            {language === 'fr' ? 'Mouvement de la source' : language === 'ar' ? 'التمرين في المصدر' : 'Source movement'}: {entry.sourceName}.{' '}
          </span>
        )}
        <a
          className="underline"
          href={`https://github.com/cihataykas/talktofit-3d-exercises/tree/${TALKTOFIT_REVISION}`}
          target="_blank"
          rel="noreferrer"
        >
          TalktoFit 3D Exercises (MIT)
        </a>
        {' · '}
        <a className="underline" href="/exercises/talktofit/LICENSE.txt" target="_blank" rel="noreferrer">
          License
        </a>
        {' · '}
        <a className="underline" href="https://github.com/devteamdrew/gym3d" target="_blank" rel="noreferrer">
          gym3d (MIT)
        </a>
        {' · '}
        <a className="underline" href="/exercises/talktofit/gym3d-LICENSE.txt" target="_blank" rel="noreferrer">
          gym3d license
        </a>
      </figcaption>
    </figure>
  );
}
