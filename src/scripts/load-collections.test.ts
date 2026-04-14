import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCollections } from './load-collections';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_DIR = path.join(__dirname, 'fixtures', 'collections');

describe('loadCollections', () => {
  it('loads collections from a directory of yaml files', async () => {
    const collections = await loadCollections(FIXTURE_DIR);
    expect(collections.length).toBeGreaterThanOrEqual(1);
    const sample = collections.find((c) => c.slug === 'sample');
    expect(sample).toBeDefined();
    expect(sample!.title).toBe('샘플 컬렉션');
    expect(sample!.title_en).toBe('Sample Collection');
    expect(sample!.harnesses).toEqual([
      '46-product-manager',
      '84-meeting-strategist',
    ]);
  });

  it('returns empty array for missing directory', async () => {
    const empty = await loadCollections(path.join(__dirname, 'fixtures', 'nonexistent'));
    expect(empty).toEqual([]);
  });
});
