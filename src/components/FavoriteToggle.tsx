import { useEffect, useState } from 'react';

const KEY = 'harness-100:favorites';

function readFavorites(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function writeFavorites(set: Set<string>): void {
  window.localStorage.setItem(KEY, JSON.stringify(Array.from(set)));
}

interface Props {
  id: string;
  size?: 'sm' | 'md';
}

export default function FavoriteToggle({ id, size = 'md' }: Props) {
  const [mounted, setMounted] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    setMounted(true);
    setOn(readFavorites().has(id));
  }, [id]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const favorites = readFavorites();
    if (favorites.has(id)) {
      favorites.delete(id);
      setOn(false);
    } else {
      favorites.add(id);
      setOn(true);
    }
    writeFavorites(favorites);
  };

  if (!mounted) {
    return (
      <span
        className={
          size === 'sm'
            ? 'inline-block w-5 h-5 text-text-muted'
            : 'inline-block w-7 h-7 text-text-muted'
        }
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={
        size === 'sm'
          ? 'text-lg leading-none hover:scale-110 transition-transform'
          : 'text-2xl leading-none hover:scale-110 transition-transform'
      }
      title={on ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={on}
    >
      {on ? '★' : '☆'}
    </button>
  );
}
