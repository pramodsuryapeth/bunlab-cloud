import React,{useState,useRef,useEffect} from "react"
import {ExternalLink,Play,Square,RotateCcw,CodeXml,ChevronDown} from "lucide-react"
import videos from "./videos.json"

export function Video({group="chapters",index}){
  const [id,title,author]=videos[group][index]
  return <a className="blVideo" target="_blank" rel="noopener noreferrer" href={"https://www.youtube.com/watch?v="+id}>
    <span className="blPlay"><Play size={15} fill="currentColor"/></span>
    <span><small>YouTube · {author}</small><strong>{title}</strong></span>
    <ExternalLink aria-label="Opens in a new tab"/>
  </a>
}

export function StudyTools({group,index,initial,draftKey,useDraft}){
  const [open,setOpen]=useState(false)
  return <div className="blTools">
    <div className="blResources">
      <Video group={group} index={index}/>
      <button className="blLaunch" aria-expanded={open} onClick={()=>setOpen(!open)}><CodeXml/>TypeScript compiler<ChevronDown/></button>
    </div>
    {open&&<Playground key={draftKey} initial={initial} draftKey={draftKey} useDraft={useDraft}/>}
  </div>
}

function Playground({initial,draftKey,useDraft}){
  const [src,save]=useDraft("editor:"+draftKey,initial)
  const [result,show]=useState(null)
  const [status,setStatus]=useState("")
  const editor=useRef(null),numbers=useRef(null),active=useRef(null)
  const [previous,remember]=useState(null)
  function stop(){
    const job=active.current
    if(job){clearTimeout(job.timer);job.worker.terminate();active.current=null}
  }
  useEffect(()=>stop,[])
  function finish(data){stop();setStatus("");show(data)}
  function update(text){stop();setStatus("");show(null);save(text)}
  function jump(line,column=1){
    const start=src.split('\n').slice(0,line-1).reduce((n,s)=>n+s.length+1,0)+column-1
    const field=editor.current
    field.focus()
    field.setSelectionRange(start,start+1)
    field.scrollTop=Math.max(0,(line-3)*24)
  }
  function run(){
    stop();show(null);setStatus("Checking types…")
    try{
      const worker=new Worker("/compiler.js",{type:"module"})
      const job={worker}
      active.current=job
      const timeout=(ms,message)=>setTimeout(()=>finish({errors:[{message,hint:"Try a smaller example or check your loop condition."}]}),ms)
      job.timer=timeout(30000,"The compiler took too long to load.")
      worker.onerror=()=>finish({errors:[{message:"Couldn’t load the compiler.",hint:"Check your connection and refresh your lesson."}]})
      worker.onmessage=({data})=>{
        if(active.current!==job)return
        if(data.running){
          setStatus("Running…");clearTimeout(job.timer);job.timer=timeout(4500,"Execution stopped after the time limit.")
        }else finish(data)
      }
      worker.postMessage(src)
    }catch{finish({errors:[{message:"Compiler unavailable.",hint:"Try a browser with module worker support."}]})}
  }
  function type(e){
    if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();run();return}
    if(e.key!=="Enter"||e.shiftKey)return
    const field=e.currentTarget,at=field.selectionStart
    const before=src.slice(0,at).split('\n').at(-1)
    const indent=before.match(/^\s*/)[0]+(before.trimEnd().endsWith("{")?"  ":"")
    if(!indent)return
    e.preventDefault()
    field.setRangeText("\n"+indent,at,field.selectionEnd,"end")
    update(field.value.slice(0,16000))
  }
  const errors=result?.errors||[]
  return <div className="blLab">
    <div className="blBar"><b>main.ts</b>
      <button onClick={()=>{remember(src);update(initial)}} disabled={src===initial}><RotateCcw/>Reset</button>
      {previous!==null&&<button onClick={()=>{update(previous);remember(null)}}>Undo reset</button>}
      <button className="blRun" disabled={!src.trim()&&!status} onClick={status?()=>finish({logs:["Stopped."]}):run}>{status?<><Square/>Stop</>:<><Play/>Run code</>}</button>
    </div>
    <div className="blCode">
      <div aria-hidden="true" ref={numbers}>{src.split("\n").map((_,i)=><div key={i} className={errors.some(e=>e.line===i+1)?"blMark":""}>{i+1}</div>)}</div>
      <textarea ref={editor} value={src} aria-label="TypeScript source" autoCapitalize="off" autoCorrect="off" spellCheck={false} wrap="off" maxLength={16000} onScroll={e=>numbers.current.scrollTop=e.target.scrollTop} onKeyDown={type} onChange={e=>update(e.target.value)}/>
    </div>
    <div className="blOutput" aria-live="polite">
      <b>{status||(!result?"Console":errors.length?"Check your code":"Output")}</b>
      {!result&&!status&&<p>Change a value and press Run code or Ctrl / ⌘ + Enter.</p>}
      {result?.logs?.length>0&&<pre>{result.logs.join("\n")}</pre>}
      {result&&!result.logs?.length&&!errors.length&&<p>Finished. Use console.log(value) to see a result.</p>}
      {errors.map((e,i)=><div className="blIssue" key={i}>
        {e.line&&<button onClick={()=>jump(e.line,e.column)}>Line {e.line}, column {e.column} ↗</button>}
        <strong>{e.message}</strong><p>{e.hint}</p>
      </div>)}
    </div>
    <small>Browser sandbox · TypeScript and JavaScript only. Use local Bun for packages, files, timers and network access. Drafts save to your account. Keep passwords and keys out of your code.</small>
  </div>
}
