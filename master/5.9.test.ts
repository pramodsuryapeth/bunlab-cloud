import { test, expect } from "bun:test"
test("5.9 · Distinguish a plan from its execution", async () => {
  const result = (()=>{let n=0;const run=()=>++n;const before=n;return [before,run(),run()]})()
  expect(result).toEqual([0,1,2])
})
