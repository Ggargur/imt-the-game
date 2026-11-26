import { D, type DecimalSource } from '../engine/decimal';

export interface NumberStyle {
  locale: string;
  /** Suffix per power of 1000, starting with '' for units. */
  suffixes: string[];
}

const formatters = new Map<string, Intl.NumberFormat>();
function fixed(locale: string, digits: number): Intl.NumberFormat {
  const key = `${locale}|${digits}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    formatters.set(key, f);
  }
  return f;
}

/** Truncates (never rounds up) so a total never looks larger than it is. */
function truncate(x: number, digits: number): number {
  const p = 10 ** digits;
  return Math.floor(x * p + 1e-9) / p;
}

export function formatNumber(value: DecimalSource, style: NumberStyle): string {
  const d = D(value);
  if (d.lt(1000)) return fixed(style.locale, 0).format(Math.floor(d.toNumber()));
  const exponent = Math.floor(d.log10().toNumber());
  const group = Math.floor(exponent / 3);
  if (group < style.suffixes.length) {
    const scaled = d.div(D(10).pow(group * 3)).toNumber();
    const digits = 2 - (exponent - group * 3);
    return fixed(style.locale, digits).format(truncate(scaled, digits)) + style.suffixes[group];
  }
  const mantissa = d.div(D(10).pow(exponent)).toNumber();
  return `${fixed(style.locale, 2).format(truncate(mantissa, 2))}e${exponent}`;
}

export function formatPercent(fraction: number, locale: string, digits = 1): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(fraction);
}
