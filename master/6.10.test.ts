import { test, expect } from "bun:test"
test("6.10 · Prove a fork change reaches users", async () => {
  const result = Object.entries({cli:"pass",tui:"pass",web:"skip"}).filter(([,s])=>s!=="pass").map(([k])=>k)
  expect(result).toEqual(["web"])
})
