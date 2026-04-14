import fs from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

export interface CollectionEntry {
  slug: string;
  title: string;
  title_en: string;
  description: string;
  description_en: string;
  harnesses: string[];
}

export async function loadCollections(dir: string): Promise<CollectionEntry[]> {
  let files: string[] = [];
  try {
    files = await fs.readdir(dir);
  } catch {
    return [];
  }

  const results: CollectionEntry[] = [];
  for (const file of files.sort()) {
    if (!file.endsWith('.yaml') && !file.endsWith('.yml')) continue;
    const raw = await fs.readFile(path.join(dir, file), 'utf8');
    const data = parseYaml(raw) as Partial<CollectionEntry>;
    if (!data.slug || !data.title || !Array.isArray(data.harnesses)) {
      throw new Error(`Invalid collection ${file}: missing slug/title/harnesses`);
    }
    results.push({
      slug: data.slug,
      title: data.title,
      title_en: data.title_en ?? data.title,
      description: data.description ?? '',
      description_en: data.description_en ?? data.description ?? '',
      harnesses: data.harnesses,
    });
  }
  return results;
}
