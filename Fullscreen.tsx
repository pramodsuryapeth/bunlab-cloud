import React, { useEffect, useState } from "react"
import { Maximize, Minimize } from "lucide-react"

export function Fullscreen(){
  const [active,setActive]=useState(Boolean(document.fullscreenElement))
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    const sync=()=>setActive(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange",sync)
    return ()=>document.removeEventListener("fullscreenchange",sync)
  },[])
  if(!document.fullscreenEnabled || failed) return null
  const label=active?"Exit full screen":"Enter full screen"
  async function toggle(){
    try {
      if(document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setFailed(true) }
  }
  return <button type="button" className="screenButton" onClick={toggle} title={label} aria-label={label}>
    {active?<Minimize size={18}/>:<Maximize size={18}/>}
  </button>
}
