import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { glob } from 'glob';
import matter from 'gray-matter';
import { type Domain, domainForNumber } from './domain-map.js';

export interface AgentEntry {
  name: string;
  title: string;
  summary: string;
  body: string;
}

export interface SkillEntry {
  name: string;
  title: string;
  summary: string;
  files: string[];
}

export interface HarnessEntry {
  id: string;
  lang: 'ko' | 'en';
  number: number;
  title: string;
  domain: Domain;
  tags: string[];
  description: string;
  agents: AgentEntry[];
  skills: SkillEntry[];
  claudeMd: string;
  rawPaths: {
    claudeMd: string;
    agents: string[];
    skills: string[];
  };
}

const DIR_NAME_RE = /^(\d{1,3})-(.+)$/;

function parseDirName(dirName: string): { number: number; slug: string } {
  const m = DIR_NAME_RE.exec(dirName);
  if (!m) throw new Error(`Invalid harness directory name: ${dirName}`);
  const number = parseInt(m[1], 10);
  if (Number.isNaN(number)) throw new Error(`Invalid number in: ${dirName}`);
  return { number, slug: m[2] };
}

function titleCaseFromSlug(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function tokensFromName(name: string): string[] {
  return name.split('-').filter((t) => t.length > 2);
}

async function readMarkdown(filePath: string): Promise<{
  data: Record<string, unknown>;
  content: string;
}> {
  const raw = await fs.readFile(filePath, 'utf8');
  const { data, content } = matter(raw);
  return { data, content };
}

async function parseAgent(filePath: string): Promise<AgentEntry> {
  const { data, content } = await readMarkdown(filePath);
  const name = (data.name as string) ?? path.basename(filePath, '.md');
  const title = (data.title as string) ?? titleCaseFromSlug(name);
  const summary = (data.description as string) ?? content.trim().split('\n')[0] ?? '';
  return { name, title, summary, body: content.trim() };
}

async function parseSkill(skillDir: string): Promise<SkillEntry> {
  const name = path.basename(skillDir);
  const files = await glob('**/*.md', { cwd: skillDir, nodir: true });
  if (files.length === 0) {
    return { name, title: titleCaseFromSlug(name), summary: '', files: [] };
  }
  const primaryFile =
    files.find((f) => f.toLowerCase() === 'skill.md') ??
    files.find((f) => f.toLowerCase() === 'readme.md') ??
    files[0];
  const { data, content } = await readMarkdown(path.join(skillDir, primaryFile));
  const title = (data.title as string) ?? titleCaseFromSlug(name);
  const summary = (data.description as string) ?? content.trim().split('\n')[0] ?? '';
  return { name, title, summary, files };
}

export async function parseHarnessDir(
  harnessDir: string,
  lang: 'ko' | 'en',
): Promise<HarnessEntry> {
  const dirName = path.basename(harnessDir);
  const { number, slug } = parseDirName(dirName);
  const domain = domainForNumber(number);
  const id = `${number}-${slug}`;

  const claudeDir = path.join(harnessDir, '.claude');
  const claudeMdPath = path.join(claudeDir, 'CLAUDE.md');

  let title = titleCaseFromSlug(slug);
  let description = '';
  let claudeMd = '';
  try {
    const parsed = await readMarkdown(claudeMdPath);
    if (parsed.data.title) title = parsed.data.title as string;
    description = (parsed.data.description as string) ?? '';
    claudeMd = parsed.content.trim();
  } catch {
    // CLAUDE.md missing is allowed; keep defaults
  }

  // Agents
  const agentFiles = await glob('agents/*.md', { cwd: claudeDir, nodir: true });
  const agents: AgentEntry[] = [];
  for (const rel of agentFiles.sort()) {
    agents.push(await parseAgent(path.join(claudeDir, rel)));
  }

  // Skills — each skill is a subdirectory of skills/
  const skills: SkillEntry[] = [];
  try {
    const skillDirs = await fs.readdir(path.join(claudeDir, 'skills'), {
      withFileTypes: true,
    });
    for (const ent of skillDirs.sort((a, b) => a.name.localeCompare(b.name))) {
      if (ent.isDirectory()) {
        skills.push(await parseSkill(path.join(claudeDir, 'skills', ent.name)));
      }
    }
  } catch {
    // no skills directory
  }

  // Tag extraction: tokens from agent and skill names, deduped
  const tagSet = new Set<string>();
  for (const a of agents) for (const t of tokensFromName(a.name)) tagSet.add(t);
  for (const s of skills) for (const t of tokensFromName(s.name)) tagSet.add(t);
  const tags = Array.from(tagSet).sort();

  return {
    id,
    lang,
    number,
    title,
    domain,
    tags,
    description,
    agents,
    skills,
    claudeMd,
    rawPaths: {
      claudeMd: path.relative(process.cwd(), claudeMdPath),
      agents: agentFiles.map((f) => path.relative(process.cwd(), path.join(claudeDir, f))),
      skills: skills.map((s) => `${claudeDir}/skills/${s.name}`),
    },
  };
}

export async function parseAllHarnesses(root: string): Promise<HarnessEntry[]> {
  const results: HarnessEntry[] = [];
  for (const lang of ['ko', 'en'] as const) {
    const langDir = path.join(root, lang);
    let entries: string[] = [];
    try {
      entries = await fs.readdir(langDir);
    } catch {
      continue;
    }
    for (const dirName of entries.sort()) {
      if (!DIR_NAME_RE.test(dirName)) continue;
      const full = path.join(langDir, dirName);
      const stat = await fs.stat(full);
      if (!stat.isDirectory()) continue;
      results.push(await parseHarnessDir(full, lang));
    }
  }
  return results;
}

// CLI entrypoint
async function main() {
  const repoRoot = path.resolve(process.cwd(), 'harness-100');
  const outDir = path.resolve(process.cwd(), 'src/content/harness');
  await fs.mkdir(outDir, { recursive: true });

  const entries = await parseAllHarnesses(repoRoot);
  console.log(`Parsed ${entries.length} harness entries`);

  // Clear old JSON (keep .keep)
  const existing = await fs.readdir(outDir);
  for (const f of existing) {
    if (f === '.keep') continue;
    if (f.endsWith('.json')) await fs.unlink(path.join(outDir, f));
  }

  for (const entry of entries) {
    const filename = `${entry.lang}-${entry.id}.json`;
    await fs.writeFile(
      path.join(outDir, filename),
      JSON.stringify(entry, null, 2) + '\n',
      'utf8',
    );
  }
  console.log(`Wrote ${entries.length} files to ${outDir}`);

  // Emit a flat index for the companion CLI and runtime consumers.
  const publicDataDir = path.resolve(process.cwd(), 'public/data');
  await fs.mkdir(publicDataDir, { recursive: true });
  const flatIndex = entries.map((e) => ({
    id: e.id,
    lang: e.lang,
    title: e.title,
    rawPaths: e.rawPaths,
  }));
  await fs.writeFile(
    path.join(publicDataDir, 'harnesses.json'),
    JSON.stringify(flatIndex, null, 2),
    'utf8',
  );
  console.log(`Wrote flat index to ${publicDataDir}/harnesses.json`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
