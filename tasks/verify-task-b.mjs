// verify-task-b.mjs — Task B checks. Run against http://localhost:3000 with a fresh browser context.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let failures = 0;
const check = (ok, label) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`); if (!ok) failures++; };

await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(1200);

// 2a: search "designer" -> team shows Olivia + Lana only; projects empty state
await page.fill('input[placeholder="Search anything..."]', 'designer');
await page.waitForTimeout(500);
let body = await page.textContent('main');
check(body.includes('Olivia Rhye') && body.includes('Lana Steiner'), 'B2a team shows Olivia + Lana for "designer"');
check(!body.includes('Phoenix Baker') && !body.includes('Demi Wilkinson'), 'B2a team hides Phoenix + Demi for "designer"');
check(body.includes('No matching projects.'), 'B2a "No matching projects." shown');

// clear search
await page.fill('input[placeholder="Search anything..."]', '');
await page.waitForTimeout(400);

// 2b: create Aurora Analytics
await page.click('button:has-text("New Project")');
await page.fill('#project-name', 'Aurora Analytics');
await page.click('button[type="submit"]:has-text("Create project")');
await page.waitForTimeout(600);
body = await page.textContent('main');
check(body.includes('Aurora Analytics') && body.includes('0%'), 'B2b Aurora Analytics appears at 0%');
check(body.includes('Project "Aurora Analytics" created'), 'B2b activity "Project Aurora Analytics created" at top');
check(body.includes('Your new project has been created.'), 'B2b success toast shown');

// 2c: reload -> still there
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
body = await page.textContent('main');
check(body.includes('Aurora Analytics'), 'B2c Aurora Analytics persists after reload');
const stored = await page.evaluate(() => localStorage.getItem('bentoflow.projects.v1'));
check(stored && JSON.parse(stored).some(p => p.name === 'Aurora Analytics'), 'B2e localStorage bentoflow.projects.v1 contains Aurora Analytics');

// 2d: duplicate (lowercase) -> refused, modal stays open, exactly once
await page.click('button:has-text("New Project")');
await page.fill('#project-name', 'aurora analytics');
await page.click('button[type="submit"]:has-text("Create project")');
await page.waitForTimeout(600);
body = await page.textContent('main');
check(body.includes('A project with this name already exists.'), 'B2d duplicate toast shown');
check(await page.locator('#project-name').count() === 1, 'B2d modal stays open on duplicate');
const count = await page.locator('text=Aurora Analytics').count();
check(count === 1, `B2d Aurora Analytics appears exactly once in projects (count=${count})`);

await browser.close();
if (failures) { console.log(`${failures} check(s) failed`); process.exit(1); }
console.log('All Task B checks passed.');
