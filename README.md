# MINDELY AI — Feel. Reflect. Understand. Grow.

An original, privacy-conscious emotional wellness and self-reflection platform for women and girls, built around **The Emotional Atlas** and a guided **Reflection Space**.

---

## 1. Problem & Target Users

Women and girls navigate layered daily emotional pressures — academic demands, workplace strain, family expectations, social comparison, life transitions, exhaustion, and loneliness. Not every difficult feeling calls for clinical diagnosis, yet many existing tools either gamify emotions with streak pressure or reduce support to an unguided AI chat box.

MINDELY AI offers a calm, human-centred alternative: a structured reflection journey where AI is optional, consent-gated, and clearly bounded.

---

## 2. Solution & Originality ("The Emotional Atlas")

MINDELY AI treats emotions as a personal landscape — terrain to notice and explore rather than labels that define a person.

- **Visual Identity:** Editorial typography (`Fraunces` + `Plus Jakarta Sans`), Primary Deep Pink (`#C2185B`), Rich Berry (`#8E174D`), Hot Rose Accent (`#E83E8C`), Soft Blush (`#FCE4EC`), Pale Rose (`#FFF3F6`), Warm Ivory (`#FFFAF8`), Deep Charcoal (`#241A20`), and Muted Mauve (`#987D8B`), paired with an original topographic **Emotional Atlas** SVG system that responds live to check-in selections.
- **Signature Reflection Space:** Combines emotional check-in context, a tailored writing prompt, optional follow-up reflection, **explicit opt-in consent before any data reaches Gemini**, structured JSON AI reflection (acknowledgement, reflection, possible themes, one gentle question, 1–2 practical next steps, user-authority reminder), and private journal saving.
- **Real Data Insights & Practical Resets:** Chart.js visualisations driven exclusively by self-reported check-ins, interactive breathing/grounding/self-compassion activities, and complete user data export & deletion controls.

---

## 3. Safety Boundaries & Limitations

MINDELY AI is **not** a clinical mental health service, therapist, diagnostic tool, or emergency intervention platform.

- Deterministic safety checks (`shared/safety.ts`) run both in the browser before transmission and on the server (`api/reflect.ts`) prior to calling Gemini, plus output screening on AI responses.
- High-risk expressions (self-harm, suicidal distress, immediate physical danger, abuse, or severe hopelessness) pause the ordinary reflection flow immediately and surface calm guidance toward trusted people, qualified professionals, and verified local emergency/support directories (`findahelpline.com`, local emergency services).
- The platform never claims to monitor messages continuously, never claims to dispatch emergency services, and never fabricates telephone numbers or unverified crisis lines.

---

## 4. Technical Architecture

- **Frontend:** React 18, TypeScript (strict), Vite, Tailwind CSS, React Router v6 (lazy-loaded routes), Lucide icons, Chart.js (`react-chartjs-2`), Zod.
- **Backend (Vercel Serverless):** `api/reflect.ts` (`POST /api/reflect`) & `api/health.ts` (`GET /api/health`) using Node.js TypeScript.
- **AI Integration:** Server-side Google Gemini API (`generateContent` with `x-goog-api-key` header, `systemInstruction`, structured `responseSchema`, `AbortSignal.timeout`, and `jose` Firebase ID token verification). Zero API keys in frontend bundles.
- **Auth & Persistence:** Firebase Authentication + Cloud Firestore with user-scoped `firestore.rules` and composite `firestore.indexes.json`. Includes a clearly labelled **Local Demo Mode** (`localStorage`) when Firebase credentials are not configured.

### Folder Structure

```text
├── api/
│   ├── _lib/
│   │   ├── authVerify.ts        # Firebase ID token verification via Google JWKS (jose)
│   │   ├── geminiReflect.ts     # Server-side Gemini integration & strict schema parsing
│   │   └── rateLimit.ts         # Sliding-window request rate limiting
│   ├── health.ts                # Deployment & configuration health endpoint
│   ├── reflect.ts               # POST /api/reflect with safety guard & Gemini call
│   └── reflect.test.ts          # Serverless handler & JSON parser tests
├── public/
│   └── favicon.svg              # Original Emotional Atlas mark
├── shared/
│   ├── emotions.ts              # 12 emotions, intensity/energy labels, context tags
│   ├── safety.ts                # Deterministic safety risk & intervention logic
│   ├── safety.test.ts           # Safety detection tests
│   ├── types.ts                 # Shared domain types
│   ├── validation.ts            # Shared Zod schemas
│   └── validation.test.ts       # Validation schema tests
├── src/
│   ├── components/
│   │   ├── atlas/               # BrandMark & live EmotionalAtlasVisual
│   │   └── ui/                  # Button, Card, ConfirmDialog, StatusBanner, ErrorBoundary
│   ├── config/firebase.ts       # Safe Firebase initialization
│   ├── context/AuthContext.tsx  # Firebase Auth + clearly labelled Local Demo Mode
│   ├── layouts/                 # PublicLayout, AppShell, ProtectedRoute
│   ├── pages/
│   │   ├── public/              # Home, About, How It Works, Privacy, Safety, Auth
│   │   └── app/                 # Dashboard, Check-in, Reflection, Insights, Activities, Journal, Support, Settings
│   ├── services/                # aiService, storageService, insightsAnalytics, activitiesCatalog, demoData
│   └── tests/                   # Vitest unit & RTL component tests
├── firestore.rules              # Strict ownership & field-validation Firestore security rules
├── firestore.indexes.json       # Composite indexes for user-scoped queries
├── vercel.json                  # SPA rewrites, security headers, API cache-control
└── .env.example                 # Environment variable template (no real secrets)
```

---

## 5. Local Setup Instructions

### Prerequisites

- Node.js 20+ and npm 10+
- A Firebase project (Authentication + Cloud Firestore) for cloud persistence
- A Google Gemini API key from Google AI Studio for AI reflections

### Install & Run

```bash
npm install
cp .env.example .env.local
```

Populate `.env.local` with your Firebase web config (`VITE_FIREBASE_*`), `FIREBASE_PROJECT_ID`, and `GEMINI_API_KEY`.

For local development including Vercel serverless `/api/*` routes, use the Vercel CLI:

```bash
npx vercel dev
```

Or run the Vite frontend only (`npm run dev`), noting that `/api/reflect` requires `vercel dev` or a deployed Vercel environment to serve serverless functions.

### Verification Scripts

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 6. Firebase Configuration

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication -> Sign-in method -> Email/Password**.
3. Create a **Cloud Firestore** database in production mode.
4. Register a Web App in Project Settings and copy the `VITE_FIREBASE_*` values into `.env.local` and Vercel Environment Variables.
5. Set `FIREBASE_PROJECT_ID` (server-side) to the same Firebase project ID.
6. Deploy `firestore.rules` and `firestore.indexes.json` using the Firebase CLI:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

---

## 7. Gemini API Configuration

1. Generate an API key in [Google AI Studio](https://aistudio.google.com/).
2. Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL=gemini-2.5-flash` in `.env.local` (for local `vercel dev`) and in Vercel Project Settings -> Environment Variables (never prefix with `VITE_`).

---

## 8. Vercel & GitHub Deployment Steps

1. Push this repository to GitHub (ensure `.env.local` is never committed — it is excluded by `.gitignore`).
2. Import the GitHub repository into [Vercel](https://vercel.com/).
3. Keep the Vite preset (`buildCommand: npm run build`, `outputDirectory: dist`, configured in `vercel.json`).
4. Add all environment variables from `.env.example` in Vercel **Settings -> Environment Variables**:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `FIREBASE_PROJECT_ID`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (`gemini-2.5-flash`)
   - `ALLOW_DEMO_AI_REFLECTION` (`true` for hackathon judging demo, or `false` for strict auth-only AI)
5. Deploy and verify `GET /api/health` returns `{ "ok": true, "geminiConfigured": true, ... }`.

---

## 9. Two-to-Three Minute Hackathon Demo Flow

1. **Homepage (`/`):** Introduce MINDELY AI’s promise and interactive Emotional Atlas preview.
2. **Enter Demo or Account (`/auth`):** Start cleanly via Firebase Auth or Local Demo Mode.
3. **Emotional Check-in (`/check-in`):** Select multiple emotions (e.g. *Overwhelmed*, *Uncertain*), set intensity/energy, watch the Emotional Atlas respond live, and save.
4. **Reflection Space (`/reflection`):** Write a brief reflection, highlight the **explicit AI consent gate**, invite a Gemini perspective, review the structured response, and choose a practical next step.
5. **Save & Manage (`/journal`):** Save the entry, show search/filter/edit/delete in My Journal.
6. **Real Insights (`/insights`):** Show weekly/monthly charts powered by actual saved entries (or clearly badged Sample Demo Data).
7. **Safety & Privacy (`/safety`, `/support`, `/settings`):** Demonstrate the deterministic safety pathway, JSON data export, and deletion controls.
