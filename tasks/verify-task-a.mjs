// verify-task-a.mjs — objective check for Task A.
// Usage: npm run build && npm run start -- -p 3001  (in another shell), then: node verify-task-a.mjs
// Exits 0 only if every expected stat value appears for every period.
import { chromium } from 'playwright-core';

const EXPECTED = {
  'This Month': ['$48,923', '2,459', '346', '2.45%'],
  'Last Month': ['$41,870', '2,214', '301', '2.81%'],
  'Last 3 Months': ['$132,480', '6,912', '978', '2.12%'],
};

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(1500);

let failures = 0;
for (const [period, values] of Object.entries(EXPECTED)) {
  await page.selectOption('select[aria-label="Revenue chart period"]', period);
  await page.waitForTimeout(600);
  const text = await page.textContent('main');
  for (const v of values) {
    const ok = text.includes(v);
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${period}  contains ${v}`);
    if (!ok) failures++;
  }
  if (period === 'Last Month') {
    await page.screenshot({ path: '/home/hatch/workspace/bentoflow-dashboard/screenshots/task-a-last-month.png' });
  }
}
await browser.close();
if (failures) { console.log(`${failures} check(s) failed`); process.exit(1); }
console.log('All Task A checks passed.');
