#!/usr/bin/env node
import { Command } from 'commander';
import fs from 'node:fs/promises';
import path from 'node:path';
import { resolveHarness, type HarnessIndexEntry } from './install.js';

const INDEX_URL = 'https://harness-100.pages.dev/data/harnesses.json';
const UPSTREAM_RAW = 'https://raw.githubusercontent.com/revfactory/harness-100/main';

async function loadIndex(): Promise<HarnessIndexEntry[]> {
  const res = await fetch(INDEX_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch index: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as HarnessIndexEntry[];
}

async function cachedIndexPath(): Promise<string> {
  const cacheDir = path.join(
    process.env.HOME ?? process.env.USERPROFILE ?? '.',
    '.cache',
    'harness-100',
  );
  await fs.mkdir(cacheDir, { recursive: true });
  const filePath = path.join(cacheDir, 'harnesses.json');
  try {
    const stat = await fs.stat(filePath);
    const ageMs = Date.now() - stat.mtimeMs;
    if (ageMs < 24 * 60 * 60 * 1000) return filePath;
  } catch {
    // no cache yet
  }
  const data = await loadIndex();
  await fs.writeFile(filePath, JSON.stringify(data), 'utf8');
  return filePath;
}

async function downloadFile(relPath: string, destFile: string): Promise<void> {
  const url = `${UPSTREAM_RAW}/${relPath}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  const body = await res.text();
  await fs.mkdir(path.dirname(destFile), { recursive: true });
  await fs.writeFile(destFile, body, 'utf8');
}

async function runAdd(id: string, opts: { lang: 'ko' | 'en'; dir: string }) {
  console.log(`→ Fetching index...`);
  const indexPath = await cachedIndexPath();
  const entry = await resolveHarness(indexPath, id, opts.lang);
  console.log(`→ Installing ${entry.id} (${entry.lang}) — ${entry.title}`);

  const destRoot = path.resolve(opts.dir, '.claude');
  await fs.mkdir(destRoot, { recursive: true });

  if (entry.rawPaths.claudeMd) {
    await downloadFile(entry.rawPaths.claudeMd, path.join(destRoot, 'CLAUDE.md'));
    console.log(`  ✓ CLAUDE.md`);
  }

  for (const relPath of entry.rawPaths.agents) {
    const fileName = path.basename(relPath);
    await downloadFile(relPath, path.join(destRoot, 'agents', fileName));
    console.log(`  ✓ agents/${fileName}`);
  }

  if (entry.rawPaths.skills.length > 0) {
    console.log(
      `  ! ${entry.rawPaths.skills.length} skill(s) — multi-file skill copy not yet supported`,
    );
    console.log(
      `    manually copy from https://github.com/revfactory/harness-100/tree/main/${entry.lang}/${entry.id}/.claude/skills/`,
    );
  }

  console.log(`\n✓ Installed ${entry.id} to ${destRoot}`);
}

const program = new Command();
program
  .name('harness-100')
  .description('Install Claude Code harness bundles from revfactory/harness-100')
  .version('0.1.0');

program
  .command('add <id>')
  .description('Install a harness by id (e.g. 46-product-manager)')
  .option('-l, --lang <lang>', 'Language (ko|en)', 'ko')
  .option('-d, --dir <dir>', 'Target project directory', '.')
  .action(async (id: string, opts: { lang: 'ko' | 'en'; dir: string }) => {
    try {
      await runAdd(id, opts);
    } catch (err) {
      console.error(`✗ ${(err as Error).message}`);
      process.exit(1);
    }
  });

program.parse();
