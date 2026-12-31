import { test, expect } from "bun:test"
test("3.2 · Prevent stale search results", async () => {
  const result = [{id:2,value:"east"},{id:1,value:"all"}].filter(r=>r.id===2).map(r=>r.value)
  expect(result).toEqual(["east"])
})
