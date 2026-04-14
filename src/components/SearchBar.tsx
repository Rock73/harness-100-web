import { useEffect, useRef, useState } from 'react';

interface PagefindResult {
  id: string;
  data: () => Promise<{
    url: string;
    meta: { title: string };
    excerpt: string;
  }>;
}

interface PagefindApi {
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<
    { url: string; title: string; excerpt: string }[]
  >([]);
  const [open, setOpen] = useState(false);
  const pagefindRef = useRef<PagefindApi | null>(null);
  const debounceRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // @ts-expect-error runtime-only import, served by Pagefind at /pagefind/pagefind.js
        const mod = (await import(/* @vite-ignore */ '/pagefind/pagefind.js')) as PagefindApi;
        if (!cancelled) pagefindRef.current = mod;
      } catch {
        // dev mode: pagefind index not built yet
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    window.clearTimeout(debounceRef.current);
    if (!query) {
      setResults([]);
      return;
    }
    debounceRef.current = window.setTimeout(async () => {
      const pf = pagefindRef.current;
      if (!pf) return;
      const search = await pf.search(query);
      const hits = await Promise.all(
        search.results.slice(0, 8).map(async (r) => {
          const d = await r.data();
          return { url: d.url, title: d.meta.title, excerpt: d.excerpt };
        }),
      );
      setResults(hits);
    }, 250);
  }, [query]);

  return (
    <div className="relative">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        placeholder="🔍 search..."
        className="bg-bg-elevated border border-border rounded px-3 py-1.5 text-sm font-mono w-48 md:w-64 focus:outline-none focus:border-accent"
      />
      {open && results.length > 0 && (
        <div className="absolute right-0 top-full mt-1 w-80 md:w-96 bg-bg-elevated border border-border rounded shadow-lg z-10 max-h-96 overflow-y-auto">
          {results.map((r) => (
            <a
              key={r.url}
              href={r.url}
              className="block px-3 py-2 border-b border-border last:border-b-0 hover:bg-accent/10"
            >
              <div
                className="text-sm font-semibold text-text"
                dangerouslySetInnerHTML={{ __html: r.title }}
              />
              <div
                className="text-xs text-text-muted mt-0.5 line-clamp-2"
                dangerouslySetInnerHTML={{ __html: r.excerpt }}
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
