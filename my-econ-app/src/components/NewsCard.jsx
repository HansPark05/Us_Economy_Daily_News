import { useState } from 'react';
import ConceptTag from './ConceptTag';
import { fetchDeepDive } from '../api/fetchNews';

const CATEGORY_CONFIG = {
  MACRO: {
    label: 'Macro',
    headerBg: 'bg-blue-50',
    headerBorder: 'border-blue-100',
    badge: 'bg-blue-100 text-blue-800',
    accent: 'bg-blue-600',
  },
  COMPANY: {
    label: 'Company / Industry',
    headerBg: 'bg-emerald-50',
    headerBorder: 'border-emerald-100',
    badge: 'bg-emerald-100 text-emerald-800',
    accent: 'bg-emerald-600',
  },
  'OP-ED': {
    label: 'Op-Ed',
    headerBg: 'bg-violet-50',
    headerBorder: 'border-violet-100',
    badge: 'bg-violet-100 text-violet-800',
    accent: 'bg-violet-600',
  },
};

// Minimal markdown renderer: handles ##, **bold**, and bullet lists
function SimpleMarkdown({ text }) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('## ')) {
      elements.push(
        <h3 key={i} className="font-bold text-slate-900 text-base mt-5 mb-2">
          {line.slice(3)}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h2 key={i} className="font-bold text-slate-900 text-lg mt-5 mb-2">
          {line.slice(2)}
        </h2>
      );
    } else if (line.match(/^[-*•] /)) {
      elements.push(
        <li key={i} className="ml-4 list-disc text-slate-700 text-sm leading-relaxed">
          <InlineText text={line.slice(2)} />
        </li>
      );
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="h-2" />);
    } else {
      elements.push(
        <p key={i} className="text-slate-700 text-sm leading-relaxed">
          <InlineText text={line} />
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-0.5">{elements}</div>;
}

function InlineText({ text }) {
  // Replace **bold** with <strong>
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function NewsCard({ article }) {
  const [activeTag, setActiveTag] = useState(null);
  const [deepDive, setDeepDive] = useState(null);
  const [deepLoading, setDeepLoading] = useState(false);
  const [deepError, setDeepError] = useState(null);

  const config = CATEGORY_CONFIG[article.category] ?? CATEGORY_CONFIG.MACRO;

  const toggleTag = (index) => {
    setActiveTag(activeTag === index ? null : index);
  };

  const handleLearnMore = async () => {
    if (deepDive) {
      setDeepDive(null);
      setDeepError(null);
      return;
    }
    setDeepLoading(true);
    setDeepError(null);
    try {
      const text = await fetchDeepDive(article);
      setDeepDive(text);
    } catch (err) {
      setDeepError(err.message ?? 'Failed to load. Please try again.');
    } finally {
      setDeepLoading(false);
    }
  };

  return (
    <article className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Category header bar */}
      <div className={`px-6 py-3 flex items-center gap-3 ${config.headerBg} border-b ${config.headerBorder}`}>
        <span className={`text-xs font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${config.badge}`}>
          {config.label}
        </span>
        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline underline-offset-2 transition-colors"
          >
            Original article ↗
          </a>
        )}
      </div>

      {/* Main content */}
      <div className="px-6 py-5">
        <h2 className="text-xl font-bold text-slate-900 leading-snug mb-2">
          {article.headline}
        </h2>
        <p className="text-xs text-slate-400 font-medium mb-4 tracking-wide uppercase">
          {article.source}
          {article.date ? ` · ${article.date}` : ''}
        </p>
        <p className="text-slate-600 leading-relaxed text-sm mb-5">
          {article.summary}
        </p>

        {/* Concept tags */}
        {article.concepts?.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-2">
              Key Concepts
            </p>
            <div className="flex flex-wrap gap-2">
              {article.concepts.map((concept, i) => (
                <ConceptTag
                  key={i}
                  concept={concept}
                  isActive={activeTag === i}
                  onClick={() => toggleTag(i)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Concept explanation panel */}
        {activeTag !== null && article.concepts[activeTag] && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 text-sm">
            <p className="font-semibold text-amber-900 mb-1">
              {article.concepts[activeTag].tag}
            </p>
            <p className="text-amber-800 leading-relaxed">
              {article.concepts[activeTag].explanation}
            </p>
          </div>
        )}

        {/* Learn more button */}
        <button
          onClick={handleLearnMore}
          disabled={deepLoading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {deepLoading ? (
            <>
              <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Searching…
            </>
          ) : deepDive ? (
            'Hide Deep Dive ↑'
          ) : (
            'Learn More →'
          )}
        </button>

        {deepError && (
          <p className="mt-3 text-sm text-red-600">{deepError}</p>
        )}
      </div>

      {/* Deep dive panel */}
      {deepDive && (
        <div className="px-6 py-5 bg-slate-50 border-t border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4 text-base">Deep Dive</h3>
          <SimpleMarkdown text={deepDive} />
        </div>
      )}
    </article>
  );
}
