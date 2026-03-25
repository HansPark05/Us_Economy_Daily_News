# US Econ Daily

A personal daily briefing app that uses Claude AI to surface and explain the top 3 US economic news stories every day — one macro, one company/industry, and one op-ed.

Built with React, Vite, Tailwind CSS, and the Google Gemini SDK. **Completely free to use** — Gemini Flash's free tier covers 1,500 requests/day with no credit card required.

---

## Table of Contents

1. [What It Does](#what-it-does)
2. [How It Works — System Blueprint](#how-it-works--system-blueprint)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [File-by-File Breakdown](#file-by-file-breakdown)
6. [Data Flow](#data-flow)
7. [Setup Guide](#setup-guide)
8. [How to Use](#how-to-use)
9. [News Refresh Behaviour](#news-refresh-behaviour)
10. [Cost Estimate](#cost-estimate)
11. [Troubleshooting](#troubleshooting)
12. [Disclaimer](#disclaimer)

---

## What It Does

Every time you click **"Load Today's News"**, Claude searches the web in real time and returns today's 3 most important US economic stories as clean, readable cards.

| Category | What it covers |
|---|---|
| **Macro** | Inflation, Federal Reserve, interest rates, GDP, employment |
| **Company / Industry** | Earnings, IPOs, mergers, layoffs, product launches |
| **Op-Ed** | Opinion pieces from WSJ, NYT, Bloomberg Opinion, FT, The Economist |

Each card includes:
- Headline + 2–3 sentence plain-English summary
- Source name and publication date
- 3 clickable **Key Concept** tags with beginner-friendly explanations
- A **Learn More** button that fetches a deeper breakdown of the story

---

## How It Works — System Blueprint

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER'S BROWSER                           │
│                                                                 │
│   ┌─────────────┐    click     ┌──────────────────────────┐    │
│   │  App.jsx    │ ──────────► │     fetchDailyNews()      │    │
│   │  (UI state) │             │     fetchNews.js          │    │
│   └─────────────┘             └────────────┬─────────────┘    │
│          ▲                                 │                    │
│          │ articles[]                      │ API request        │
│          │                                 ▼                    │
│   ┌──────┴──────┐             ┌──────────────────────────┐    │
│   │  NewsCard   │             │    Google Gemini SDK      │    │
│   │  (x3 cards) │             │  gemini-2.0-flash         │    │
│   └──────┬──────┘             └────────────┬─────────────┘    │
│          │                                 │                    │
│  click   │ "Learn More"                    │ JSON response      │
│          ▼                                 ▼                    │
│   ┌─────────────┐             ┌──────────────────────────┐    │
│   │  fetchDeep  │ ──────────► │    Google Gemini API      │    │
│   │  Dive()     │             │  (generativelanguage.com) │    │
│   └─────────────┘             └──────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### Step-by-step flow

1. User opens the app → sees a welcome screen with "Load Today's News" button
2. User clicks the button → `App.jsx` calls `fetchDailyNews()` in `fetchNews.js`
3. `fetchNews.js` sends a prompt to Claude via the Anthropic SDK, asking it to find and summarise today's top 3 US economic stories
4. Claude searches the web in real time and responds with a structured JSON array of 3 articles
5. `fetchNews.js` parses the JSON and returns an array of article objects
6. `App.jsx` stores the articles in React state and renders 3 `NewsCard` components
7. User interacts with the cards:
   - **Click a concept tag** → `ConceptTag.jsx` toggles an explanation panel (no extra API call — the explanation is already in the article data from step 4)
   - **Click "Learn More"** → `NewsCard.jsx` calls `fetchDeepDive()`, which makes a second Anthropic API call and renders the response as formatted text inside the card

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| UI Framework | React 18 (via Vite) | Component-based, fast dev experience |
| Styling | Tailwind CSS v3 | Utility-first, no custom CSS needed |
| AI / LLM | Google Gemini SDK (`@google/generative-ai`) | Free tier with 1,500 req/day — no cost for personal use |
| Model | `gemini-2.0-flash` | Fast, accurate, free tier available |
| Web Search | Google Search grounding (built into Gemini) | Fetches real-time news without a separate API |
| Build Tool | Vite | Fast hot-reload dev server |
| Runtime | Browser only — no backend | All API calls made directly from the frontend |

---

## Project Structure

```
my-econ-app/
├── index.html              ← HTML shell, mounts the React app
├── package.json            ← dependencies and npm scripts
├── vite.config.js          ← Vite + React plugin config
├── tailwind.config.js      ← Tailwind content paths
├── postcss.config.js       ← Required for Tailwind to process CSS
├── .env                    ← YOUR API KEY (never commit this file)
├── .env.example            ← Template showing what .env needs
└── src/
    ├── main.jsx            ← React entry point, mounts <App />
    ├── index.css           ← Tailwind directives (@tailwind base etc.)
    ├── App.jsx             ← Root component, manages app state
    ├── api/
    │   └── fetchNews.js    ← All Anthropic API logic lives here
    └── components/
        ├── NewsCard.jsx    ← Individual article card with deep dive
        ├── ConceptTag.jsx  ← Clickable tag that toggles explanation
        └── LoadingSpinner.jsx ← Spinner shown during API calls
```

---

## File-by-File Breakdown

### `src/api/fetchNews.js`
The brain of the app. Contains two exported functions:

**`fetchDailyNews()`**
- Initialises the Anthropic client with your API key
- Sends a detailed prompt to Claude telling it to search for today's top 3 US economic stories (1 macro, 1 company, 1 op-ed)
- Expects Claude to return a JSON array with this shape per article:
  ```json
  {
    "category": "MACRO",
    "headline": "...",
    "summary": "...",
    "source": "Wall Street Journal",
    "date": "March 25, 2026",
    "url": "...",
    "concepts": [
      { "tag": "Inflation", "explanation": "..." },
      { "tag": "Fed Funds Rate", "explanation": "..." },
      { "tag": "CPI", "explanation": "..." }
    ]
  }
  ```
- Parses and returns the JSON array to `App.jsx`

**`fetchDeepDive(article)`**
- Takes a single article object as input
- Sends a second prompt to Claude asking for a detailed educational breakdown
- Returns formatted text with three sections: Why This Matters, Historical Context, What to Watch Next

### `src/App.jsx`
Manages all app state using React hooks:
- `articles` — the array of 3 article objects from Claude
- `loading` — boolean, shows the spinner while waiting for API
- `error` — stores any error message to display
- `loaded` — boolean, tracks whether articles have been fetched

Renders: header → welcome screen OR loading spinner OR error message OR 3 `NewsCard` components.

### `src/components/NewsCard.jsx`
Renders a single article card. Manages its own local state:
- Which concept tag is currently open (`activeTag`)
- Whether the deep dive panel is visible (`deepDive`)
- Whether the deep dive is loading (`deepLoading`)

Also contains a lightweight `SimpleMarkdown` renderer that converts Claude's markdown-formatted deep dive text (headings, bold, bullet points) into styled HTML — without needing an external library.

### `src/components/ConceptTag.jsx`
A simple button component. Receives `concept`, `isActive`, and `onClick` as props. Renders differently when active (dark background) vs inactive (light grey). The arrow icon rotates 180° when active.

### `src/components/LoadingSpinner.jsx`
A centred spinner with two lines of helper text reminding the user that the search takes ~20 seconds.

---

## Data Flow

```
Button click
    │
    ▼
fetchDailyNews()
    │
    ├── Builds prompt string with today's date
    ├── Calls anthropic.messages.create()
    │       model: claude-sonnet-4-6
    │       max_tokens: 4096
    │       messages: [{ role: 'user', content: prompt }]
    │
    ├── Receives response.content[] (array of content blocks)
    ├── Filters for blocks where type === 'text'
    ├── Joins text into one string
    ├── Extracts JSON array using regex (handles code fences)
    └── Returns Article[]
            │
            ▼
        App.jsx sets articles state
            │
            ▼
        3x NewsCard rendered
            │
            ├── ConceptTag click → toggles explanation (no API call)
            │
            └── "Learn More" click
                    │
                    ▼
                fetchDeepDive(article)
                    │
                    ├── Calls anthropic.messages.create()
                    │       model: claude-sonnet-4-6
                    │       max_tokens: 2048
                    │
                    └── Returns markdown string → rendered in card
```

---

## Setup Guide

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- A free [Google AI Studio](https://aistudio.google.com/) account — no credit card needed

### 1. Install dependencies

```bash
cd my-econ-app
npm install
```

### 2. Add your API key

Copy the example env file:

```bash
cp .env.example .env
```

Open `.env` and paste your key:

```
VITE_GEMINI_API_KEY=AIza...
```

Get your free key from [aistudio.google.com](https://aistudio.google.com) → **Get API Key** → **Create API key**. No credit card required.

> **Important:** Never share or commit your `.env` file. The `.gitignore` should exclude it.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for production (optional)

```bash
npm run build
```

Outputs to the `dist/` folder. Can be hosted on Netlify, Vercel, or GitHub Pages.

> **Warning:** Do not deploy publicly with your API key hardcoded — anyone can see it and use your credits. For a public deployment, move the API calls to a backend server.

---

## How to Use

| Step | Action | What happens |
|---|---|---|
| 1 | Open the app | Welcome screen with "Load Today's News" button |
| 2 | Click the button | Spinner appears while Claude searches the web (~15–30s) |
| 3 | Read the cards | 3 article cards appear: Macro, Company, Op-Ed |
| 4 | Click a concept tag | Yellow explanation panel toggles below the card |
| 5 | Click another tag | Previous explanation closes, new one opens |
| 6 | Click "Learn More" | Deep dive panel loads inside the card (~10–20s) |
| 7 | Click "Hide Deep Dive" | Collapses the deep dive panel |
| 8 | Click "Refresh stories" | Fetches a fresh set of articles from Claude |

---

## News Refresh Behaviour

- **Articles are not cached.** Every button click triggers a live API call.
- **Articles are not saved.** Closing or refreshing the browser clears the cards.
- **Articles update when you click.** If you open the app in the morning and again at night, you may get different stories — Claude picks whatever is most current at that moment.
- There is no automatic refresh or scheduled fetch. You control when news loads.

---

## Cost Estimate

**This app is free.** Gemini Flash's free tier includes:

| Limit | Amount |
|---|---|
| Requests per day | 1,500 |
| Requests per minute | 15 |
| Credit card required | No |

For personal daily use (a few sessions/day), you will never hit these limits. If you somehow do, Google charges ~$0.0001 per request — essentially nothing.

---

## Troubleshooting

**"API key not valid" error**
- Check that `.env` contains `VITE_GEMINI_API_KEY=AIza...` with a real key
- Get a free key at [aistudio.google.com](https://aistudio.google.com) → Get API Key
- Restart the dev server after editing `.env` (`Ctrl+C` → `npm run dev`)

**"Failed to parse article data" error**
- Claude occasionally returns improperly formatted JSON
- Click "Refresh stories" to try again — it usually works on the second attempt

**Spinner runs forever / no response**
- Check your internet connection
- Open DevTools (F12) → Network tab and look for a failed request to `api.anthropic.com`

**App loads but cards look empty or broken**
- Open DevTools (F12) → Console tab for the detailed error message

---

## Disclaimer

This app is for personal education and informational purposes only. It is not financial advice. News summaries are AI-generated and may contain errors or omissions. Always verify stories from the original source before making any financial decisions.
