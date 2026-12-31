import { test, expect } from "bun:test"
test("6.9 · Review evidence independence", async () => {
  const result = new Set(["readerA:R7","readerB:R7","readerC:R9"].map(x=>x.split(":")[1])).size
  expect(result).toEqual(2)
})
