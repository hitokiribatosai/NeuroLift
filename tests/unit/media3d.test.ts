// @vitest-environment node
import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import media2d from '../../utils/exerciseMedia.json';
import media3d from '../../utils/exercise3dMedia.json';
import { localize3DMuscle, getTotalDemonstratedCount, TALKTOFIT_REVISION } from '../../utils/exercise3d';

test('every curated 3D demonstration matches a valid catalog exercise and upstream license files exist', () => {
  const source = readFileSync('utils/exerciseData.ts', 'utf8');
  const catalog = source.slice(source.indexOf('const db:'), source.indexOf('export const getExerciseDatabase'));
  const names = new Set([...catalog.matchAll(/\{ en: "([^"]+)"/g)].map(match => match[1]));
  expect(names.size).toBe(231);

  const entries = Object.entries(media3d);
  expect(entries).toHaveLength(170);
  expect(getTotalDemonstratedCount()).toBe(188);
  expect(new Set([...Object.keys(media2d), ...Object.keys(media3d)]).size).toBe(188);

  const muscles = new Set<string>();
  for (const [name, demo] of entries) {
    expect(names.has(name)).toBe(true);
    expect(demo.id.length).toBeGreaterThan(0);
    expect(demo.sourceName.length).toBeGreaterThan(0);
    for (const muscle of demo.muscles) {
      expect(muscle.name.length).toBeGreaterThan(0);
      expect(muscle.share).toBeGreaterThan(0);
      expect(muscle.share).toBeLessThanOrEqual(1);
      muscles.add(muscle.name);
    }
  }

  // Spot-check critical movement/equipment distinctions
  expect(media3d['Incline Dumbbell Press'].id).toBe('dumbbell-incline-bench-press');
  expect(media3d['Low-to-High Cable Fly'].id).toBe('cable-low-to-high-fly');
  expect(media3d['High-to-Low Cable Fly'].id).toBe('cable-high-to-low-fly');
  expect(media3d['Pull-ups'].id).toBe('pull-ups');
  expect(media3d['Back Squat'].id).toBe('barbell-squat');
  expect(media3d['Pendulum Squat'].id).toBe('pendulum-squat-v-squat');
  expect(Object.hasOwn(media3d, 'Standing Calf Raise')).toBe(false);
  expect(Object.hasOwn(media3d, 'Single Arm High Cable Fly')).toBe(false);
  expect(Object.hasOwn(media3d, 'Single Arm Low Cable Fly')).toBe(false);

  // Ensure every muscle label is localized in EN, FR, and AR
  for (const muscle of muscles) {
    expect(localize3DMuscle(muscle, 'en').length).toBeGreaterThan(0);
    expect(localize3DMuscle(muscle, 'fr').length).toBeGreaterThan(0);
    expect(localize3DMuscle(muscle, 'ar').length).toBeGreaterThan(0);
    expect(localize3DMuscle(muscle, 'ar')).not.toBe(muscle);
  }

  // Ensure MIT licenses are bundled and match pinned revision references
  expect(TALKTOFIT_REVISION).toBe('8fc05f3660be8f147a9da154aa6e653af374ee83');
  const ttfLicense = readFileSync('public/exercises/talktofit/LICENSE.txt', 'utf8');
  const gym3dLicense = readFileSync('public/exercises/talktofit/gym3d-LICENSE.txt', 'utf8');
  expect(ttfLicense).toContain('MIT License');
  expect(ttfLicense).toContain('Permission is hereby granted');
  expect(gym3dLicense).toContain('MIT License');
  expect(gym3dLicense).toContain('Permission is hereby granted');
});
