import { test, expect } from "bun:test"
test("1.8 · Choose a failure policy for fan-out", async () => {
  const result = (await Promise.allSettled([Promise.resolve(7),Promise.reject(Error("offline"))])).map(r=>r.status)
  expect(result).toEqual(["fulfilled","rejected"])
})
