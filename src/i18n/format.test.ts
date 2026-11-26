import { describe, expect, it } from 'vitest';
import { D } from '../engine/decimal';
import { formatNumber } from './format';

describe('formatNumber', () => {
  const en = { locale: 'en', suffixes: ['', 'K', 'M', 'B', 'T'] };
  it('shows small numbers whole', () => {
    expect(formatNumber(D(0), en)).toBe('0');
    expect(formatNumber(D(999.7), en)).toBe('999');
  });
  it('uses K/M/B notation with three significant digits', () => {
    expect(formatNumber(D(1234), en)).toBe('1.23K');
    expect(formatNumber(D(45_600_000), en)).toBe('45.6M');
    expect(formatNumber(D(7.89e9), en)).toBe('7.89B');
  });
  it('falls back to scientific notation past the last suffix', () => {
    expect(formatNumber(D('1.5e20'), en)).toBe('1.50e20');
  });
  it('follows the locale decimal separator', () => {
    expect(formatNumber(D(1234), { locale: 'pt-BR', suffixes: ['', ' mil', ' mi'] })).toBe('1,23 mil');
  });
});
