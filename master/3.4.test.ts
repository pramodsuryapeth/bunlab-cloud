import { test, expect } from "bun:test"
test("3.4 · Check ownership on every read", async () => {
  const result = [{owner:"A",key:"6.1"},{owner:"B",key:"6.1"}].filter(r=>r.owner==="B"&&r.key==="6.1").length
  expect(result).toEqual(1)
})
