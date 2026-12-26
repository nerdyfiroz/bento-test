# BentoFlow Dashboard

A responsive analytics dashboard recreation based on the supplied Micro1 reference screenshot.

## Stack
- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS 3
- Recharts
- Lucide React
- TensorPass AI Connect (`@tensorpass/aiconnect` + `@tensorpass/aiconnect-react`)

## AI support chat (TensorPass AI Connect)

The **Ask AI** button opens the BentoFlow assistant, an English support
chat powered by [AI Connect](https://github.com/tensorpass/aiconnect).
Each answer runs on the visitor's own AI account (ChatGPT, Claude,
Gemini, OpenRouter, ...) through the AI Wallet extension or a web
sign-in, so the site pays nothing per answer and holds no provider
API key. The assistant knows how the dashboard works and is upfront
that this is a frontend demo with representative data.

The integration lives in `app/SupportChat.tsx` (the only AI Connect
client component) and is rendered from `app/layout.tsx`.

Optional site key: create one at https://plan.tensorpass.app/sites,
copy `.env.example` to `.env.local`, and set
`NEXT_PUBLIC_TENSORPASS_SITE_KEY`. The key turns on free answers,
Sign in with TensorPass and the Explore listing; without it the chat
still works with AI Wallet or an OpenRouter sign-in.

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
- `app/SupportChat.tsx` — AI Connect support chat (client component)
- `app/globals.css` — global styles and Tailwind directives
- `app/layout.tsx` — root layout, metadata, and the support chat
- `tailwind.config.ts` — Tailwind theme
