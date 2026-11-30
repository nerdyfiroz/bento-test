# BentoFlow Dashboard

A responsive analytics dashboard recreation based on the supplied Micro1 reference screenshot.

## Stack
- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS 3
- Recharts
- Lucide React

## Requirements
- Node.js 20.9+ (Node.js 22 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm run start
```

## Included interactions
- Responsive mobile navigation and collapsible desktop sidebar
- Dashboard section navigation state
- Search filters for projects and recent activities
- New Project modal; created projects and activities appear immediately
- Notification and profile dropdowns
- Revenue period selector
- Expand/collapse recent activities and team list
- Toast feedback for actions

## Notes
This is a frontend-only demo using representative dashboard data. Authentication, database persistence, billing, live notifications, and real project APIs are not connected. The charts and UI are functional with local demo state.

## Main files
- `app/page.tsx` — dashboard components, sample data, and interactions
- `app/globals.css` — global styles and Tailwind directives
- `app/layout.tsx` — root layout and metadata
- `tailwind.config.ts` — Tailwind theme
