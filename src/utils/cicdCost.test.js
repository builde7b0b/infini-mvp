import {
  CICD_DEFAULTS,
  CICD_FIELDS,
  clampField,
  computeCicdCost,
  formatMinutes,
  formatUSD,
} from './cicdCost';

describe('computeCicdCost', () => {
  test('defaults give 6,000 minutes, $60.00/day, $1,800.00 per 30 days', () => {
    expect(CICD_DEFAULTS).toEqual({ pushes: 50, jobs: 8, minutes: 15, rate: 0.01 });
    const result = computeCicdCost(CICD_DEFAULTS);
    expect(result).toEqual({ dailyMinutes: 6000, dailyCost: 60, monthlyCost: 1800 });
    expect(formatMinutes(result.dailyMinutes)).toBe('6,000');
    expect(formatUSD(result.dailyCost)).toBe('$60.00');
    expect(formatUSD(result.monthlyCost)).toBe('$1,800.00');
  });

  test('maximum inputs stay finite and correct', () => {
    const result = computeCicdCost({ pushes: 1000, jobs: 50, minutes: 120, rate: 0.1 });
    expect(result).toEqual({ dailyMinutes: 6000000, dailyCost: 600000, monthlyCost: 18000000 });
  });

  test('negative, empty and invalid input clamps to the range and never yields NaN', () => {
    const result = computeCicdCost({ pushes: -5, jobs: '', minutes: 'abc', rate: NaN });
    expect(result).toEqual({ dailyMinutes: 1, dailyCost: 0, monthlyCost: 0 });
    Object.values(result).forEach((v) => expect(Number.isNaN(v)).toBe(false));
    expect(computeCicdCost()).toEqual({ dailyMinutes: 1, dailyCost: 0, monthlyCost: 0 });
  });

  test('out-of-range input clamps to the max', () => {
    const result = computeCicdCost({ pushes: 5000, jobs: 999, minutes: 1e6, rate: 5 });
    expect(result.dailyMinutes).toBe(1000 * 50 * 120);
    expect(result.dailyCost).toBe(600000);
  });
});

describe('clampField', () => {
  test.each([
    ['pushes', -1, 1],
    ['pushes', 0, 1],
    ['pushes', '', 1],
    ['pushes', undefined, 1],
    ['pushes', null, 1],
    ['pushes', 'not a number', 1],
    ['pushes', '250', 250],
    ['pushes', 1001, 1000],
    ['pushes', 12.6, 13],
    ['jobs', -10, 1],
    ['jobs', 51, 50],
    ['minutes', 0, 1],
    ['minutes', 121, 120],
    ['minutes', Infinity, 1],
    ['rate', -0.5, 0.001],
    ['rate', 0, 0.001],
    ['rate', '', 0.001],
    ['rate', 0.25, 0.1],
    ['rate', '0.0125', 0.013],
  ])('%s: %p -> %p', (key, raw, expected) => {
    expect(clampField(key, raw)).toBe(expected);
  });

  test('every field range is consistent with its default', () => {
    Object.values(CICD_FIELDS).forEach((f) => {
      expect(f.default).toBeGreaterThanOrEqual(f.min);
      expect(f.default).toBeLessThanOrEqual(f.max);
    });
  });

  test('unknown field throws', () => {
    expect(() => clampField('nope', 1)).toThrow();
  });
});
