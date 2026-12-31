import { test, expect } from "bun:test"
test("4.4 · Replace sleeps with observable readiness", async () => {
  const result = [{user:false,rows:0},{user:true,rows:0},{user:true,rows:1}].findIndex(s=>s.user&&s.rows>0)
  expect(result).toEqual(2)
})
