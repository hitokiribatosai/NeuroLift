import { Language } from '../types';
import { EXERCISE_CATALOG, getCatalogExercise, CatalogMistake, CatalogMuscle } from './exerciseData';

export const TALKTOFIT_REVISION = '8fc05f3660be8f147a9da154aa6e653af374ee83';

const DEFAULT_TALKTOFIT_DATA_URL = `https://cdn.jsdelivr.net/gh/cihataykas/talktofit-3d-exercises@${TALKTOFIT_REVISION}/data`;

const configuredUrl = (import.meta.env?.VITE_3D_DATA_URL as string | undefined)?.trim();

export const TALKTOFIT_DATA_URL = configuredUrl ? configuredUrl.replace(/\/$/, '') : DEFAULT_TALKTOFIT_DATA_URL;

export type Exercise3DMuscle = CatalogMuscle;
export type Exercise3DMistake = CatalogMistake;

export interface Exercise3DEntry {
  id: string;
  sourceName: string;
  muscles: Exercise3DMuscle[];
  mistakes: Exercise3DMistake[];
}

export function getExercise3D(name: string): Exercise3DEntry | null {
  const entry = getCatalogExercise(name);
  if (!entry) return null;
  return {
    id: entry.id,
    sourceName: entry.en,
    muscles: entry.muscles,
    mistakes: entry.mistakes,
  };
}

export function getTotalDemonstratedCount(): number {
  return EXERCISE_CATALOG.length;
}

const MUSCLE_LABELS: Record<string, Record<Language, string>> = {
  Abductors: { en: 'Abductors', fr: 'Abducteurs', ar: 'المبعدات' },
  Adductors: { en: 'Adductors', fr: 'Adducteurs', ar: 'المقربات' },
  Biceps: { en: 'Biceps', fr: 'Biceps', ar: 'البايسبس' },
  Calves: { en: 'Calves', fr: 'Mollets', ar: 'السمانة' },
  Chest: { en: 'Chest', fr: 'Poitrine', ar: 'الصدر' },
  Core: { en: 'Core', fr: 'Gainage', ar: 'الجذع' },
  Forearms: { en: 'Forearms', fr: 'Avant-bras', ar: 'الساعدان' },
  'Front Delts': { en: 'Front Delts', fr: 'Deltoïdes antérieurs', ar: 'الكتف الأمامي' },
  Glutes: { en: 'Glutes', fr: 'Fessiers', ar: 'الألوية' },
  Hamstrings: { en: 'Hamstrings', fr: 'Ischio-jambiers', ar: 'الفخذ الخلفي' },
  'Hip Flexors': { en: 'Hip Flexors', fr: 'Fléchisseurs de hanche', ar: 'مثنيات الورك' },
  Lats: { en: 'Lats', fr: 'Dorsaux', ar: 'اللاتس' },
  'Lower Back': { en: 'Lower Back', fr: 'Lombaires', ar: 'أسفل الظهر' },
  Neck: { en: 'Neck', fr: 'Cou', ar: 'الرقبة' },
  Obliques: { en: 'Obliques', fr: 'Obliques', ar: 'المائلة' },
  Quads: { en: 'Quads', fr: 'Quadriceps', ar: 'الفخذ الأمامي' },
  'Rear Delts': { en: 'Rear Delts', fr: 'Deltoïdes postérieurs', ar: 'الكتف الخلفي' },
  'Side Delts': { en: 'Side Delts', fr: 'Deltoïdes latéraux', ar: 'الكتف الجانبي' },
  Tibialis: { en: 'Tibialis', fr: 'Tibial antérieur', ar: 'الظنبوبية الأمامية' },
  Traps: { en: 'Traps', fr: 'Trapèzes', ar: 'الترابيس' },
  Triceps: { en: 'Triceps', fr: 'Triceps', ar: 'الترايسبس' },
  'Upper Back': { en: 'Upper Back', fr: 'Haut du dos', ar: 'أعلى الظهر' },
};

export function localize3DMuscle(muscle: string, language: Language): string {
  const labels = MUSCLE_LABELS[muscle];
  return labels ? labels[language] : muscle;
}
