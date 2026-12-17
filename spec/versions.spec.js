import { readFileSync } from 'fs';
import { LeetCodeV2 } from '../scripts/leetcode/versions.js';

describe('LeetCodeV2', () => {
  it('defines every method leetcode.js calls on it', () => {
    const source = readFileSync(new URL('../scripts/leetcode/leetcode.js', import.meta.url), 'utf8');
    const called = new Set([...source.matchAll(/\bleetCode\.(\w+)\(/g)].map(m => m[1]));
    const missing = [...called].filter(name => typeof LeetCodeV2.prototype[name] !== 'function');
    expect(called.size).toBeGreaterThan(5);
    expect(missing).toEqual([]);
  });
});
