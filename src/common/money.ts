// Amounts are kept to 2 decimal places. Rounding through Number.EPSILON avoids
// cases like 1.005 rounding down because of how floats store it.
export const round2 = (value: number): number =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export const sumMoney = (values: number[]): number =>
  round2(values.reduce((sum, v) => sum + Number(v), 0));

// A line total must equal rate x unit, allowing one paisa/cent of rounding.
export const lineTotalMatches = (rate: number, unit: number, total: number): boolean =>
  Math.abs(round2(Number(rate) * Number(unit)) - round2(total)) <= 0.01;
