import { classify, type Reading } from "./rules"
const cases = [
  {id:"L1",ms:260,status:200,text:"Compare recent request times with the normal baseline."},
  {id:"L2",ms:900,status:200,text:"Check the slowest dependency in the request trace."},
  {id:"E1",ms:30,status:503,text:"Review readiness events and upstream availability."},
  {id:"E2",ms:40,status:500,text:"Inspect application errors at the recorded time."},
  {id:"N1",ms:1500,status:0,text:"Check the listener, request deadline and connection logs."}
]
export function guide(r: Reading) {
  const state = classify(r)
  if (state === "ok") return "Within limit. Keep sampling."
  const matches = cases.filter(c => c.status === r.status)
  if (!matches.length) return "No matching case. Inspect the response manually."
  const distance = (c: typeof cases[number]) => Math.abs(c.ms - r.ms)
  const nearest = matches.sort((a,b)=>distance(a)-distance(b))[0]!
  return "[" + nearest.id + "] " + nearest.text
}
