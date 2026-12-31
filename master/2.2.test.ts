import { test, expect } from "bun:test"
test("2.2 · Reason about dependency ranges", async () => {
  const result = ["1.4.2","1.10.0","2.0.0"].filter(v=>Number(v.split(".")[0])===1)
  expect(result).toEqual(["1.4.2","1.10.0"])
})
