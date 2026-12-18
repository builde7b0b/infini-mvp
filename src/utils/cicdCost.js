// Pure helpers for the CI/CD cost simulator page.

export const CICD_FIELDS = {
  pushes: { min: 1, max: 1000, step: 1, default: 50 },
  jobs: { min: 1, max: 50, step: 1, default: 8 },
  minutes: { min: 1, max: 120, step: 1, default: 15 },
  rate: { min: 0.001, max: 0.1, step: 0.001, default: 0.01 },
};

export const CICD_DEFAULTS = Object.fromEntries(
  Object.entries(CICD_FIELDS).map(([key, field]) => [key, field.default])
);

const roundTo = (value, decimals) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

// Clamp any input (number, numeric string, empty, NaN, negative) into the field's range.
// Non-numeric or empty input falls back to the range minimum, never NaN.
export function clampField(key, raw) {
  const field = CICD_FIELDS[key];
  if (!field) throw new Error(`Unknown CI/CD field: ${key}`);
  const n = typeof raw === 'number' ? raw : parseFloat(String(raw ?? '').trim());
  if (!Number.isFinite(n)) return field.min;
  const decimals = field.step < 1 ? 3 : 0;
  const rounded = roundTo(n, decimals);
  return Math.min(field.max, Math.max(field.min, rounded));
}

export function computeCicdCost({ pushes, jobs, minutes, rate } = {}) {
  const p = clampField('pushes', pushes);
  const j = clampField('jobs', jobs);
  const m = clampField('minutes', minutes);
  const r = clampField('rate', rate);
  const dailyMinutes = p * j * m;
  const dailyCost = roundTo(dailyMinutes * r, 2);
  const monthlyCost = roundTo(dailyCost * 30, 2);
  return { dailyMinutes, dailyCost, monthlyCost };
}

const minutesFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const usdFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatMinutes = (value) => minutesFormat.format(value);
export const formatUSD = (value) => usdFormat.format(value);
