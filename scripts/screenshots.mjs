// Takes the real app screens used in the video.
// Start the app first:  cd ../skinmatch && python3 -m http.server 8000
// Then run:             npm run screens
//
// Writes PNGs (390 × 844 CSS px, device scale 3) to public/screens/ and the
// position of every element the video zooms into to public/screens/layout.json.

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const APP = process.env.APP_LOCAL_URL || 'http://localhost:8000/';
const OUT = new URL('../public/screens/', import.meta.url);
const VIEWPORT = { width: 390, height: 844 };

// Example user: combination skin, shiny T-zone, dark spots + blackheads, 200–350 PLN, full routine.
// Values are option indexes in ../skinmatch/quiz.js.
/** Today at 08:30 local time. */
const MORNING = () => { const d = new Date(); d.setHours(8, 30, 0, 0); return d; };

const ANSWERS = [
  { q: 1, pick: 'Shiny on forehead and nose' },
  { q: 2, pick: 'Only the T-zone' },
  { q: 3, pick: 'Visible on the nose and around it' },
  { q: 4, pick: 'Rarely' },
  { q: 5, pick: 'Rarely or never' },
  { q: 6, pick: 'No' },
  { q: 7, pick: 'Occasionally' },
  { q: 8, pick: ['Dark spots or post-acne marks', 'Blackheads and pores'] },
  { q: 9, pick: '20–29' },
  { q: 10, pick: '200–350 PLN' },
  { q: 11, pick: 'Full routine' },
  { q: 12, pick: ['Nothing'] },
];

// The suggested question tapped in the chat scene.
const CHAT_QUESTION = 'How do I use my serum?';

const layout = { viewport: VIEWPORT, scale: 3 };

const box = async (page, selector) => {
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error(`Not on screen: ${selector}`);
  // Page coordinates (include scroll), so they also work on full-page shots.
  const scrollY = await page.evaluate(() => window.scrollY);
  return { x: b.x, y: b.y + scrollY, width: b.width, height: b.height };
};

const settle = (page, ms = 900) => page.waitForTimeout(ms);

/** Box in viewport coordinates, for screenshots taken at the current scroll position. */
const vbox = async (page, selector) => {
  const b = await page.locator(selector).last().boundingBox();
  if (!b) throw new Error(`Not on screen: ${selector}`);
  return { x: b.x, y: b.y, width: b.width, height: b.height };
};

const shot = async (page, name, opts = {}) => {
  await page.screenshot({ path: new URL(`${name}.png`, OUT).pathname, ...opts });
  console.log(`saved ${name}.png`);
};

const answer = (page, label) => page.locator('[data-answer]').filter({ hasText: label }).first();

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  // Film in the morning so Home shows "Good morning" and the Morning checklist, whatever the real time is.
  await page.clock.setFixedTime(MORNING());

  // 1. Start screen
  await page.goto(APP);
  await page.waitForSelector('[data-splash="start"]');
  await page.evaluate(() => document.fonts.ready);
  await settle(page, 1500);
  layout.start = { button: await box(page, '[data-splash="start"]') };
  await shot(page, '01-start');

  // Start → welcome → skip onboarding → quiz
  await page.click('[data-splash="start"]');
  await page.click('[data-go="start"]');
  await page.click('[data-onb="skip"]');
  await page.waitForSelector('.screen-quiz');
  await settle(page);

  // 2. Question 1 before and after the tap. Single answers auto-advance after 200 ms,
  //    so hold that timer until the screenshot is taken.
  layout.quiz = { answers: await box(page, '.answers') };
  await shot(page, '02a-quiz-q1');
  await page.evaluate(() => {
    const original = window.setTimeout;
    window.__held = [];
    window.setTimeout = (fn, ms, ...rest) => (ms === 200 ? (window.__held.push(fn), 0) : original(fn, ms, ...rest));
    window.__restore = () => { window.setTimeout = original; };
  });
  const first = answer(page, ANSWERS[0].pick);
  layout.quiz.selected = await box(page, `[data-answer="${await first.getAttribute('data-answer')}"]`);
  await first.click();
  await settle(page, 400);
  await shot(page, '02-quiz-q1-selected');
  await page.evaluate(() => { window.__restore(); window.__held.forEach((fn) => fn()); });

  // Questions 2–12
  for (const { q, pick } of ANSWERS.slice(1)) {
    await page.waitForFunction((n) => document.querySelector('.q-count')?.textContent.includes(`Question ${n} of`), q);
    for (const label of [].concat(pick)) await answer(page, label).click();
    if (Array.isArray(pick)) await page.click('[data-quiz="next"]');
  }

  // 3. Result top (skin profile card)
  await page.waitForSelector('.screen-result');
  await settle(page, 1200);
  layout.result = {
    profileCard: await box(page, '.profile-card'),
    morning: await box(page, '.routine-head'),
    total: await box(page, '.total-row'),
    budgetNote: await box(page, '.budget-note'),
  };
  layout.result.fullHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  await shot(page, '03-result-top');

  // 4. Routine cards and the total, scrolled so the total sits near the bottom.
  const { total } = layout.result;
  const scrollTo = Math.max(0, total.y + total.height + 120 - VIEWPORT.height);
  await page.evaluate((y) => window.scrollTo(0, y), scrollTo);
  await settle(page, 600);
  layout.result.routineScroll = scrollTo;
  await shot(page, '04-result-routine');

  // Full result page for the pan in scene 5.
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page, 300);
  await shot(page, '04b-result-full', { fullPage: true });
  const routineText = await page.evaluate(() => ({
    profile: document.querySelector('.profile-type')?.textContent.trim(),
    total: document.querySelector('.total-amount')?.textContent.trim(),
    budget: document.querySelector('.budget-note')?.textContent.trim(),
  }));
  layout.result.text = routineText;
  console.log('result:', routineText);

  // 5. Save the routine: the SkinMatch card opens. Film the sheet, keep the card image itself,
  //    then close it to land on Home.
  await page.click('[data-result="save"]');
  await page.waitForSelector('.share-img');
  await settle(page, 900);
  layout.card = { send: await vbox(page, '[data-share="friends"]'), save: await vbox(page, '[data-share="save"]') };
  await shot(page, '07-card-sheet');
  const card = await page.locator('.share-img').getAttribute('src');
  await writeFile(new URL('07-card.png', OUT), Buffer.from(card.split(',')[1], 'base64'));
  console.log('saved 07-card.png');
  await page.keyboard.press('Escape');

  // Home checklist: tick the first step.
  await page.waitForSelector('.card-today');
  await settle(page);
  const tick = page.locator('[data-tick]').first();
  if (await tick.count()) {
    const checkbox = await box(page, '[data-tick] .check-box');
    await shot(page, '05a-home-unticked');
    await tick.click();
    await settle(page, 900);
    layout.home = { checkbox, ticked: await box(page, '.check-row.is-done'), checklist: await box(page, '.card-today') };
    await shot(page, '05-home-checklist');
  } else {
    console.log('No tickable step on Home – skipped 05-home-checklist');
  }

  // 6. Ask SkinMatch: the chat with its suggested questions, then the answer to one of them.
  await page.evaluate(() => { location.hash = '#chat'; });
  await page.waitForSelector('#chat-input');
  await settle(page);
  const chip = page.locator('[data-ask]').filter({ hasText: CHAT_QUESTION }).first();
  layout.chat = { chip: await vbox(page, `[data-ask="${CHAT_QUESTION}"]`) };
  await shot(page, '06a-chat');
  await chip.click();
  await page.waitForSelector('.chat-msg.is-bot:not(.is-typing) + .chat-msg.is-user + .chat-msg.is-bot:not(.is-typing), .chat-msg.is-user + .chat-msg.is-bot:not(.is-typing)');
  await settle(page, 1200);
  layout.chat.answer = await vbox(page, '.chat-msg.is-bot');
  layout.chat.answerText = (await page.locator('.chat-msg.is-bot p').last().textContent()).trim();
  await shot(page, '06-chat-answer');
  console.log('chat:', layout.chat.answerText);

  await writeFile(new URL('layout.json', OUT), JSON.stringify(layout, null, 2));
  console.log('saved layout.json');
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
