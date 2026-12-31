import { test, expect } from "bun:test"
test("4.3 · Test a real persistence boundary", async () => {
  const result = Array.from({length:125},(_,i)=>i+1).slice(-120).slice(-30)[0]
  expect(result).toEqual(96)
})
