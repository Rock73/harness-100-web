export type Domain =
  | 'content'
  | 'engineering'
  | 'data'
  | 'business'
  | 'learning'
  | 'legal'
  | 'lifestyle'
  | 'ops'
  | 'docs'
  | 'advanced';

export const DOMAINS: readonly Domain[] = [
  'content', 'engineering', 'data', 'business', 'learning',
  'legal', 'lifestyle', 'ops', 'docs', 'advanced',
] as const;

export function domainForNumber(n: number): Domain {
  if (n >= 1 && n <= 15) return 'content';
  if (n >= 16 && n <= 30) return 'engineering';
  if (n >= 31 && n <= 42) return 'data';
  if (n >= 43 && n <= 55) return 'business';
  if (n >= 56 && n <= 64) return 'learning';
  if (n >= 65 && n <= 72) return 'legal';
  if (n >= 73 && n <= 80) return 'lifestyle';
  if (n >= 81 && n <= 95) return 'ops';
  if (n >= 96 && n <= 99) return 'docs';
  if (n === 100) return 'advanced';
  throw new Error(`Harness number out of range: ${n}`);
}
