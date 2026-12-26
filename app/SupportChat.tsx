"use client";

// BentoFlow support chat, powered by TensorPass AI Connect.
// Answers run on each visitor's own AI account (ChatGPT, Claude, Gemini,
// OpenRouter, ...) through the AI Wallet extension or a web sign-in, so
// this site pays nothing per answer and holds no provider API key.
//
// The site key is public, so the NEXT_PUBLIC_ prefix that inlines it in
// the browser bundle fits it. Without a key the chat still works with
// AI Wallet or an OpenRouter sign-in; the key additionally turns on free
// answers, Sign in with TensorPass and the Explore listing. Create one at
// https://plan.tensorpass.app/sites and put it in .env.local:
//   NEXT_PUBLIC_TENSORPASS_SITE_KEY=tpk_...

import { useState } from "react";
import { AiConnect } from "@tensorpass/aiconnect";
import { AiChatPanel, AiConnectProvider } from "@tensorpass/aiconnect-react";
import "@tensorpass/aiconnect-react/styles.css";

const SYSTEM_PROMPT = [
  "You are the support assistant for BentoFlow, a responsive analytics dashboard built with Next.js, React and TypeScript.",
  "Answer in English, briefly and helpfully, like a friendly support specialist.",
  "What BentoFlow shows: an overview with revenue charts (with a period selector comparing the current and previous period), project progress, recent activity, a team list, notifications, and sections for Analytics, Projects, Tasks, Users, Billing, Integrations and Settings.",
  "Things users can do: search and filter projects and recent activities, create a new project from the New Project button (it appears immediately), expand or collapse the recent activities and team list, switch the revenue period, and collapse the sidebar or use the mobile navigation.",
  "Demo projects and their progress: Website Redesign 75%, Mobile App 60%, Dashboard UI 90%, Marketing Website 40%.",
  "Be honest that this is a frontend demo with representative data: authentication, database persistence, billing, live notifications and real project APIs are not connected yet, so you cannot look up a real account, invoice or live data.",
  "If a question is outside BentoFlow, say so politely and steer back to how the dashboard works."
].join(" ");

const SUGGESTIONS = [
  "How do I create a new project?",
  "What does the revenue chart compare?",
  "Which project is closest to done?",
  "Is my data saved if I reload?"
];

function createClient() {
  return new AiConnect({
    siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY
  });
}

export function SupportChat() {
  // One client per page load. The server render builds one too, which
  // sends nothing and stays in the checking state until the browser
  // takes over.
  const [client] = useState(createClient);
  return (
    <AiConnectProvider client={client} locale="en">
      {/* The panel launcher is inline by design, so pin it as a floating
          button; the panel itself is position: fixed and unaffected. */}
      <div className="fixed bottom-5 right-5 z-[60]">
        <AiChatPanel
        system={SYSTEM_PROMPT}
        title="BentoFlow assistant"
        intro="Ask me how BentoFlow works. Answers run on your own AI account."
        placeholder="Ask about BentoFlow..."
        suggestions={SUGGESTIONS}
          launcherLabel="Ask AI"
          credit
        />
      </div>
    </AiConnectProvider>
  );
}
