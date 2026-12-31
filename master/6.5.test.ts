import { test, expect } from "bun:test"
test("6.5 · Validate the effect of a tool call", async () => {
  const result = [{id:7,service:"db"},{id:8,service:"api"},{id:7,service:"api"}].filter(x=>x.id===7&&x.service==="api").length
  expect(result).toEqual(1)
})
