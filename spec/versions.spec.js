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

  it('names the folder and the README title with the number shown on the site', () => {
    globalThis.window = {
      location: { href: 'https://leetcode.com/problems/task-scheduler-ii/submissions/1/' },
    };
    const submissionData = {
      question: {
        questionId: '2483',
        questionFrontendId: '2365',
        title: 'Task Scheduler II',
        titleSlug: 'task-scheduler-ii',
        content: '',
        difficulty: 'Medium',
      },
    };
    const leetCode = Object.assign(Object.create(LeetCodeV2.prototype), { submissionData });
    expect(leetCode.getProblemNameSlug()).toBe('2365-task-scheduler-ii');
    expect(leetCode.parseQuestion()).toContain('>2365. Task Scheduler II<');
    delete globalThis.window;
  });
});
