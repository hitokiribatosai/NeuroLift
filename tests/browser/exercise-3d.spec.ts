import { test, expect } from '@playwright/test';

const onboarded = {
  neuroLift_hasCompletedOnboarding: 'true',
  neuroLift_userGoal: 'strength',
};

const activeSession = {
  ...onboarded,
  neuroLift_tracker_phase: 'active',
  neuroLift_tracker_muscles: JSON.stringify(['Chest']),
  neuroLift_tracker_selected_exercises: JSON.stringify(['Dumbbell Incline Bench Press']),
  neuroLift_tracker_active_exercises: JSON.stringify([
    {
      name: 'Dumbbell Incline Bench Press',
      sets: [{ id: 's1', weight: 20, reps: 10, completed: false }],
    },
  ]),
};

test('library renders 684 3D exercises, prioritizes science-backed entries, and renders interactive 3D viewer', async ({ page }) => {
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

  // Open Library and verify full 684-exercise badge + direct study priority on Chest / Upper Chest.
  await page.goto('/#planner');
  await expect(page.getByText('684 exercise demos')).toBeVisible();
  const firstCard = page.locator('button.group').first();
  await expect(firstCard).toContainText('Barbell Incline Bench Press');
  await expect(firstCard).toContainText('Direct training study');

  // Open Dumbbell Incline Bench Press modal.
  await page.getByRole('button', { name: /Dumbbell Incline Bench Press/ }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByText('Loading 3D demonstration…')).toBeHidden({ timeout: 25000 });

  // Verify 3D controls (no 2D button) and MIT attribution.
  await expect(dialog.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Speed:/ })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Male', exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Female', exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: '2D', exact: true })).toHaveCount(0);
  await expect(dialog.getByRole('link', { name: 'TalktoFit 3D Exercises (MIT)' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'gym3d (MIT)' })).toBeVisible();

  // Verify active accent pill contrast (#17242a) in light & dark mode.
  expect(
    await dialog.getByRole('button', { name: 'Male', exact: true }).evaluate((el) => getComputedStyle(el).color)
  ).toBe('rgb(23, 36, 42)');

  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(dialog.getByRole('button', { name: 'Play' })).toBeVisible();
  await dialog.getByRole('button', { name: /Speed: 1×/ }).click();
  await expect(dialog.getByRole('button', { name: /Speed: 0\.5×/ })).toBeVisible();
  await dialog.getByRole('group', { name: 'Target muscles' }).getByRole('button', { name: 'Chest' }).click();

  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await page.waitForTimeout(200);
  expect(
    await dialog.getByRole('button', { name: 'Male', exact: true }).evaluate((el) => getComputedStyle(el).color)
  ).toBe('rgb(23, 36, 42)');
  await page.evaluate(() => document.documentElement.classList.remove('dark'));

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

test('Cable Low-to-High Fly and Pike Push-Up open directly in 3D viewer', async ({ page }) => {
  await page.addInitScript(
    (data) => localStorage.setItem('neuroLift_workspace_guest', JSON.stringify({ version: 0, dirty: false, data })),
    onboarded
  );
  await page.goto('/#planner');
  for (const name of ['Cable Low-to-High Fly', 'Pike Push-Up']) {
    await page.getByRole('searchbox', { name: /Search/i }).fill(name);
    const card = page.getByRole('button').filter({ hasText: name }).first();
    await expect(card).toContainText('3D demo');
    await expect(card.locator('img')).toHaveCount(0);
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('canvas')).toBeVisible();
    await expect(dialog.getByText('Loading 3D demonstration…')).toBeHidden({ timeout: 25000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }
});

test('CDN failure shows honest unavailable notice and Retry 3D without crashing', async ({ browser }) => {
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

    await page.getByRole('button', { name: /Dumbbell Incline Bench Press/ }).first().click();
    await expect(page.getByRole('dialog').getByText(/3D demo could not load/)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Retry 3D' })).toBeVisible();

    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
