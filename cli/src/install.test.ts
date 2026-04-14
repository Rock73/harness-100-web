import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveHarness, installHarness } from './install';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_INDEX = path.join(__dirname, 'fixtures', 'harnesses.json');

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'harness-100-cli-'));
});

afterEach(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe('resolveHarness', () => {
  it('returns the entry matching the given id and lang', async () => {
    const entry = await resolveHarness(FIXTURE_INDEX, '46-product-manager', 'ko');
    expect(entry.id).toBe('46-product-manager');
    expect(entry.title).toBe('Product Manager');
  });

  it('throws if id not found', async () => {
    await expect(
      resolveHarness(FIXTURE_INDEX, '999-not-real', 'ko'),
    ).rejects.toThrow(/not found/i);
  });
});

describe('installHarness', () => {
  it('is a no-op in dry-run mode and returns the list of files it would copy', async () => {
    const entry = await resolveHarness(FIXTURE_INDEX, '46-product-manager', 'ko');
    const result = await installHarness(entry, {
      destDir: tmpDir,
      dryRun: true,
    });
    expect(result.dryRun).toBe(true);
    expect(result.wouldCopy.length).toBeGreaterThan(0);
    const contents = await fs.readdir(tmpDir);
    expect(contents).toEqual([]);
  });
});
