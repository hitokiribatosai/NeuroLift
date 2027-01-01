import { Language, ExerciseDatabase } from '../types';
import rawCatalog from './exerciseCatalog.json';
import rawLegacyAliases from './legacyExerciseAliases.json';

export interface CatalogMuscle {
  name: string;
  share: number;
}

export interface CatalogMistake {
  id: string;
  label: string;
  region: string;
}

export type ExerciseEquipment = 'dumbbells' | 'barbells' | 'cables' | 'bodyweight' | 'machines';

export interface CatalogExercise {
  id: string;
  en: string;
  fr: string;
  ar: string;
  group: string;
  subGroup: string;
  equipment: ExerciseEquipment;
  muscles: CatalogMuscle[];
  mistakes: CatalogMistake[];
}

export const EXERCISE_CATALOG = rawCatalog as CatalogExercise[];
export const LEGACY_EXERCISE_ALIASES = rawLegacyAliases as Record<string, string>;

export const getLocalizedMuscleName = (muscle: string, lang: Language): string => {
  const muscleMap: Record<string, Record<Language, string>> = {
    "Chest": { en: "Chest", fr: "Poitrine", ar: "الصدر" },
    "Back": { en: "Back", fr: "Dos", ar: "الظهر" },
    "Shoulders": { en: "Shoulders", fr: "Épaules", ar: "الأكتاف" },
    "Legs": { en: "Legs", fr: "Jambes", ar: "الأرجل" },
    "Arms": { en: "Arms", fr: "Bras", ar: "الذراعين" },
    "Core": { en: "Core", fr: "Abdominaux", ar: "عضلات البطن" },
    "Full Body": { en: "Full Body", fr: "Corps Complet", ar: "كامل الجسم" },
    "Upper Chest": { en: "Upper Chest", fr: "Haut des Pectoraux", ar: "الصدر العلوي" },
    "Middle Chest": { en: "Middle Chest", fr: "Milieu des Pectoraux", ar: "الصدر المستوي" },
    "Lower Chest": { en: "Lower Chest", fr: "Bas des Pectoraux", ar: "الصدر السفلي" },
    "Lats": { en: "Lats (Width)", fr: "Grand Dorsal (Largeur)", ar: "المجنص (عرض)" },
    "Upper Back": { en: "Upper Back", fr: "Haut du Dos", ar: "الظهر العلوي" },
    "Mid Back": { en: "Mid Back (Thickness)", fr: "Milieu du Dos (Épaisseur)", ar: "منتصف الظهر (سمك)" },
    "Lower Back": { en: "Lower Back", fr: "Bas du Dos", ar: "الظهر السفلي" },
    "Front Delts": { en: "Front Delts", fr: "Deltoïde Antérieur", ar: "الكتف الأمامي" },
    "Side Delts": { en: "Side Delts", fr: "Deltoïde Latéral", ar: "الكتف الجانبي" },
    "Rear Delts": { en: "Rear Delts", fr: "Deltoïde Postérieur", ar: "الكتف الخلفي" },
    "Quads": { en: "Quads", fr: "Quadriceps", ar: "الأفخاذ الأمامية" },
    "Hamstrings": { en: "Hamstrings", fr: "Ischio-jambiers", ar: "الأفخاذ الخلفية" },
    "Glutes": { en: "Glutes", fr: "Fessiers", ar: "الأرداف" },
    "Calves": { en: "Calves", fr: "Mollets", ar: "السمانة" },
    "Biceps": { en: "Biceps", fr: "Biceps", ar: "البايسبس" },
    "Triceps": { en: "Triceps", fr: "Triceps", ar: "الترايسبس" },
    "Forearms": { en: "Forearms", fr: "Avant-bras", ar: "الساعدين" },
    "Abs": { en: "Abs", fr: "Abdominaux", ar: "عضلات البطن" },
    "Obliques": { en: "Obliques", fr: "Obliques", ar: "العضلات المائلة" },
    "Cardio": { en: "Cardio", fr: "Cardio", ar: "كارديو" },
    "Mobility": { en: "Mobility", fr: "Mobilité", ar: "المرونة والإطالة" },
  };

  return muscleMap[muscle]?.[lang] || muscle;
};

const byExactName = new Map<string, CatalogExercise>();
const byEnglishName = new Map<string, CatalogExercise>();

for (const entry of EXERCISE_CATALOG) {
  byEnglishName.set(entry.en, entry);
  byExactName.set(entry.en, entry);
  if (!byExactName.has(entry.fr)) byExactName.set(entry.fr, entry);
  if (!byExactName.has(entry.ar)) byExactName.set(entry.ar, entry);
}

const localizedDbCache = new Map<Language, ExerciseDatabase>();

const buildLocalizedDatabase = (lang: Language): ExerciseDatabase => {
  const localizedDB: ExerciseDatabase = {};
  for (const entry of EXERCISE_CATALOG) {
    if (!localizedDB[entry.group]) localizedDB[entry.group] = {};
    if (!localizedDB[entry.group][entry.subGroup]) {
      localizedDB[entry.group][entry.subGroup] = {
        dumbbells: [],
        barbells: [],
        cables: [],
        bodyweight: [],
        machines: [],
      };
    }
    const label = entry[lang] || entry.en;
    localizedDB[entry.group][entry.subGroup][entry.equipment].push(label);
  }
  return localizedDB;
};

export const getExerciseDatabase = (lang: Language): ExerciseDatabase => {
  let cached = localizedDbCache.get(lang);
  if (!cached) {
    cached = buildLocalizedDatabase(lang);
    localizedDbCache.set(lang, cached);
  }
  return cached;
};

/** Resolve any localized catalog name or legacy saved exercise name to its canonical English TalktoFit title. */
export const resolveCanonicalExerciseName = (name: string): string => {
  const direct = byExactName.get(name);
  if (direct) return direct.en;
  const alias = Object.hasOwn(LEGACY_EXERCISE_ALIASES, name) ? LEGACY_EXERCISE_ALIASES[name] : undefined;
  if (alias && byEnglishName.has(alias)) return alias;
  return name;
};

export const getCatalogExercise = (name: string): CatalogExercise | null => {
  const direct = byExactName.get(name);
  if (direct) return direct;
  const alias = Object.hasOwn(LEGACY_EXERCISE_ALIASES, name) ? LEGACY_EXERCISE_ALIASES[name] : undefined;
  if (alias) return byEnglishName.get(alias) || null;
  return null;
};

export const getExerciseTranslation = (name: string, toLang: Language): string => {
  const entry = byExactName.get(name);
  if (entry) return entry[toLang] || entry.en;
  return name;
};

/** Given any translated catalog name, return its canonical English name (or leave unknown legacy names intact). */
export const getEnglishExerciseName = (name: string): string => {
  const entry = byExactName.get(name);
  return entry ? entry.en : name;
};

export const getSubMuscleForExercise = (exerciseName: string): string => {
  return getCatalogExercise(exerciseName)?.subGroup || 'Other';
};

export const getMuscleForExercise = (exerciseName: string): string => {
  return getCatalogExercise(exerciseName)?.group || 'Other';
};
