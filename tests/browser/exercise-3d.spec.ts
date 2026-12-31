import { test, expect } from '@playwright/test';

const onboarded = {
  neuroLift_hasCompletedOnboarding: 'true',
  neuroLift_userGoal: 'strength',
};

const activeSession = {
  ...onboarded,
  neuroLift_tracker_phase: 'active',
  neuroLift_tracker_muscles: JSON.stringify(['Chest']),
  neuroLift_tracker_selected_exercises: JSON.stringify(['Incline Dumbbell Press']),
  neuroLift_tracker_active_exercises: JSON.stringify([
    {
      name: 'Incline Dumbbell Press',
      sets: [{ id: 's1', weight: 20, reps: 10, completed: false }],
    },
  ]),
};

test('library renders interactive 3D viewer, toggles 2D/3D, and works in active workout details', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const requestedUrls: string[] = [];
  page.on('request', (req) => requestedUrls.push(req.url()));

  await page.addInitScript(
    (data) => localStorage.setItem('neuroLift_workspace_guest', JSON.stringify({ version: 0, dirty: false, data })),
    onboarded
  );

  // Lazy chunk verification: home should not load 3D player or CDN assets.
  await page.goto('/#home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(requestedUrls.some((u) => u.includes('Exercise3DViewer') || u.includes('cdn.jsdelivr.net'))).toBe(false);

  // Open Library and verify combined demo count badge.
  await page.goto('/#planner');
  await expect(page.getByText('188 exercise demos')).toBeVisible();

  // Open Incline Dumbbell Press modal.
  await page.getByRole('button', { name: /Incline Dumbbell Press/ }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByText('Loading 3D demonstration…')).toBeHidden({ timeout: 25000 });

  // Verify 3D controls and MIT attribution.
  await expect(dialog.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Speed:/ })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Male', exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Female', exact: true })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'TalktoFit 3D Exercises (MIT)' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'gym3d (MIT)' })).toBeVisible();

  // Verify active accent pill has dark legible text (#17242a) in light and dark modes.
  expect(
    await dialog.getByRole('button', { name: 'Male', exact: true }).evaluate((el) => getComputedStyle(el).color)
  ).toBe('rgb(23, 36, 42)');

  // Capture light-mode screenshot of rendered 3D viewer.
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/exercise-3d-light.png' });

  // Test interactive controls (pause, speed, muscle highlight).
  await dialog.getByRole('button', { name: 'Pause' }).click();
  await expect(dialog.getByRole('button', { name: 'Play' })).toBeVisible();
  await dialog.getByRole('button', { name: /Speed: 1×/ }).click();
  await expect(dialog.getByRole('button', { name: /Speed: 0\.5×/ })).toBeVisible();
  await dialog.getByRole('group', { name: 'Target muscles' }).getByRole('button', { name: 'Chest' }).click();

  // Switch to dark mode and capture dark-mode screenshot.
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await page.waitForTimeout(200);
  expect(
    await dialog.getByRole('button', { name: 'Male', exact: true }).evaluate((el) => getComputedStyle(el).color)
  ).toBe('rgb(23, 36, 42)');
  await page.screenshot({ path: 'test-results/exercise-3d-dark.png' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));

  // Toggle to 2D fallback and back to 3D.
  await dialog.getByRole('button', { name: '2D', exact: true }).click();
  await expect(dialog.locator('img').first()).toBeVisible();
  await dialog.getByRole('button', { name: '3D', exact: true }).click();
  await expect(dialog.locator('canvas')).toBeVisible();

  // Close modal cleanly.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  expect(errors).toEqual([]);
});

test('active workout View details modal renders interactive 3D viewer', async ({ page }) => {
  await page.addInitScript(
    (data) => localStorage.setItem('neuroLift_workspace_guest', JSON.stringify({ version: 0, dirty: false, data })),
    activeSession
  );
  await page.goto('/#tracker');
  await page.getByRole('button', { name: /View details/i }).click();
  await expect(page.getByRole('dialog').locator('canvas')).toBeVisible();
  await expect(page.getByRole('dialog').getByText('Loading 3D demonstration…')).toBeHidden({ timeout: 25000 });
});

test('newly covered 3D-only exercise shows 3D demo badge and opens 3D viewer', async ({ page }) => {
  await page.addInitScript(
    (data) => localStorage.setItem('neuroLift_workspace_guest', JSON.stringify({ version: 0, dirty: false, data })),
    onboarded
  );
  await page.goto('/#planner');
  await page.getByRole('searchbox', { name: /Search/i }).fill('Low-to-High Cable Fly');
  const card = page.getByRole('button').filter({ hasText: 'Low-to-High Cable Fly' }).first();
  await expect(card).toContainText('3D demo');
  await card.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByText('Loading 3D demonstration…')).toBeHidden({ timeout: 25000 });
  await expect(dialog.getByRole('button', { name: '2D', exact: true })).toHaveCount(0);
});

test('removed workout-guide exercise (Pike Push-ups) opens directly in 3D without 2D drawing toggle', async ({ page }) => {
  await page.addInitScript(
    (data) => localStorage.setItem('neuroLift_workspace_guest', JSON.stringify({ version: 0, dirty: false, data })),
    onboarded
  );
  await page.goto('/#planner');
  await page.getByRole('searchbox', { name: /Search/i }).fill('Pike Push-ups');
  const card = page.getByRole('button').filter({ hasText: 'Pike Push-ups' }).first();
  await expect(card).toContainText('3D demo');
  await expect(card.locator('img')).toHaveCount(0);
  await card.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByText('Loading 3D demonstration…')).toBeHidden({ timeout: 25000 });
  await expect(dialog.getByRole('button', { name: '2D', exact: true })).toHaveCount(0);
});

test('CDN failure cleanly falls back to bundled 2D demo or unavailable notice without crashing', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  try {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('https://cdn.jsdelivr.net/**', (route) => route.abort());

    await page.addInitScript(
      (data) => localStorage.setItem('neuroLift_workspace_guest', JSON.stringify({ version: 0, dirty: false, data })),
      onboarded
    );
    await page.goto('/#planner');

    // Exercise with 2D fallback should automatically show bundled 2D demo.
    await page.getByRole('button', { name: /Incline Dumbbell Press/ }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('3D demo unavailable — showing bundled 2D reference.')).toBeVisible({ timeout: 10000 });
    await expect(dialog.locator('img').first()).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Retry 3D' })).toBeVisible();
    await page.keyboard.press('Escape');

    // 3D-only exercise without 2D fallback should show honest unavailable state.
    await page.getByRole('searchbox', { name: /Search/i }).fill('Low-to-High Cable Fly');
    await page.getByRole('button').filter({ hasText: 'Low-to-High Cable Fly' }).first().click();
    await expect(page.getByRole('dialog').getByText(/3D demo could not load/)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Retry 3D' })).toBeVisible();

    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
