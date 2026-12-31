import { test, expect } from "bun:test"
test("1.6 · Protect domain invariants", async () => {
  const result = [0,25,-1,Infinity,NaN].filter(x=>Number.isFinite(x)&&x>=0)
  expect(result).toEqual([0,25])
})
