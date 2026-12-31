import { test, expect } from "bun:test"
test("5.2 · Find a retention path", async () => {
  const result = (()=>{const fn=()=>1;const listeners=new Set([fn]);listeners.delete(()=>1);return listeners.size})()
  expect(result).toEqual(1)
})
