import { lineTotalMatches, round2, sumMoney } from "../src/common/money";

describe("money helpers", () => {
  it("rounds to 2 decimals, including the 1.005 float trap", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(2.675)).toBe(2.68);
    expect(round2(10)).toBe(10);
  });

  it("sums without float drift", () => {
    expect(sumMoney([0.1, 0.2])).toBe(0.3);
    expect(sumMoney([200.1, 400, 0.3])).toBe(600.4);
    expect(sumMoney([])).toBe(0);
  });

  it("checks a line total against rate x unit", () => {
    expect(lineTotalMatches(100.05, 2, 200.1)).toBe(true);
    expect(lineTotalMatches(0.1, 3, 0.3)).toBe(true);
    expect(lineTotalMatches(100, 3, 301)).toBe(false);
  });
});
