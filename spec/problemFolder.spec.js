import { pickProblemFolder } from '../scripts/leetcode/problemFolder.js';

describe('pickProblemFolder', () => {
  it('uses the computed name when that folder exists', () => {
    expect(
      pickProblemFolder(['621-task-scheduler', '0621-task-scheduler'], '0621-task-scheduler')
    ).toBe('0621-task-scheduler');
  });

  it('reuses a folder whose number has different padding', () => {
    expect(pickProblemFolder(['621-task-scheduler'], '0621-task-scheduler')).toBe(
      '621-task-scheduler'
    );
  });

  it('reuses a folder with the same slug but another number', () => {
    expect(pickProblemFolder(['0785-basic-calculator-iii'], '0772-basic-calculator-iii')).toBe(
      '0785-basic-calculator-iii'
    );
  });

  it('prefers a slug match over a folder with the same number', () => {
    expect(
      pickProblemFolder(['0772-other', '0785-basic-calculator-iii'], '0772-basic-calculator-iii')
    ).toBe('0785-basic-calculator-iii');
  });

  it('never reuses a folder that only shares the number', () => {
    // Older LeetHub numbered folders by internal ID: 2483 is Task Scheduler II there,
    // but site problem 2483 is Minimum Penalty for a Shop.
    expect(pickProblemFolder(['2483-task-scheduler-ii'], '2483-minimum-penalty-for-a-shop')).toBe(
      '2483-minimum-penalty-for-a-shop'
    );
  });

  it('keeps the computed name for a new problem', () => {
    expect(pickProblemFolder(['0001-two-sum', 'docs'], '0002-add-two-numbers')).toBe(
      '0002-add-two-numbers'
    );
    expect(pickProblemFolder([], '0001-two-sum')).toBe('0001-two-sum');
  });

  it('keeps the computed name when it has no plain number', () => {
    expect(pickProblemFolder(['0001-two-sum'], 'LCP 01-guess-numbers')).toBe(
      'LCP 01-guess-numbers'
    );
  });
});
