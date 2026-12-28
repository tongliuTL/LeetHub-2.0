import { pickProblemFolder } from '../scripts/leetcode/problemFolder.js';

describe('pickProblemFolder', () => {
  it('uses the computed name when that folder exists', () => {
    expect(pickProblemFolder(['621-task-scheduler', '0621-task-scheduler'], '0621-task-scheduler')).toBe('0621-task-scheduler');
  });

  it('reuses a folder whose number has different padding', () => {
    expect(pickProblemFolder(['621-task-scheduler'], '0621-task-scheduler')).toBe('621-task-scheduler');
  });

  it('reuses a folder with the same slug but another number', () => {
    expect(pickProblemFolder(['0785-basic-calculator-iii'], '0772-basic-calculator-iii')).toBe('0785-basic-calculator-iii');
  });

  it('reuses a folder with the same number when LeetCode renames a problem', () => {
    expect(pickProblemFolder(['0053-maximum-subarray'], '0053-largest-subarray')).toBe('0053-maximum-subarray');
  });

  it('prefers a slug match over a number match', () => {
    expect(pickProblemFolder(['0772-other', '0785-basic-calculator-iii'], '0772-basic-calculator-iii')).toBe('0785-basic-calculator-iii');
  });

  it('keeps the computed name for a new problem', () => {
    expect(pickProblemFolder(['0001-two-sum', 'docs'], '0002-add-two-numbers')).toBe('0002-add-two-numbers');
    expect(pickProblemFolder([], '0001-two-sum')).toBe('0001-two-sum');
  });

  it('keeps the computed name when it has no plain number', () => {
    expect(pickProblemFolder(['0001-two-sum'], 'LCP 01-guess-numbers')).toBe('LCP 01-guess-numbers');
  });
});
