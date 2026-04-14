import fs from 'node:fs/promises';
import path from 'node:path';

export interface HarnessIndexEntry {
  id: string;
  lang: 'ko' | 'en';
  title: string;
  rawPaths: {
    claudeMd: string;
    agents: string[];
    skills: string[];
  };
}

export interface InstallOptions {
  destDir: string;
  dryRun?: boolean;
}

export interface InstallResult {
  dryRun: boolean;
  wouldCopy: string[];
  copied: string[];
}

export async function resolveHarness(
  indexPath: string,
  id: string,
  lang: 'ko' | 'en',
): Promise<HarnessIndexEntry> {
  const raw = await fs.readFile(indexPath, 'utf8');
  const data = JSON.parse(raw) as HarnessIndexEntry[];
  const entry = data.find((e) => e.id === id && e.lang === lang);
  if (!entry) {
    throw new Error(
      `Harness not found: ${id} (${lang}). Run 'harness-100 list' to see available.`,
    );
  }
  return entry;
}

export async function installHarness(
  entry: HarnessIndexEntry,
  options: InstallOptions,
): Promise<InstallResult> {
  const { destDir, dryRun = false } = options;

  const files: string[] = [entry.rawPaths.claudeMd, ...entry.rawPaths.agents];
  for (const skillDir of entry.rawPaths.skills) {
    files.push(`${skillDir}/**`);
  }

  if (dryRun) {
    return { dryRun: true, wouldCopy: files, copied: [] };
  }

  const claudeRoot = path.join(destDir, '.claude');
  await fs.mkdir(claudeRoot, { recursive: true });

  const copied: string[] = [];
  return { dryRun: false, wouldCopy: [], copied };
}
