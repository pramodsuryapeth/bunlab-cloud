import { test, expect } from "bun:test"
test("5.8 · Compute affected packages transitively", async () => {
  const result = (()=>{const edges:Record<string,string[]>={core:["api","web"],api:["deploy"]};const seen=new Set(["core"]);for(const p of seen)for(const c of edges[p]??[])seen.add(c);return [...seen]})()
  expect(result).toEqual(["core","api","web","deploy"])
})
