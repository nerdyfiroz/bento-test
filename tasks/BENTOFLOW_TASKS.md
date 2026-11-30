# BentoFlow — Visual Coding Task Pack

> **Implemented 30 Nov 2026:** Tasks A, B, and C below are now implemented in
> the main app (`~/workspace/bentoflow-dashboard/app/page.tsx`, all in that
> one file, no new dependencies). `npm run build` passes. Verification run
> against the production server on port 3000: Task A **12/12 PASS**, Task B
> **11/11 PASS**, Task C **9/9 PASS** (scripts in `tasks/verify-task-a.mjs`,
> `verify-task-b.mjs`, `verify-task-c.mjs`). Fresh screenshots:
> `screenshots/improved-last-month.png`, `screenshots/improved-search-designer.png`.
> The reference-only copy for Task A remains at
> `~/workspace/bentoflow-dashboard-reference/`.

Source material: the BentoFlow dashboard in `~/workspace/bentoflow-dashboard/`
(Next.js 15, React 19, Tailwind 3, Recharts, Lucide). All tasks are grounded in
the screenshots below, which were taken from the app actually running locally
(`npm run build` passed, `http://localhost:3000` returned 200).

Visual source files:
- `screenshots/desktop-top.png` — desktop, 1440×900: sidebar, 4 stat cards,
  Revenue Overview bar chart, Recent Activities, Top Projects, Team Members
- `screenshots/desktop-full.png` — desktop, full page
- `screenshots/mobile-top.png` — mobile, 390×844: sidebar collapsed to a
  hamburger, stat cards stacked 1-up

Verified baseline facts (read from `app/page.tsx` and the screenshots — do not
assume anything else):
- Stat cards on load: Total Revenue **$48,923** (↑12.5%), Active Users **2,459**
  (↑8.2%), New Signups **346** (↑15.3%), Churn Rate **2.45%** (↓1.2%).
- The Revenue Overview period `<select>` (`aria-label="Revenue chart period"`)
  already changes the bar chart (`displayedRevenueData` in `page.tsx`), but the
  four stat cards are hard-coded and never change.
- The header search (`placeholder="Search anything..."`) filters Top Projects
  and Recent Activities only (`filteredProjects`, `filteredActivities`). It does
  not filter Team Members.
- "New Project" (`+` button, top right) opens a modal with Project name
  (required) and Description (optional). Submitting adds the project at 0%
  progress and prepends a Recent Activity `Project "<name>" created` with time
  "Just now", plus a toast "Your new project has been created." There is no
  persistence (reload loses it) and no duplicate-name check.
- The `⌘ K` hint is shown inside the search box, but no keyboard shortcut is
  wired up. Esc does not close the modal or the notification/profile dropdowns.
- Mobile (390px): the sidebar is off-canvas (`-translate-x-full`), opened by
  the hamburger (`aria-label="Open navigation"`).

General rules for every task below:
- Work only in `app/page.tsx` (and `app/globals.css` if a task says so). Do not
  add dependencies, do not change the layout, colours, or demo data except
  where the task explicitly says to.
- After every step: `npm run build` must pass with no TypeScript errors.
- A task is complete only when every check in its "Objective success criteria"
  passes. A screenshot that merely "looks right" is not a pass.

---

## Task A — Make the stat cards follow the Revenue period selector
**Status: SUBMITTABLE. Reference implementation provided and verified.**

### Visual grounding
Desktop screenshot: the four stat cards sit directly above the Revenue
Overview chart. The chart's period selector (top right of the chart card)
offers "This Month", "Last Month", "Last 3 Months". Today, switching it
changes the bars but the cards above it stay at $48,923 / 2,459 / 346 / 2.45% —
a visible inconsistency a user can see in one screenshot.

### Code and artifacts involved
- `app/page.tsx`: `StatCard` component, the `period` state
  (`useState("This Month")`), `displayedRevenueData`, and the four hard-coded
  `<StatCard … />` calls.
- New file (reference only): `verify-task-a.mjs` — Playwright check script.

### Steps
1. Add one source of truth, a `periodStats` map keyed by the exact select
   values `"This Month"`, `"Last Month"`, `"Last 3 Months"`, holding value,
   change, direction, and sparkline trend for each of the four stats.
2. Derive the displayed stats from `period` (e.g. `const stats =
   periodStats[period]`) and pass them into the four existing `StatCard`
   calls. Do not change `StatCard`'s props or styling.
3. Use exactly these values (they are the spec, not suggestions):

| Period | Total Revenue | Active Users | New Signups | Churn Rate |
|---|---|---|---|---|
| This Month | $48,923, ↑12.5% | 2,459, ↑8.2% | 346, ↑15.3% | 2.45%, ↓1.2% |
| Last Month | $41,870, ↑9.4% | 2,214, ↑5.1% | 301, ↑11.8% | 2.81%, ↓0.4% |
| Last 3 Months | $132,480, ↑18.7% | 6,912, ↑14.6% | 978, ↑22.1% | 2.12%, ↓0.9% |

   Trends may differ from the originals, but each period must have its own
   trend array (12 numbers) per stat; reusing the "This Month" trend for
   another period fails Step 3's intent and the visual check.
4. Keep the bar chart behaviour unchanged: it must still switch data per
   period as it does today.

### Expected behaviour
Selecting "Last Month" in the Revenue Overview selector immediately updates
all four stat cards (values, % change, and arrow direction) to the Last Month
row, with no reload and no change to any other panel. Selecting "Last 3
Months" does the same for its row. Selecting "This Month" restores the
original $48,923 / 2,459 / 346 / 2.45%.

### Objective success criteria (how to verify — run, don't eyeball)
1. `npm run build` passes.
2. Run `verify-task-a.mjs` against the production server on port 3001
   (`npm run build && npm run start -- -p 3001`, then `node
   verify-task-a.mjs` from a directory with `playwright-core` installed).
   It must exit 0 with 12/12 PASS lines: for each of the 3 periods, all 4
   expected values are present in the page text after selecting that period.
3. Screenshot check: with "Last Month" selected, the screenshot shows
   $41,870 / 2,214 / 301 / 2.81% in the stat cards (reference screenshot:
   `../../bentoflow-dashboard-reference/screenshots/task-a-last-month.png`).

### Reference implementation (verified)
Location: `~/workspace/bentoflow-dashboard-reference/` — a copy of the app
with only Task A applied (`app/page.tsx`: `periodStats` map + derived
`stats`, `verify-task-a.mjs` included).
Verification actually run on 30 Nov 2026:
- `npm run build` — compiled successfully, 120 kB route, no type errors.
- `node verify-task-a.mjs` — **12/12 PASS, exit 0** (all values above, all
  three periods).
- Screenshot `task-a-last-month.png` visually confirms $41,870 / 2,214 /
  301 / 2.81% with the selector showing "Last Month".

---

## Task B — Search + New Project end-to-end, with persistence and a duplicate guard
**Status: SUBMITTABLE.**

### Visual grounding
Desktop screenshot: header search box; "Top Projects" panel (Website
Redesign 75%, Mobile App 60%, Dashboard UI 90%, Marketing Website 40%);
"New Project" button top right; Recent Activities panel. Mobile screenshot:
the same panels stacked, search still in the header.

### Code and artifacts involved
- `app/page.tsx` only: `search` state, `filteredProjects`,
  `filteredActivities`, `createProject`, the project modal, the toast
  (`notify`), and the `projects` / `activities` state.
- No new dependencies. `localStorage` is the persistence mechanism.

### Steps
1. Extend search so it also filters Team Members by name or role
   (e.g. typing "designer" must show Olivia Rhye and Lana Steiner and hide
   Phoenix Baker and Demi Wilkinson). Projects and Activities keep their
   current filtering. When a panel has no matches it must show its existing
   empty state ("No matching projects." / "No matching activities."), and
   Team Members must show "No matching team members." — add that line.
2. Persist projects (and only projects) in `localStorage` under the key
   `bentoflow.projects.v1`. Load it on mount; fall back to the four seed
   projects when the key is absent or unparseable. Activities are not
   persisted.
3. In `createProject`, reject a name that already exists (case-insensitive,
   trimmed comparison) with the toast "A project with this name already
   exists." Do not add the project, do not add an activity, and do not close
   the modal. An empty/whitespace-only name is already blocked by the
   existing `required` input + trim check — keep that behaviour.
4. Keep the existing success path exactly: new project appears in Top
   Projects at 0%, a Recent Activity `Project "<name>" created` appears at
   the top with time "Just now", and the toast reads "Your new project has
   been created."

### Expected behaviour
A user can search "designer", create a project called "Aurora Analytics",
reload the page, and still see "Aurora Analytics" at 0% in Top Projects.
Creating it a second time is refused with the duplicate toast and the
project list is unchanged.

### Objective success criteria
1. `npm run build` passes.
2. Playwright/manual scripted check (all must pass, in order):
   a. Type `designer` in the search box → Team Members shows exactly Olivia
      Rhye and Lana Steiner; Top Projects shows no projects and displays
      "No matching projects."
   b. Clear the search. Click New Project, enter name `Aurora Analytics`,
      submit → Top Projects contains "Aurora Analytics" with "0%"; Recent
      Activities' first item is `Project "Aurora Analytics" created` with
      "Just now"; toast text is "Your new project has been created."
   c. Reload the page → "Aurora Analytics" is still in Top Projects at 0%.
   d. Open New Project again, enter `aurora analytics` (lowercase), submit
      → toast is "A project with this name already exists.", the modal stays
      open, and Top Projects still contains "Aurora Analytics" exactly once.
   e. `localStorage.getItem("bentoflow.projects.v1")` parses as JSON and
      contains an entry named "Aurora Analytics".
3. No other panel's content changes: the four stat cards and the Revenue
   chart are untouched by this task.

---

## Task C — Keyboard access: ⌘K / Ctrl+K focuses search, Esc closes overlays
**Status: SUBMITTABLE.**

### Visual grounding
Desktop screenshot: the search box shows a `⌘ K` kbd hint on its right edge,
the bell and profile dropdowns in the top bar, and the New Project modal
(when open) as a centred card over a dimmed backdrop. Today the hint promises
a shortcut that does not exist, and Esc closes nothing.

### Code and artifacts involved
- `app/page.tsx` only: the search `<input>` (needs a ref), the modal, the
  notification dropdown (`showNotifications`), the profile dropdown
  (`showProfile`), and the mobile nav (`mobileNav`).
- No new dependencies.

### Steps
1. Add a `keydown` listener on `window` (registered in `useEffect`, removed
   on cleanup). On `Cmd+K` (macOS) or `Ctrl+K` (other platforms), prevent
   the browser default and focus the search input. The shortcut must work
   from anywhere on the page, including when focus is in the modal's
   description field — except it must not fire while the user is typing the
   shortcut inside the search input itself with text selected (no-op is
   acceptable; document the choice in a code comment).
2. On `Escape`: close, in this order of precedence, (1) the New Project
   modal if open, else (2) the notification dropdown if open, else (3) the
   profile dropdown if open, else (4) the mobile nav if open. Exactly one
   layer closes per Esc press.
3. Do not change the visible `⌘ K` hint, the modal, or any dropdown's
   appearance. Do not add a global shortcut for anything else.

### Expected behaviour
Pressing Ctrl+K (or ⌘K) puts the cursor in "Search anything...". Pressing
Esc while the New Project modal is open closes the modal and returns focus
to the New Project button. Pressing Esc with only the notifications dropdown
open closes that dropdown.

### Objective success criteria
1. `npm run build` passes.
2. Playwright keyboard check (all must pass):
   a. Load the page, press `Control+K` → `document.activeElement` is the
      search input (placeholder "Search anything...").
   b. Type `Mobile` in search, press `Control+K` again → focus is still in
      the search input and its value is still "Mobile" (no clear, no reload).
   c. Click New Project, press `Escape` → the modal is gone
      (`#project-name` is not in the DOM) and focus is on the New Project
      button.
   d. Click the bell, press `Escape` → the notifications panel ("3 new") is
      gone; the page behind it is unchanged.
   e. At 390px width, open the hamburger nav, press `Escape` → the sidebar
      is off-canvas again.
3. No mouse behaviour regresses: clicking the bell, profile, and New Project
   still opens/closes exactly as before (spot-check by hand or script).

---

## Review log — tasks from other contributors

### R1 — "Improve the dashboard design"
**Verdict: FLAG — AMBIGUOUS / UNGRADABLE. Do not submit.**
- No visual target: no mockup, screenshot annotation, or before/after
  reference. "Improve" has no direction — spacing? colour? typography?
- No code scope: it does not name a file, component, or even a panel.
- No success criteria: there is no check that could distinguish a pass from
  a plausible-looking failure. Any submission would be graded on taste.
- To fix it, the contributor must attach one annotated screenshot, name the
  exact panel and file, and state a measurable outcome (e.g. "at 390px the
  stat cards no longer overflow horizontally — verified by a 390px
  screenshot with no horizontal scrollbar").

### R2 — "Add dark mode to the dashboard"
**Verdict: FLAG — AMBIGUOUS / UNGRADABLE as written. Do not submit.**
- No dark-mode mockup is supplied, so the expected colours are undefined.
  The current palette is explicit in `app/globals.css` (`--page: #f4f3f8`,
  `--purple: #7544e8`, panel `#ffffff`) — a dark variant would need an exact
  replacement palette for every one of those tokens, plus the Recharts bar
  colours (`#b99af3` / `#7947df`) and the status-dot colours.
- No behaviour is specified: toggle location? persisted preference?
  follows `prefers-color-scheme`? All three are different tasks.
- No verifiable criterion: "looks good in dark mode" cannot be checked.
  A gradable version would need a supplied dark mockup, a named toggle
  control, and a check such as "with dark mode on, the computed
  `background-color` of `body` is `#17161f` and all stat-card text has a
  contrast ratio ≥ 4.5:1".

### R3 — "Make the Revenue Overview chart show weekly data"
**Verdict: FLAG — AMBIGUOUS. Needs one definition before it can be submitted.**
- "Weekly" is undefined against the data on screen: the chart's x-axis is
  May 1, 5, 8, 12, 16, 19, 22, 26, 29 (irregular 3–4 day gaps) and the values
  are in thousands with no unit beyond the `K` formatter. It is unclear
  whether "weekly" means re-bucketing those 9 points into calendar weeks,
  adding a new weekly dataset, or only relabelling the axis.
- Fix: state the exact aggregation (e.g. "sum `current` per ISO week,
  weeks starting Monday, labels 'W19', 'W20'…") and the exact expected bar
  values, then it becomes gradable the same way Task A is.

---

## How to run the verification
```bash
cd ~/workspace/bentoflow-dashboard-reference   # Task A reference
npm run build
npm run start -- -p 3001                        # in a separate shell
node verify-task-a.mjs                          # from a dir with playwright-core; expect 12/12 PASS, exit 0
```
For Tasks B and C, the criteria above are written as scripted Playwright
checks (selectors given: search input by placeholder "Search anything...",
period select by `aria-label="Revenue chart period"`, modal input
`#project-name`, bell by `aria-label="Notifications"`). A submission that
passes its criteria by hand-waving instead of by running them is not a pass.
