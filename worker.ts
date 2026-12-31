import { MongoClient } from "mongodb"
import { createHash } from "node:crypto"
import { openStore } from "./store"
import { probe } from "./probe"
const uri = Bun.env.MONGODB_URI
const target = Bun.env.TARGET
if(!uri || !target || new URL(target).protocol!=="https:") throw Error("Worker requires MONGODB_URI and an HTTPS TARGET")
const client = new MongoClient(uri,{maxPoolSize:3})
const store = openStore(client.db(), createHash("sha256").update(target).digest("hex"))
while(true){
 await store.save(await probe(target))
 await Bun.sleep(30000)
}
