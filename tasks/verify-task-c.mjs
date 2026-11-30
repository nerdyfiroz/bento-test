// verify-task-c.mjs — Task C checks. Run against http://localhost:3000 with a fresh browser context.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let failures = 0;
const check = (ok, label) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`); if (!ok) failures++; };

await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(1200);

// a: Ctrl+K focuses search
await page.keyboard.press('Control+k');
await page.waitForTimeout(300);
check(await page.evaluate(() => document.activeElement?.getAttribute('placeholder') === 'Search anything...'), 'C-a Ctrl+K focuses search input');

// b: type, Ctrl+K again -> focus stays, value kept
await page.keyboard.type('Mobile');
await page.keyboard.press('Control+k');
await page.waitForTimeout(300);
check(await page.evaluate(() => document.activeElement?.getAttribute('placeholder') === 'Search anything...' && document.activeElement.value === 'Mobile'), 'C-b Ctrl+K again keeps focus and value "Mobile"');
await page.fill('input[placeholder="Search anything..."]', '');
await page.waitForTimeout(300);

// c: open modal, Esc -> modal gone, focus on New Project button
await page.click('button:has-text("New Project")');
await page.waitForTimeout(400);
check(await page.locator('#project-name').count() === 1, 'C-c modal opens');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
check(await page.locator('#project-name').count() === 0, 'C-c Esc closes modal');
check(await page.evaluate(() => document.activeElement?.textContent?.includes('New')), 'C-c focus returns to New Project button');

// d: bell dropdown, Esc -> closed
await page.click('button[aria-label="Notifications"]');
await page.waitForTimeout(400);
check(await page.textContent('main').then(t => t.includes('3 new')), 'C-d notifications open');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
check(!(await page.textContent('main')).includes('3 new'), 'C-d Esc closes notifications');

// e: mobile 390px, hamburger nav, Esc -> closed
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(400);
await page.click('button[aria-label="Open navigation"]');
await page.waitForTimeout(500);
const navVisible = await page.evaluate(() => {
  const els = [...document.querySelectorAll('aside')];
  return els.some(a => !a.className.includes('-translate-x-full'));
});
check(navVisible, 'C-e mobile nav opens');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
const navClosed = await page.evaluate(() => {
  const els = [...document.querySelectorAll('aside')];
  return els.every(a => a.className.includes('-translate-x-full'));
});
check(navClosed, 'C-e Esc closes mobile nav');

await browser.close();
if (failures) { console.log(`${failures} check(s) failed`); process.exit(1); }
console.log('All Task C checks passed.');
