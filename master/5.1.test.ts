import { test, expect } from "bun:test"
test("5.1 · Distinguish task and microtask delays", async () => {
  const result = await (async()=>{const a=[1];queueMicrotask(()=>a.push(3));a.push(2);await Promise.resolve();return a})()
  expect(result).toEqual([1,2,3])
})
