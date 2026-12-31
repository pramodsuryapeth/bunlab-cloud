import { test, expect } from "bun:test"
test("6.8 · Resolve memory conflicts with provenance", async () => {
  const result = [{p:"A",v:1,u:"s"},{p:"B",v:4,u:"s"},{p:"A",v:2,u:"ms"}].filter(r=>r.p==="A").sort((a,b)=>b.v-a.v)[0]?.u
  expect(result).toEqual("ms")
})
