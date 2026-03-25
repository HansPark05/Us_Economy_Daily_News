import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

// claude-haiku: cheapest Claude model — ~$0.001 per full session, $5 lasts years
const MODEL = 'claude-haiku-4-5-20251001';

function getToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function extractJSON(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('No JSON array found in response');
  return JSON.parse(raw.slice(start, end + 1));
}

function extractText(content) {
  return content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');
}

export async function fetchDailyNews() {
  const today = getToday();

  const prompt = `Today is ${today}.

Return EXACTLY 3 US economic news articles as a JSON array. Output ONLY the raw JSON array — no prose, no markdown fences.

Schema for each article:
{
  "category": "MACRO" | "COMPANY" | "OP-ED",
  "headline": "Full article headline",
  "summary": "2–3 sentence plain-English summary of the story and why it matters",
  "source": "Publication name (e.g. Wall Street Journal)",
  "date": "Month D, YYYY",
  "url": "",
  "concepts": [
    { "tag": "Short concept name", "explanation": "2–3 sentence beginner-friendly definition tied to this story" },
    { "tag": "Short concept name", "explanation": "..." },
    { "tag": "Short concept name", "explanation": "..." }
  ]
}

Rules:
1. Article 1 — category MACRO: inflation, Federal Reserve, interest rates, GDP, or employment.
2. Article 2 — category COMPANY: earnings, IPO, merger, layoffs, or product launch.
3. Article 3 — category OP-ED: opinion/editorial from WSJ, NYT, Bloomberg Opinion, FT, or The Economist.

Use the most recent and significant US economic stories you know about.
Explain each concept tag simply for someone with no finance background.`;

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = extractText(response.content);
  if (!text) throw new Error('No content returned. Check your API key.');

  try {
    return extractJSON(text);
  } catch {
    console.error('Raw response for debugging:', text);
    throw new Error('Failed to parse article data. Raw response logged to console.');
  }
}

export async function fetchDeepDive(article) {
  const prompt = `You are a financial educator writing for a smart but non-specialist audience.

Provide a deep-dive explanation of this economic news story:

Headline: "${article.headline}"
Category: ${article.category}
Summary: ${article.summary}
Source: ${article.source}

Structure your response with these sections:

## Why This Matters
Explain the significance for the US economy and everyday Americans (2–3 paragraphs).

## Historical Context
Has something like this happened before? What can history tell us? (1–2 paragraphs)

## What to Watch Next
- Use bullet points
- Be specific (e.g. "Next Fed meeting on [date]", "Q1 earnings season")

Keep language clear and accessible.`;

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = extractText(response.content);
  if (!text) throw new Error('No content returned from Claude.');
  return text;
}
