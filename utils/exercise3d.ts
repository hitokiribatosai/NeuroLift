import { Language } from '../types';
import { getEnglishExerciseName } from './exerciseData';
import media2d from './exerciseMedia.json';
import media3d from './exercise3dMedia.json';

export const TALKTOFIT_REVISION = '8fc05f3660be8f147a9da154aa6e653af374ee83';

const DEFAULT_TALKTOFIT_DATA_URL = `https://cdn.jsdelivr.net/gh/cihataykas/talktofit-3d-exercises@${TALKTOFIT_REVISION}/data`;

const configuredUrl = (import.meta.env?.VITE_3D_DATA_URL as string | undefined)?.trim();

export const TALKTOFIT_DATA_URL = configuredUrl ? configuredUrl.replace(/\/$/, '') : DEFAULT_TALKTOFIT_DATA_URL;

export interface Exercise3DMuscle {
  name: string;
  share: number;
}

export interface Exercise3DMistake {
  id: string;
  label: string;
  region: string;
}

export interface Exercise3DEntry {
  id: string;
  sourceName: string;
  muscles: Exercise3DMuscle[];
  mistakes: Exercise3DMistake[];
}

const catalog3d = media3d as Record<string, Exercise3DEntry>;
const totalDemonstratedCount = new Set([
  ...Object.keys(media2d),
  ...Object.keys(catalog3d),
]).size;

export function getExercise3D(name: string): Exercise3DEntry | null {
  const englishName = getEnglishExerciseName(name);
  return Object.hasOwn(catalog3d, englishName) ? catalog3d[englishName] : null;
}

export function getTotalDemonstratedCount(): number {
  return totalDemonstratedCount;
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
  Obliques: { en: 'Obliques', fr: 'Obliques', ar: 'المائلة' },
  Quads: { en: 'Quads', fr: 'Quadriceps', ar: 'الفخذ الأمامي' },
  'Rear Delts': { en: 'Rear Delts', fr: 'Deltoïdes postérieurs', ar: 'الكتف الخلفي' },
  'Side Delts': { en: 'Side Delts', fr: 'Deltoïdes latéraux', ar: 'الكتف الجانبي' },
  Traps: { en: 'Traps', fr: 'Trapèzes', ar: 'الترابيس' },
  Triceps: { en: 'Triceps', fr: 'Triceps', ar: 'الترايسبس' },
  'Upper Back': { en: 'Upper Back', fr: 'Haut du dos', ar: 'أعلى الظهر' },
};

export function localize3DMuscle(muscle: string, language: Language): string {
  const labels = MUSCLE_LABELS[muscle];
  return labels ? labels[language] : muscle;
}
