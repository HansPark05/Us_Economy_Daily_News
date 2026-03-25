import { useState } from 'react';
import { fetchDailyNews } from './api/fetchNews';
import NewsCard from './components/NewsCard';
import LoadingSpinner from './components/LoadingSpinner';

const TODAY = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export default function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const handleLoad = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDailyNews();
      setArticles(data);
      setLoaded(true);
    } catch (err) {
      setError(err.message ?? 'Something went wrong. Check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 text-white shadow-lg">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">US Econ Daily</h1>
              <p className="text-slate-400 text-sm mt-1">
                Macro · Company · Op-Ed — three stories, every day
              </p>
            </div>
            <p className="text-slate-500 text-sm hidden sm:block">{TODAY}</p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">

        {/* Initial state */}
        {!loaded && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-5xl mb-6 select-none">📰</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              What moved markets today?
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Claude will search the web for today's top macro, company, and opinion stories, then summarise them for you.
            </p>
            <button
              onClick={handleLoad}
              className="px-8 py-3 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-700 transition-colors shadow-sm text-base"
            >
              Load Today's News
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && <LoadingSpinner />}

        {/* Error */}
        {error && !loading && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700 mb-6">
            <p className="font-semibold mb-1">Error</p>
            <p>{error}</p>
            <button
              onClick={handleLoad}
              className="mt-3 text-red-800 underline underline-offset-2 font-medium hover:text-red-900"
            >
              Try again
            </button>
          </div>
        )}

        {/* Articles */}
        {loaded && !loading && (
          <>
            <div className="space-y-6">
              {articles.map((article, i) => (
                <NewsCard key={i} article={article} />
              ))}
            </div>

            {/* Refresh */}
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleLoad}
                className="px-5 py-2 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Refresh stories
              </button>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        Powered by Claude + web search · For educational purposes only · Not financial advice
      </footer>
    </div>
  );
}
