import { cloud, port } from "./cloud"
import { MongoClient } from "mongodb"
import { seed } from "./learning"
import { createHash } from "node:crypto"
import { protect } from "./auth"
import { openStore } from "./store"
import { probe } from "./probe"
const vercel = Bun.env.BUNLAB_VERCEL==="1"
const target = Bun.env.TARGET ?? `http://127.0.0.1:${port}/health`
const client = new MongoClient(Bun.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/pulsewatch",{serverSelectionTimeoutMS:4000})
const store = openStore(client.db(),createHash("sha256").update(target).digest("hex"))
let active:Promise<void>|undefined
async function recent(){
  if(vercel && Bun.env.CONTINUOUS!=="1"){
    const rows=await store.recent()
    const last=rows.at(-1)
    if(last && Date.now()-last.at<30000) return rows
    active ??= probe(target).then(r=>store.save(r)).finally(()=>{active=undefined})
    await active
  }
  return store.recent()
}
// Public lessons overview stays available while Atlas connects or recovers.
async function connect() {
  const handle=await protect(client.db(),recent)
  await seed(client.db())
  return handle
}
let ready:ReturnType<typeof connect>|undefined
Bun.serve({hostname:cloud?"0.0.0.0":"127.0.0.1",port,maxRequestBodySize:524288,async fetch(req){
  const path=new URL(req.url).pathname
  if (cloud && vercel && req.method==="GET" && (path==="/" || path==="/ui.js")) return new Response(Bun.file(path==="/"?"index.html":"ui.js"),{headers:{"Cache-Control":"no-cache"}})
  if (cloud && vercel && req.method==="GET" && ["/book.svg","/inter.woff2","/mono.woff2"].includes(path)) return new Response(Bun.file("public"+path))
  try {
    ready ??= connect().catch(error=>{ready=undefined;throw error})
    return await (await ready)(req)
  } catch {
    console.error("Account service unavailable. Check MongoDB connectivity.")
    return Response.json({message:"Account service unavailable. Please try again later."},{status:503,headers:{"Cache-Control":"no-store"}})
  }
}})
console.log("PulseWatch listening on",port)
async function loop() {
  while (true) {
    const sample = await probe(target)
    await store.save(sample)
    await Bun.sleep(cloud ? 30000 : 2000)
  }
}
if(!vercel) loop().catch(error=>{ console.error(error); process.exit(1) })
