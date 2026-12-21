import { expect, test } from '@playwright/test';

const seedWorkspace = (data: Record<string, string>) => {
  localStorage.setItem(
    'neuroLift_workspace_guest',
    JSON.stringify({
      version: 0,
      dirty: false,
      data: {
        neuroLift_hasCompletedOnboarding: 'true',
        neuroLift_userGoal: 'hypertrophy',
        'neurolift.device-tour.v1': JSON.stringify({ mode: 'done', step: 0 }),
        ...data,
      },
    }),
  );
};

test.describe('website alignment and contrast regressions', () => {
  test('clock timer inputs stay large and readable on desktop and mobile', async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.addInitScript(seedWorkspace, { neuroLift_web_theme: 'light' });
      await page.goto('/#clock');
      await page.getByRole('button', { name: 'Timer', exact: true }).click();
      const inputs = page.locator('.clock-time-input');
      await expect(inputs).toHaveCount(2);
      for (const input of await inputs.all()) {
        const box = await input.boundingBox();
        const fontSize = await input.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(box && box.width >= 40).toBe(true);
        expect(fontSize).toBeGreaterThanOrEqual(32);
      }
    }
  });

  test('Arabic dark mode keeps primary buttons and active lime pills legible', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(seedWorkspace, {
      language: 'ar',
      neuroLift_web_theme: 'dark',
      neuroLift_theme: 'dark',
      neuroLift_tracker_phase: 'active',
      neuroLift_tracker_selected_exercises: JSON.stringify(['Barbell Bench Press', 'Incline Dumbbell Press']),
      neuroLift_tracker_active_exercises: JSON.stringify([
        {
          id: 'ae1',
          name: 'Barbell Bench Press',
          sets: [{ id: 's1', weight: 80, reps: 8, completed: true }],
        },
        {
          id: 'ae2',
          name: 'Incline Dumbbell Press',
          sets: [{ id: 's2', weight: 30, reps: 10, completed: false }],
        },
      ]),
    });
    await page.goto('/#tracker');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveClass(/dark/);

    const activePill = page.locator('.web-session-exercises button[aria-current="step"]').first();
    await expect(activePill).toBeVisible();
    await expect(activePill).toHaveCSS('color', 'rgb(23, 36, 42)');

    const finishButton = page.locator('.web-session-actions .web-primary').first();
    await expect(finishButton).toBeVisible();
    const colors = await finishButton.evaluate((el) => {
      const s = getComputedStyle(el);
      return { color: s.color, bg: s.backgroundColor };
    });
    expect(colors.color).not.toBe(colors.bg);
  });

  test('Tracker setup Next Planned Workout buttons remain readable in light and dark modes', async ({ page }) => {
    const tomorrowDay = (new Date().getDay() + 1) % 7;
    for (const theme of ['light', 'dark']) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.addInitScript(seedWorkspace, {
        neuroLift_web_theme: theme,
        neuroLift_theme: theme,
        neuroLift_templates: JSON.stringify([
          {
            id: 't1',
            name: 'Upper Power Day',
            exercises: [{ name: 'Barbell Bench Press', defaultSets: 3, defaultReps: 8, defaultWeight: 80 }],
          },
        ]),
        neuroLift_weekly_schedule: JSON.stringify({ [tomorrowDay]: 't1' }),
      });
      await page.goto('/#tracker');
      const card = page.locator('section[aria-label="Next planned workout"]');
      await expect(card).toBeVisible();
      for (const button of await card.locator('button').all()) {
        const colors = await button.evaluate((el) => {
          const s = getComputedStyle(el);
          return { color: s.color, bg: s.backgroundColor };
        });
        expect(colors.color).not.toBe(colors.bg);
      }
    }
  });

  test('Exercise Library research section in dark mode keeps card text readable', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(seedWorkspace, {
      neuroLift_web_theme: 'dark',
      neuroLift_theme: 'dark',
    });
    await page.goto('/#planner');
    const section = page.locator('section').filter({ has: page.locator('article') }).last();
    await expect(section).toBeVisible();
    const outerBg = await section.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(outerBg).not.toBe('rgb(215, 247, 107)');
    const article = section.locator('article').first();
    const headingColors = await article.locator('h5').first().evaluate((el) => {
      const card = el.closest('article')!;
      return {
        color: getComputedStyle(el).color,
        bg: getComputedStyle(card).backgroundColor,
      };
    });
    expect(headingColors.color).not.toBe(headingColors.bg);
  });

  test('Journal workout card action buttons do not overlap title or total volume on mobile EN and AR', async ({ page }) => {
    for (const lang of ['en', 'ar']) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(seedWorkspace, {
        language: lang,
        neuroLift_web_theme: 'light',
        neuroLift_history: JSON.stringify([
          {
            id: 'w1',
            date: new Date().toISOString(),
            durationSeconds: 2820,
            totalVolume: 6420,
            name: 'Upper Power & Hypertrophy Day',
            exercises: [
              {
                id: 'e1',
                name: 'Barbell Bench Press',
                sets: [{ id: 's1', weight: 80, reps: 8, completed: true }],
              },
            ],
          },
        ]),
      });
      await page.goto('/#journal');
      const title = page.getByRole('heading', { name: 'Upper Power & Hypertrophy Day' });
      await expect(title).toBeVisible();
      const card = title.locator('xpath=ancestor::div[contains(@class,"rounded-")]').first();
      const editBtn = card.locator('button[title="Edit workout"]');
      const volumeBox = card.locator('.text-end').first();
      const [editRect, titleRect, volRect] = await Promise.all([
        editBtn.boundingBox(),
        title.boundingBox(),
        volumeBox.boundingBox(),
      ]);
      expect(editRect && titleRect && volRect).toBeTruthy();
      const overlaps = (
        a: { x: number; y: number; width: number; height: number },
        b: { x: number; y: number; width: number; height: number },
      ) =>
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      expect(overlaps(editRect!, titleRect!)).toBe(false);
      expect(overlaps(editRect!, volRect!)).toBe(false);
    }
  });

  test('Home Next Planned Workout card keeps vertical spacing above dashboard grid', async ({ page }) => {
    const tomorrowDay = (new Date().getDay() + 1) % 7;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(seedWorkspace, {
      neuroLift_web_theme: 'light',
      neuroLift_templates: JSON.stringify([
        {
          id: 't1',
          name: 'Upper Power Day',
          exercises: [{ name: 'Barbell Bench Press', defaultSets: 3, defaultReps: 8, defaultWeight: 80 }],
        },
      ]),
      neuroLift_weekly_schedule: JSON.stringify({ [tomorrowDay]: 't1' }),
    });
    await page.goto('/#home');
    const card = page.locator('.web-next-planned');
    const grid = page.locator('.web-dashboard-grid');
    await expect(card).toBeVisible();
    await expect(grid).toBeVisible();
    const [cardRect, gridRect] = await Promise.all([card.boundingBox(), grid.boundingBox()]);
    expect(gridRect!.y - (cardRect!.y + cardRect!.height)).toBeGreaterThanOrEqual(12);
  });
});
