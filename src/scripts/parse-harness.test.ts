import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHarnessDir, parseAllHarnesses } from './parse-harness';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_ROOT = path.join(__dirname, 'fixtures', 'mini-harness');

describe('parseHarnessDir', () => {
  it('parses id, number, title, lang from directory path', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );

    expect(result.id).toBe('46-product-manager');
    expect(result.number).toBe(46);
    expect(result.title).toBe('Product Manager');
    expect(result.lang).toBe('ko');
  });

  it('assigns domain from number', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );
    expect(result.domain).toBe('business');
  });

  it('extracts description from CLAUDE.md frontmatter', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );
    expect(result.description).toContain('스프린트');
  });

  it('parses all agents with name and summary', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );
    expect(result.agents).toHaveLength(2);
    const names = result.agents.map((a) => a.name).sort();
    expect(names).toEqual(['prd-writer', 'sprint-planner']);
    const prd = result.agents.find((a) => a.name === 'prd-writer')!;
    expect(prd.summary).toContain('PRD');
  });

  it('parses skills as folders with a SKILL.md file', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );
    expect(result.skills).toHaveLength(1);
    expect(result.skills[0].name).toBe('rice-prioritizer');
  });

  it('derives tags from agent and skill names', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );
    expect(result.tags).toEqual(
      expect.arrayContaining(['writer', 'planner', 'prioritizer']),
    );
  });

  it('includes raw CLAUDE.md body', async () => {
    const result = await parseHarnessDir(
      path.join(FIXTURE_ROOT, 'ko', '46-product-manager'),
      'ko'
    );
    expect(result.claudeMd).toContain('Product Manager Harness');
  });
});

describe('parseAllHarnesses', () => {
  it('returns both ko and en entries (empty en is OK)', async () => {
    const results = await parseAllHarnesses(FIXTURE_ROOT);
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].lang).toBe('ko');
  });

  it('throws on invalid harness number', async () => {
    await expect(
      parseHarnessDir(path.join(FIXTURE_ROOT, 'ko', 'bad-name'), 'ko'),
    ).rejects.toThrow();
  });
});
