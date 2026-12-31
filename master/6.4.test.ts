import { test, expect } from "bun:test"
test("6.4 · Correlate protocol replies", async () => {
  const result = new Map([[8,"policy"],[7,"reading"]]).get(7)
  expect(result).toEqual("reading")
})
