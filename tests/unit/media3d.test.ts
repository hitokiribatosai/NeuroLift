// @vitest-environment node
import { expect, test } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import catalog from '../../utils/exerciseCatalog.json';
import { getExerciseDatabase, getMuscleForExercise, getSubMuscleForExercise } from '../../utils/exerciseData';
import { EXERCISE_EVIDENCE, compareEvidencePriority, getExerciseEvidence } from '../../utils/exerciseEvidence';
import { getExercise3D, getTotalDemonstratedCount, localize3DMuscle, TALKTOFIT_REVISION } from '../../utils/exercise3d';

test('684 TalktoFit exercises are organized, localized, science-prioritized, and free of legacy 2D assets', () => {
  expect(catalog).toHaveLength(684);
  expect(getTotalDemonstratedCount()).toBe(684);

  const ids = new Set<string>();
  const enNames = new Set<string>();
  const muscles = new Set<string>();
  const validGroups = new Set(['Chest', 'Back', 'Shoulders', 'Legs', 'Arms', 'Core', 'Cardio']);
  const validEquipment = new Set(['dumbbells', 'barbells', 'cables', 'bodyweight', 'machines']);

  const forbiddenFr = /\b(the|with|and|to|over|behind|from|under|into|out|up|down|of|on|in|at|for|press|row|bench|rope|plate|towel|wall|hip|knee|shoulder|elbow|wrist|neck|feet|foot|heel|heels|toe|toes|chest|side|high|low|elevated|reverse|inverted|forward|lateral|hold|carry|twist|swing|throw|kick|drive|step|hop|swim|ride|roll|rock|tap|hug|bent|straight|prone|supine|seated|standing|kneeling|lying|laying|leaning|hanging|deficit|eccentric|isometric|plyometric|loaded|weighted|banded|single|two|one|bar)\b/i;
  for (const entry of catalog) {
    expect(ids.has(entry.id)).toBe(false);
    expect(enNames.has(entry.en)).toBe(false);
    ids.add(entry.id);
    enNames.add(entry.en);

    expect(entry.fr.length).toBeGreaterThan(0);
    expect(entry.ar.length).toBeGreaterThan(0);
    expect(entry.ar).not.toMatch(/[A-Za-z]/);
    const frWithoutLoanwords = entry.fr
      .toLowerCase()
      .replace(/\b(hip thrust|pull-over|face pull|bird dog|floor press|good morning|leg curl|step-up|chin-up|push-up)\b/g, '');
    expect(frWithoutLoanwords).not.toMatch(forbiddenFr);
    expect(validGroups.has(entry.group)).toBe(true);
    expect(entry.subGroup.length).toBeGreaterThan(0);
    expect(validEquipment.has(entry.equipment)).toBe(true);
    expect(entry.muscles.length).toBeGreaterThan(0);

    for (const muscle of entry.muscles) {
      expect(muscle.name.length).toBeGreaterThan(0);
      expect(muscle.share).toBeGreaterThan(0);
      expect(muscle.share).toBeLessThanOrEqual(1);
      muscles.add(muscle.name);
    }
  }

  // Ensure all 22 unique muscles are translated into EN, FR, and AR
  expect(muscles.size).toBe(22);
  for (const muscle of muscles) {
    expect(localize3DMuscle(muscle, 'en').length).toBeGreaterThan(0);
    expect(localize3DMuscle(muscle, 'fr').length).toBeGreaterThan(0);
    expect(localize3DMuscle(muscle, 'ar').length).toBeGreaterThan(0);
    expect(localize3DMuscle(muscle, 'ar')).not.toBe(muscle);
  }

  // Confirm localized database contains all 684 exercises
  const enDb = getExerciseDatabase('en');
  let count = 0;
  for (const subs of Object.values(enDb)) {
    for (const cats of Object.values(subs)) {
      for (const list of Object.values(cats)) count += list.length;
    }
  }
  expect(count).toBe(684);

  // Validate all 18 science-backed exercises map to real catalog entries and PubMed URLs
  expect(EXERCISE_EVIDENCE).toHaveLength(18);
  for (const item of EXERCISE_EVIDENCE) {
    expect(enNames.has(item.name)).toBe(true);
    expect(item.source).toMatch(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/);
    expect(getExerciseEvidence(item.name)?.name).toBe(item.name);
  }

  // Verify science-backed sorting priority (direct < related < none)
  expect(compareEvidencePriority('Barbell Incline Bench Press', 'Dumbbell Goblet Squat')).toBeLessThan(0);
  expect(compareEvidencePriority('Dumbbell Goblet Squat', 'Cable Bench Chest Fly')).toBeLessThan(0);

  // Spot-check key classification checks
  expect(getSubMuscleForExercise('Inverted Row')).toBe('Mid Back');
  expect(getSubMuscleForExercise('Pull Ups')).toBe('Lats');
  expect(getSubMuscleForExercise('Pistol Squat')).toBe('Quads');
  expect(getSubMuscleForExercise('Dumbbell Incline Bench Press')).toBe('Upper Chest');
  expect(getSubMuscleForExercise('Barbell Incline Bench Press')).toBe('Upper Chest');

  // Verify legacy aliases keep working for saved workouts/templates
  expect(getExercise3D('Incline Dumbbell Press')?.id).toBe('dumbbell-incline-bench-press');
  expect(getExercise3D('Pull-ups')?.id).toBe('pull-ups');
  expect(getExercise3D('Back Squat')?.id).toBe('barbell-squat');
  expect(getExercise3D('Standard Push-ups')?.id).toBe('push-up');
  expect(getMuscleForExercise('Incline Dumbbell Press')).toBe('Chest');
  expect(getMuscleForExercise('Pull-ups')).toBe('Back');

  // Ensure legacy 2D assets and manifests are removed and MIT licenses remain
  expect(existsSync('utils/exerciseMedia.json')).toBe(false);
  expect(existsSync('utils/exercise3dMedia.json')).toBe(false);
  expect(existsSync('public/exercises/workout-guide')).toBe(false);
  const exerciseDirEntries = readdirSync('public/exercises');
  expect(exerciseDirEntries.filter(name => name.endsWith('.jpg'))).toHaveLength(0);
  expect(TALKTOFIT_REVISION).toBe('8fc05f3660be8f147a9da154aa6e653af374ee83');
  expect(readFileSync('public/exercises/talktofit/LICENSE.txt', 'utf8')).toContain('MIT License');
  expect(readFileSync('public/exercises/talktofit/gym3d-LICENSE.txt', 'utf8')).toContain('MIT License');
});
