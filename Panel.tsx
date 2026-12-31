import React, { useEffect, useState } from "react"
import { classify, summarize, limit, type Reading } from "./rules"
import { guide } from "./guide"
export function Panel({load}:{load:()=>Promise<Reading[]>}) {
  const [rows,setRows] = useState<Reading[]>([])
  const [paused,pause] = useState(false)
  const [error,fail] = useState(false)
  useEffect(()=>{
    if (paused) return
    let active = true
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const next = await load()
        if (active) { setRows(next); fail(false) }
      } catch { if (active) fail(true) }
      if (active) timer = setTimeout(refresh,2000)
    }
    refresh()
    return ()=>{ active=false; clearTimeout(timer) }
  },[load,paused])
  const last = rows.at(-1)
  const stats = summarize(rows)
  const peak = Math.max(300,...rows.map(r=>r.ms))
  const y = (ms:number) => 114 - 104 * ms / peak
  const colors = {ok:"#48dbb0",slow:"#ffc65a",down:"#ff8588"}
  const latest = last && classify(last)
  return <section style={{background:"#102e2b",color:"#effff9",padding:20,borderRadius:18,fontFamily:"system-ui"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
      <b>{paused?"Paused":error?"Disconnected · saved view":"Polling"} · {stats.total} {stats.total===1?"sample":"samples"}</b>
      <button style={{color:"white",background:"#27544d",border:0,borderRadius:7,padding:9,cursor:"pointer"}} onClick={()=>pause(!paused)}>{paused?"Resume":"Pause"}</button>
    </div>
    <div style={{fontSize:25,fontWeight:700,color:latest?colors[latest]:"white"}}>{last ? last.ms+" ms · "+latest+" · "+(last.status||"no response") : "Waiting for a reading"}</div>
    <svg viewBox="0 0 600 126" style={{width:"100%",height:"auto"}} role="img" aria-label="Recent durations, newest on the right">
      <path d={"M0 "+y(limit)+" H600"} stroke="#ffcf70" strokeDasharray="5 5"/>
      {rows.map((r,i)=><rect key={i} x={600-20*(rows.length-i)} y={y(r.ms)} width="15" height={Math.max(3,117-y(r.ms))} fill={colors[classify(r)]}><title>{r.ms} ms · {r.status}</title></rect>)}
    </svg>
    <div>Limit {limit} ms · p95 {stats.p95===null?"—":stats.p95+" ms"} · {stats.failed} failed</div>
    {last && <div style={{borderTop:"1px solid #41615c",paddingTop:12,marginTop:12}}>{new Date(last.at).toLocaleTimeString()} · {guide(last)}</div>}
  </section>
}
