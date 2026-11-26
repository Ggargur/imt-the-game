import Decimal from 'break_eternity.js';

export { Decimal };
export type DecimalSource = Decimal | number | string;

export const D = (x: DecimalSource): Decimal => new Decimal(x);
export const ZERO = (): Decimal => new Decimal(0);
