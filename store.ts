import type { Db } from "mongodb"
import type { Reading } from "./rules"
export function openStore(db:Db, target:string) {
  const history = db.collection<{_id:string,rows:Reading[]}>("monitors")
  async function save(r:Reading) {
    await history.updateOne({_id:target},{$push:{rows:{$each:[r],$slice:-120}}},{upsert:true})
  }
  async function recent() {
    const doc = await history.findOne({_id:target},{projection:{rows:{$slice:-30}}})
    return doc?.rows ?? []
  }
  return { save, recent, count:async()=> (await history.findOne({_id:target}))?.rows.length ?? 0 }
}
