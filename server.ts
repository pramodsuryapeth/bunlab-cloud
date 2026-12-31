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
const handle = await protect(client.db(),recent).catch(()=>{console.error("Cannot open MongoDB. Check the service and MONGODB_URI.");process.exit(1)})
await seed(client.db())
Bun.serve({hostname:cloud?"0.0.0.0":"127.0.0.1",port,maxRequestBodySize:524288,fetch:handle})
console.log("PulseWatch listening on",port)
async function loop() {
  while (true) {
    const sample = await probe(target)
    await store.save(sample)
    await Bun.sleep(cloud ? 30000 : 2000)
  }
}
if(!vercel) loop().catch(error=>{ console.error(error); process.exit(1) })
