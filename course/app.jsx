import { StudyTools,Video } from './StudyTools'
import { starter } from './starters'
const toolsStyle=document.createElement('link')
toolsStyle.rel='stylesheet'
toolsStyle.href='/tools.css'
document.head.append(toolsStyle)










import { Fullscreen } from "../Fullscreen"
import React,{useState as state,useEffect} from "react"
import{createRoot}from"react-dom/client"
import{BookOpen,ChevronDown,ChevronRight,ChevronLeft,Search,Bookmark,Check,Circle,Menu,X,GraduationCap,ClipboardCheck,CodeXml,Copy,Play,Lightbulb,ArrowRight,ArrowLeft,RotateCcw,Moon,Sun,CheckCircle2,Layers,Terminal,Target,FileText}from"lucide-react"





async function read(path){
 const response=await fetch(path,{cache:'no-store'})
 if(response.status===401) location.replace('/')
 if(!response.ok) throw Error('Cannot load your learning data')
 return response.json()
}
const [catalog,account]=await Promise.all([read('/catalog'),read('/state')]).catch(e=>{
 document.querySelector('#app').textContent='Could not load course. Check MongoDB and refresh.'
 throw e
})
const {advanced,engineeringCases,ai,aiCases,workspaceDemo,testing,testCases,backend,cases,exercises,data,bank,notes,extra,deep,steps,projectFiles,master}=catalog
const queue=new Map()
let flushing=false, info='Saved', wake
function report(message){info=message;window.dispatchEvent(new Event('syncstatus'))}
async function flush(){
 if(flushing)return
 flushing=true
 try{
  while(queue.size){
   const [key,value]=queue.entries().next().value
   const r=await fetch('/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value,owner:account.email}),signal:AbortSignal.timeout(18000)})
   if([401,409].includes(r.status)){report('Account changed · reload');return}
   if(!r.ok) throw Error('Save failed')
   if(queue.get(key)===value)queue.delete(key)
  }
  report('Saved')
 }catch{report('Unsaved · retry');clearTimeout(wake);wake=setTimeout(flush,5000)}
 finally{flushing=false}
}
function save(key,x){
 const value=JSON.stringify(x)
 account.values[key]=value
 queue.set(key,value)
 report('Saving…')
 clearTimeout(wake);wake=setTimeout(flush,160)
}
window.addEventListener('beforeunload',e=>{if(queue.size){e.preventDefault();e.returnValue=true}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&queue.size)flush()})
function useStore(k,v){
 const [a,b]=state(()=>{try{return JSON.parse(account.values[k])??v}catch{return v}})
 return [a,x=>{save(k,x);b(x)}]
}
function Sync(){
 const [message,set]=state(info)
 useEffect(()=>{const update=()=>set(info);update();window.addEventListener('syncstatus',update);return()=>window.removeEventListener('syncstatus',update)},[])
 return <button title={account.email+' · MongoDB'} onClick={()=>message.includes('reload')?location.reload():flush()} aria-live="polite" className="sync">{message}</button>
}
function Master({a,go}){
 const m=master[a.k]
 const [note,write]=useStore('masterNotes'+a.id,''),[done,tick]=useStore('masterDone'+a.id,false)
 return <><div className="tag"><GraduationCap/>MASTER LAB · {a.id}</div><h2>{m.title}</h2>
 <p>{m.case}</p><h3>Reason through the result</h3><p>{m.reason}</p>
 <h3>Test the rule</h3><p>Predict the value before you run the test. Select a line for its explanation.</p>
 <Code file={'master/'+m.file} code={m.code} notes={m.notes} out={'Expected value · '+m.expected}/>
 <Code file="Ubuntu terminal" code={'bun test ./master/'+m.file} notes={['Run from the BunLab directory. A passing assertion confirms this example only.']}/>
 <h3>Independent assignment</h3><p>{m.task}</p><label>Explain your prediction, test input and result<textarea maxLength={30000} value={note} onChange={e=>write(e.target.value)} placeholder="What would change your conclusion?"/></label>
 <details className="setup"><summary>Compare with a worked solution</summary><p>{m.solution}</p></details>
 <label className="checkline"><input type="checkbox" checked={done} onChange={()=>tick(!done)}/>I ran the example, tested the change and explained the result.</label>
 <button className="primary" onClick={()=>go('test')}>Take chapter test <ArrowRight/></button></>
}

const names=['Programming fundamentals','Bun & TypeScript','Backend development','Testing & debugging','Advanced engineering','AI engineering']
const all=data.flatMap((p,i)=>p.items.map((a,j)=>({...a,i,j,id:(i+1)+'.'+(j+1)})))
all.forEach((a,k)=>a.k=k)
const pad=n=>String(n).padStart(2,'0')
function Cubes(){
return <svg viewBox="0 0 330 200" className="cubes" aria-hidden="true"><defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.1" fill="#339679" opacity=".27"/></pattern></defs><path d="M8 134L157 38 328 100 210 200 16 185Z" fill="url(#dots)"/><g stroke="#55a990" fill="none" strokeWidth="1.4" strokeDasharray="5 4"><path d="M28 127l122 60 153-75M25 100l139-68 142 64M180 91l110 56"/></g>
{[[163,14,'#b6a0f6','#d7c8ff','#9277da','123'],[93,72,'#5bd8b2','#abf1d4','#29b68b','Aa'],[218,79,'#ffc55e','#ffe4a3','#f5a638','✓']].map(([x,y,f,t,s,m])=><g key={m} transform={'translate('+x+' '+y+')'}><path d="M-55 88L0 115 58 87 0 58Z" fill="#18624e" opacity=".12"/><g stroke="#19483f" strokeLinejoin="round" strokeWidth="1.7"><path d="M-48 25L0 1 48 25 0 49Z" fill={t}/><path d="M-48 25L0 49V104L-48 80Z" fill={f}/><path d="M48 25L0 49V104L48 80Z" fill={s}/></g><path d="M-44 31L-4 51V96" stroke="white" opacity=".5" strokeWidth="2" fill="none"/><text x="-24" y="85" fontSize={m==='✓'?35:m==='123'?21:25} fontWeight="750" textAnchor="middle" fill="#193934" transform="skewY(26)">{m}</text></g>)}
<path d="M55 29v18m-9-9h18m214 15v21m-10-10h20M166 157v12m-6-6h12" stroke="#098566" strokeWidth="3" strokeLinecap="round"/><circle cx="91" cy="21" r="4" fill="#fac25a"/><circle cx="308" cy="122" r="4" fill="#ae99ea"/></svg>}
function Highlight({line}){return line.split(/("[^"]*"|'[^']*'|\b(?:let|const|var|function|return|true|false|number|string|boolean|async|await|if|else|import|from|export|new|undefined|null)\b|\b\d+\b|console|log)/g).map((x,i)=>i%2?<span key={i} style={{color:/^["']/.test(x)?'#9ce5be':/^\d/.test(x)?'#ffc287':/^(log|console)$/.test(x)?'#8ed6ff':'#c9a6ff'}}>{x}</span>:x)}
function Code({code,notes,out,file='example.ts'}){
const[n,set]=state(0),[copy,copied]=state(false),[ran,run]=state(false)
return <><div className="editor"><div className="edtop"><span className="ts">{file.includes("Ubuntu")?"$":file.endsWith(".ts")||file.includes("TypeScript")?"TS":"#" }</span>{file}<button className="push" aria-label="Copy code" onClick={async()=>{try{await navigator.clipboard.writeText(code);copied(true);setTimeout(()=>copied(false),1800)}catch{window.prompt("Copy the example",code)}}}>{copy?<Check/>:<Copy/>}{copy?'Copied':'Copy'}</button></div>
<pre>{code.split('\n').map((l,i)=><span key={i} className={'line '+(notes&&n===i?'active':'')} role={notes?'button':undefined} tabIndex={notes?0:undefined} onKeyDown={e=>{if(e.key==='Enter')set(i)}} onClick={()=>set(i)}><i>{i+1}</i><span><Highlight line={l}/></span></span>)}</pre>{out&&<div className="edfoot"><button onClick={()=>run(!ran)}><Play size={15}/>{ran?'Hide':'Show'} output</button>{ran&&<code>{out}</code>}</div>}</div>
{notes&&<div className="explain"><div className="row"><strong>Line {n+1} of {notes.length}</strong><button className="push mini" disabled={!n} onClick={()=>set(n-1)} aria-label="Previous line"><ChevronLeft/></button><button className="mini" disabled={n===notes.length-1} onClick={()=>set(n+1)} aria-label="Next line"><ChevronRight/></button></div><p>{notes[n]}</p></div>}</>}
function Explore({j}){
const [value,change]=state(0)
const cases=[
['Inspect a response','Server outcome',['Reading available','No content','Missing motor','Server stopped'],[
['200 OK','Parse the JSON body. A successful report may still describe a stopped machine.'],
['204 No Content','Skip JSON parsing because this response has no document.'],
['404 Not Found','A server replied. Inspect the status and the error body.'],
['Connection refused','No HTTP status arrived. Confirm the address and listener before parsing anything.']]],
['Try the router','Request',['GET /health','POST /health','GET /missing','GET /health?full=yes'],[
['200 OK','The path and method match.'],
['405 Method Not Allowed','The path exists. The response advertises GET.'],
['404 Not Found','The path check ends the request before the method check.'],
['200 OK','The path is still /health. Query fields are checked separately.']]],
['Replay a write','Request after saving r7 at 0 ms',['r7 · 0 ms','r7 · 12 ms','r8 · 12 ms','r8 · −1 ms'],[
['200 · 1 event','This is the same operation. Retrieve the original result.'],
['409 · 1 event','The ID matches but its content changed. Preserve the original.'],
['201 · 2 events','A new ID with a valid duration creates another record.'],
['422 · 1 event','The duration fails validation. Save nothing.']]],
['Check access','Request identity',['No session','Mira · current','Dev · current','Mira · expired'],[
['401 · Sign in','The identity check stops the request.'],
['200 · Project visible','Mira passes both the identity and membership checks.'],
['403 · Forbidden','Dev has a session but lacks project membership.'],
['401 · Sign in again','The old session cannot establish a current identity.']]],
['Trace the pipeline','Request path',['Allowed','Forbidden','Handler throws with error mapping'],[
['200 · Success','start → access → handler → ready → finish'],
['403 · Refused','start → access → finish'],
['500 · Handled failure','start → access → handler → error → finish. This is the extended assignment version.']]],
['Read a stream','Next sequence after 42',['43','42','39','45'],[
['Accept 43','This is the expected next message.'],
['Ignore 42','You already processed that event.'],
['Older event','The stream has already advanced past 39. Check whether the stream has reset before accepting older numbers.'],
['Recover 43 and 44','Request replay or a fresh snapshot to close the gap.']]],
['Query the sample','Query',['Newest M1','Mean M1','Newest M2','Newest M3'],[
['180 ms','The M1 row with tick 3 is newer than tick 1.'],
['200 ms','Add 220 and 180, then divide by two.'],
['900 ms','Only the record at tick 2 belongs to M2.'],
['No matching row','There is no M3 measurement. Do not invent a zero.']]],
['Transfer three parts','Transfer from A = 10 and B = 0',['Commit','Interrupt after debit','Missing target during credit'],[
['A = 7 · B = 3','Both updates commit. Ten parts remain across the two shelves.'],
['A = 10 · B = 0','The error cancels the first change before it becomes permanent.'],
['Debit rolled back','If the target update changes zero rows, throw to restore the source quantity.']]]
][j]
return <div className="explore"><div className="tag"><Play/>INTERACTIVE EXAMPLE</div><h3>{cases[0]}</h3><label>{cases[1]}<select value={value} onChange={e=>change(+e.target.value)}>{cases[2].map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label><div className="answer" aria-live="polite"><strong>{cases[3][value][0]}</strong><p>{cases[3][value][1]}</p></div><small>Simulated locally. Each choice starts with the same data.</small></div>
}
function MonitorProject(){
 const project=data[2]
 const lines=['Import the shared threshold function from monitor.ts in the same directory.','Define a reusable handler that receives a web request.','Read the full URL so you can inspect the path and query separately.','Reject every route except /check.','Begin a separate check for unsupported methods.','Return 405 and tell clients which method is accepted.','Finish the method guard.','Read the duration query parameter as text or null.','Attempt a numeric conversion. Missing and blank input still need separate validation.','Reject blank text, missing input, nonfinite numbers and negative values.','Return a JSON error with status 400.','Only valid durations reach the rest of this function.','Send the number and the result of the phase 1 comparison rule.','End the reusable handler.','Start a listener only when this file runs directly. Tests can import the handler safely.','Listen on the local machine on port 4101, forwarding requests to handle.','Finish the startup block.']
 return <details className="setup"><summary>Course project · Build the service monitor API</summary>
 <p>Continue the project from Phase 1. Save both files in one practice folder. This optional project prepares you for the HTTP tests in Phase 4.</p>
 <Code file="monitor.ts" code={data[0].code.trim()} notes={['Define a reusable rule with a default threshold of 200 ms.','Check that both inputs are finite and nonnegative.','Stop with an error if either input is invalid.','End input validation.','Return slow at or above the threshold and ok below it.','End the shared function.']}/>
 <Code file="api.ts" code={project.code.trim()} notes={lines}/>
 <Code file="Ubuntu terminal" code={commands[2]} notes={['Start the listener and keep this terminal open.','Switch to another terminal on the same computer.','Send a valid 220 ms reading. Expect a 200 response with a slow state.','Omit the duration to test the 400 error. Use Ctrl+C in the first terminal when done.']}/>
 </details>
}

const alarmSource='export function classify(ms: number) {\n  return ms >= 200 ? "slow" : "ok";\n}'
const labels4=[
'Unit test · this earlier two-file example uses the rule.ts function from Phase 2. The Bun lab is self-contained.',
'Module example · split the two files as described. The Bun lab combines the rule and module in a single runnable example.',
'Local HTTP · run the snippet as health.test.ts with bun test ./health.test.ts.',
'Browser example · these lines use a configured Playwright page, web application and base URL. The Bun lab checks a CLI journey separately.',
'Regression plan · these steps describe actions to test, rather than executable statements.',
'Test double · the mock replaces the reader. Save the example as warn.test.ts and run bun test ./warn.test.ts.',
'Terminal commands · the second command assumes the earlier rule.test.ts example exists in your current directory.',
'Sample trace · compare elapsed times and identify the first expected event that never occurred.'
]
function TestingProject(){
 const lines=['Import the test runner and assertion library.','Load the comparison rule from Phase 1.','Load the HTTP handler from Phase 3 without starting the server.','Group the boundary checks.','199 is just below the warning.','200 must trigger a warning.','201 should also warn.','Pass the function to the matcher so it can capture the exception.','Close the boundary test.','Register a second asynchronous case.','Create an in-memory request and pass it directly to the handler. No socket opens.','No query field should give 400.','Nonnumeric input should also give 400.','Read the valid zero result and compare all returned fields.','Finish the second case.']
 return <details className="setup"><summary>Course project · Test the service monitor</summary><p>Use the same folder as monitor.ts and api.ts from Phase 3. If you need those files, open the Phase 3 Practice tab and expand its course project. This extra exercise uses the real shared modules. The main chapter labs work independently.</p>
 <Code file="monitor.test.ts" code={data[3].code.trim()} notes={lines} out="2 tests pass. The handler check uses an in-memory Request."/>
 <Code file="Ubuntu terminal" code={commands[3]} notes={['Run only the project test file from the folder containing all three files.']}/></details>
}
const situations=[
 ['Find the missing check','For a limit of 200, which sample distinguishes >= from >?',[
 ['199 ms','Both conditions are false. A broken comparison still passes.'],
 ['200 ms','The correct comparison returns true. The broken one returns false.'],
 ['201 ms','Both conditions return true at this value.']],1],
 ['Inspect two shifts','After report([220]) and then report([40]), the second result shows one slow reading. Which experiment best isolates the bug?',[
 ['Run both calls in reverse order','See whether accumulated state follows the earlier call. A per-call counter should start at zero.'],
 ['Log just the first result','The first call works. The evidence you need is how one call affects another.'],
 ['Raise the warning limit','This changes the requirement and can hide the shared state.']],0],
 ['Investigate a broken endpoint','The local client reached /check but received HTML. Which check should come before parsing JSON?',[
 ['Assume the JSON field is missing','You do not yet know whether the response is JSON.'],
 ['Increase the test timeout','The server already replied. Waiting cannot turn HTML into JSON.'],
 ['Read status and media type','A 404 HTML document points toward routing. A 200 HTML page could be a redirect or a fallback page.']],2],
 ['Test a packaged CLI','Help output looks correct. What else should a release check require?',[
 ['An exact source file path','Source layout can change without affecting the released command.'],
 ['A successful exit code','Automation may treat correct text with a failing exit code as an error.'],
 ['A three-second delay','A delay adds no evidence about the result.']],1],
 ['Recreate the title bug','The tab is correct at startup but wrong after a project opens. Which assertion catches this?',[
 ['Read the title after the project heading appears','This observes the state transition after relevant navigation has finished.'],
 ['Read only the initial title','The starting state was already correct.'],
 ['Search every dependency for the old name','Internal package labels can be valid even if the user-facing title is wrong.']],0],
 ['Check a retry policy','A fake reader fails once and returns 140 on retry. The policy allows one retry. What should you assert?',[
 ['Unknown after one call','The specified policy still allows another attempt.'],
 ['Three calls and a warning','A valid second answer should finish the operation.'],
 ['Two calls and an ok result','This checks both the successful result and the limit on outside requests.']],2],
 ['Interpret the coverage report','A line is covered and the test still misses an incorrect operator. What is the strongest next step?',[
 ['Run the same input ten times','Repeating a deterministic input does not cover a missing boundary.'],
 ['Test equality against the intended answer','This probes the decision that changed while leaving the line count alone.'],
 ['Remove the file from coverage','Hiding a measurement would leave the missing check unresolved.']],1],
 ['Trace a timeout','The server is ready. Navigation lands on /login and the project heading is missing. Where should you start?',[
 ['Inspect whether the test session was accepted','A redirect can explain why the project page never appeared. Verify the session without printing its value.'],
 ['Raise the locator timeout','Waiting longer cannot make a login page display a protected project.'],
 ['Rename the expected heading','Check that the test has reached the correct page before changing the assertion.']],0]
]
function Investigate({j}){
 const [pick,choose]=state(null),[limit,setLimit]=state(200),[equality,add]=state(false)
 const [t,q,answers,correct]=situations[j]
 return <div className="explore"><div className="tag"><Target/>QUICK CHECK</div><h3>{t}</h3><p>{q}</p>
 {answers.map(([answer],i)=><button key={i} className={'option '+(pick===i?'sel':'')} aria-pressed={pick===i} onClick={()=>choose(i)}>{answer}</button>)}
 {pick!==null&&<div className="answer" aria-live="polite"><strong>{pick===correct?'Correct':'Try another option'}</strong><p>{answers[pick][1]}</p></div>}
 {j===0&&<><label>Try a duration · <b>{limit} ms</b><input aria-label="Duration" type="range" min="195" max="205" value={limit} onChange={e=>setLimit(+e.target.value)}/></label><div className="sim"><div><small>Intended · ms ≥ 200</small><b>{String(limit>=200)}</b></div><div><small>Faulty · ms &gt; 200</small><b>{String(limit>200)}</b></div></div></>}
 {j===6&&<><label className="checkline"><input type="checkbox" checked={equality} onChange={e=>add(e.target.checked)}/>Include 200 alongside 199 and 201</label><div className="answer" aria-live="polite">{equality?'Fault detected · 2 pass, 1 fail. The mutated rule treats 200 as ok.':'Fault missed · 2 pass. Both comparisons agree for 199 and 201.'}</div></>}
 </div>
}

const labels5=[
 'Bun script · predict the order before reading the explanation.',
 'Small window · compare removing the oldest entry with the circular buffer in the lab.',
 'Execution steps · the Bun lab creates a real thread and sends a message.',
 'Bun script · compare the fixed batches here with reusable slots in the lab.',
 'TypeScript example · all timestamps use milliseconds and the same starting point.',
 'TypeScript example · the table selects a different rule for each service tier.',
 'Request flow · each step names a responsibility. The executable example is in Bun lab.',
 'Repository layout followed by Ubuntu commands. The path is illustrative and may differ in your checkout.',
 'Effect v3 · install effect@3 in a fresh practice folder before running this example.',
 'System flow · read each row from left to right. The lab models the queue numerically.'
]
function Experiment({j}){
 const [v,change]=state([80,3,4,2,30000,300,240,0,2,40][j])
 const [flag,toggle]=state(false)
 const [title,label,min,max,step,unit]=[
 ['When can the timer run?','Main thread busy for',0,150,5,'ms'],
 ['Rotate the history','Slots available',1,5,1,'slots'],
 ['Count worker startup cost','Number of jobs',1,20,1,'jobs'],
 ['Compare fixed batches and reusable slots','Concurrent slots',1,4,1,'slots'],
 ['Move the clock without waiting','Age of the sample',29995,30005,1,'ms'],
 ['Use two strategies','Delay after conversion',0,1500,10,'ms'],
 ['Separate the decision from the write','Reading',0,400,10,'ms'],
 ['Trace affected packages','Changed package',0,4,1,''],
 ['Build once and execute again','Number of executions',0,5,1,'runs'],
 ['Can the writer keep up?','Writer rate',0,120,5,'events/s']
 ][j]
 const packages=['core','cli','web','bundle','docs']
 let cards=[],why=''
 if(j===0){cards=[['Earliest callback',Math.max(10,v)+' ms'],['Minimum lateness',Math.max(0,v-10)+' ms']];why='The timer is due at 10 ms. This simplified model assumes no other work. A busy thread delays the callback even after the timer becomes eligible.'}
 if(j===1){let readings=[10,20,30,40,50],slots=[];readings.forEach((x,i)=>slots[i%v]=x);cards=[['Physical slots',slots.join(' · ')],['Oldest to newest',readings.slice(-v).join(' · ')]];why='Insert 10, 20, 30, 40, 50 in order. The next write goes to slot '+(5%v)+' when counting from zero. The order displayed to the operator should follow time.'}
 if(j===2){cards=[['Fresh worker each job',(12+3)*v+' ms'],['Reuse one worker',12+3*v+' ms']];why='Illustrative sequential costs with 12 ms of startup and 3 ms of calculation per job. Reuse saves '+(12*(v-1))+' ms here. These numbers are assumptions, not a benchmark.'}
 if(j===3){const times=[100,10,10,10],ends=Array(v).fill(0);let fixed=0;times.forEach((t,i)=>{if(i%v===0)fixed+=Math.max(...times.slice(i,i+v));ends[ends.indexOf(Math.min(...ends))]+=t});cards=[['Fixed batches',fixed+' ms'],['Reusable slots',Math.max(...ends)+' ms']];why='The four waits are 100, 10, 10 and 10 ms. A free slot can start the next job instead of waiting for the slowest member of the previous batch. Scheduling overhead is omitted.'}
 if(j===4){cards=[['Clock for saved time 1000',1000+v+' ms'],['Decision',v>=30000?'Warn':'Fresh']];why='Subtract 1000 from the clock value. At exactly 30,000 ms the comparison changes. Try one millisecond earlier.'}
 if(j===5){cards=[['API · 200 ms',v>=200?'Warn':'No warning'],['Batch · 1000 ms',v>=1000?'Warn':'No warning']];why='The provider sent '+(v/1000).toFixed(2)+' seconds. The adapter multiplied by 1000 before either rule ran.'}
 if(j===6){cards=[['Domain state',v>=200?'slow':'ok'],['Storage result',flag?'Failed':'Saved']];why='The rule depends on the duration. Toggle the fake store and notice which field stays unchanged.'}
 if(j===7){const affected=[['core','cli','web','bundle'],['cli','bundle'],['web'],['bundle'],['docs']][v];cards=[['Packages to check',affected.join(', ')],['Total',affected.length]];why='CLI and web import core. Bundle imports CLI. Docs is independent. Follow the chain toward consumers. This graph represents the lesson example.'}
 if(j===8){cards=[['Reader calls',v],['Last label',!v?'Not run':flag?'unknown':'slow']];why='The description is built once. Each execution runs the uncached reader. This simulation adds a fallback for an invalid sample.'}
 if(j===9){const left=Math.max(0,60-v)*300;cards=[['Waiting after 5 minutes',Math.min(left,6000)],['Rejected',Math.max(0,left-6000)],['Time to fill',v<60?(6000/(60-v)).toFixed(1)+' s':'Never from empty'],['Net capacity',v-60+' events/s']];why='Start empty with 60 arrivals per second and room for 6000 waiting events. Unused processing capacity is not stored. A negative net capacity means demand exceeds supply.'}
 return <div className="explore"><div className="tag"><Play/>INTERACTIVE MODEL</div><h3>{title}</h3><label>{label}{j===7?<select value={v} onChange={e=>change(+e.target.value)}>{packages.map((p,i)=><option key={p} value={i}>{p}</option>)}</select>:<><strong>{v} {unit}</strong><input type="range" aria-label={label} min={min} max={max} step={step} value={v} onChange={e=>change(+e.target.value)}/></>}</label>
 {(j===6||j===8)&&<label className="checkline"><input type="checkbox" checked={flag} onChange={e=>toggle(e.target.checked)}/>{j===6?'Simulate a failed save':'Supply an invalid sample'}</label>}
 <div className="sim" aria-live="polite">{cards.map(([key,val])=><div key={key}><small>{key}</small><b>{val}</b></div>)}</div><p>{why}</p></div>
}
function LabsLink(){return <a className="labsLink" download="BunLab-Phase5.zip" href="./BunLab-Phase5.zip"><FileText/>Download all 10 labs, workspace and project (.zip)</a>}
function WorkspaceDemo(){
return <details className="setup"><summary>Extra exercise · Run a real two-package workspace</summary><p>Download the Phase 5 archive and extract it. Open a terminal inside the extracted BunLab-Phase5 folder. The core and CLI packages are already present. Run these commands in sequence.</p><LabsLink/>
<Code file="Ubuntu terminal" code={'cd workspace\nbun install\ncd packages/cli\nbun test ./cli.test.ts'} notes={['Enter the miniature workspace root.','Link the local workspace dependency using the manifests below.','Move to the consumer package.','Run the CLI test and expect one pass.']}/>
<p>Open the files below to see how the package manager finds the rule. In your extracted copy, change the comparison in core from ≥ to a strict greater-than and rerun the CLI test. Restore the original operator when you finish.</p>
{workspaceDemo.map(x=><Code key={x.file} {...x}/>)}</details>}
function EngineeringProject(){
return <details className="setup"><summary>Phase project · Keep a dashboard working during a partial failure</summary><p>From the extracted archive open the project folder. It includes monitor.ts and batch.ts. The sample reader knows two services. The third is missing. Predict the three outputs before running the command.</p><LabsLink/>
<Code file="monitor.ts" code={data[0].code.trim()} notes={['Define the shared threshold function and its default limit.','Check both values for a nonnegative finite duration.','Reject an invalid input.','Finish validation.','Return the label using an inclusive boundary.','End the comparison rule.']}/>
<Code file="batch.ts" code={data[4].code.trim()} notes={['Import the shared rule.','Inject an asynchronous reader into a function accepting a list of service names.','Keep one final label per service.','Advance by two positions per group.','Slice out at most two names, then start a read and classification for each.','Wait for every result including failures.','Visit results in the same order as the inputs.','Keep successful labels and turn a rejected job into unknown.','End the results loop.','Continue to the next group.','Return every label.','End the reusable function.','Create sample readings for two services.','Ask for three readings including one missing name.','Look up the current service.','Reject when the service is missing. Zero remains a genuine measurement.','Return the known measurement to the caller.','Wait for all batches.','Display the ordered results.']}/>
<Code file="Ubuntu terminal" code="bun run batch.ts" notes={['Run from the project directory and compare with the expected output.']} out="slow, ok, unknown"/>
<p>Extend the program with a third valid service and one invalid reading. Verify that an invalid result cannot discard a valid neighbour. Compare this batch design with the reusable slots from Chapter 5.4.</p></details>}

function AILabs({j}){
 const pkg={1:"js-tiktoken@1.0.21",3:"@modelcontextprotocol/sdk@1.32.3 zod@4.6.7"}[j]
 return <><a className="labsLink" download="BunLab-Phase6.zip" href="./BunLab-Phase6.zip"><FileText/>Download all 10 AI labs and the project (.zip)</a>
 <p>For the full set, extract the ZIP, open the labs folder and run <code>bun install</code> once online. Run <code>bun test</code> there for all 10 labs. The examples use local data and need no model key.</p>
 {pkg&&<Code file="Ubuntu · single file setup only" code={'bun add '+pkg} notes={['If you downloaded only this file, install its dependencies in the same practice folder first.']}/>}</>
}
function AIProject(){
 return <details className="setup"><summary>Phase project · Explain a service warning</summary>
 <p>Open the project folder from the ZIP. A small program will turn evidence into a sentence you can check. This fixed baseline shows what a model must preserve if you later let it rewrite the explanation.</p>
 <Code file="monitor.ts" code={data[0].code.trim()} notes={['Export a reusable function with a default limit of 200 ms.','Check that both inputs are finite and nonnegative. The ! reverses the all-valid check.','Stop on invalid data so it cannot be called healthy.','Close the guard.','Equality counts as slow. Otherwise return ok.','End the classifier.']}/>
 <Code file="explain.ts" code={data[5].code.trim()} notes={['Import the earlier comparison rule.','Store a sample API measurement with its time and evidence ID.','Name the applicable rule and its threshold in milliseconds.','Accept one service name.','Look up this service in the map.','Return early when the lookup fails.','Let the shared function determine status.','Subtract the limit. A positive difference means above.','Handle exact equality separately.','Use the magnitude for the number and the sign for the direction.','Begin the sentence with the service, time and measurement.','Add units, classification, comparison and threshold.','Attach both source IDs for review.','End the explanation function.','Use the first command argument or default to api, then print.']}/>
 <Code file="Ubuntu terminal" code={commands[5]} notes={['Expect slow, 20 ms above 200 ms, with R7 and P2.','Expect unknown because the map has no db record.']}/>
 <h3>Extend the assistant</h3><p>Replace the fixed policy with the time lookup from 6.6. Add the age check from 6.8 before describing current status. Write tests for 220 ms at 08:59 and 09:00, a missing service, and a 30-second-old observation. Expect normal, warning, unknown and stale respectively. Keep historical reports separate from current health. Require both evidence IDs on every diagnosis.</p></details>
}
function AIModel({j}){
 const [title,label,min,max,initial,step,option]=[
 ['Sample three possible tokens','Temperature',0.1,2,1,0.1],
 ['Plan an 8,000-token request','History tokens',0,6500,2200,100],
 ['Run read → policy → finish','Maximum actions',1,3,3,1,'Repeat read instead of fetching policy'],
 ['Step through an MCP exchange','Step',1,4,1],
 ['Inspect a proposed lookup','Request number',1,3,1,'Allow db access'],
 ['Replay a 220 ms incident','Minute after midnight',535,545,539],
 ['Compare two directions','Angle in degrees',0,180,60],
 ['Decide whether to reuse R7','Age in seconds',0,60,29,1,'Switch to a different project'],
 ['Wait for two readers','Policy response time in ms',0,400,120,10,'Simulate a failed reading'],
 ['Trace a direct tool request','Visible in list (0 off, 1 on)',0,1,1,1,'Grant permission to execute']
 ][j]
 const [v,change]=state(initial),[f,toggle]=state(false)
 const p=100/(1+2*Math.pow(.15/.7,1/v)), left=5800-v, limit=v<540?250:200
 const [a,b,why]=[
 [['slow',p.toFixed(1)+'%'],['healthy and fast, each',((100-p)/2).toFixed(1)+'%'],'Start at 70%, 15% and 15%. Raise each probability to 1 divided by temperature, then divide by their sum. Watch what happens at 0.5. This changes word choice only.'],
 [['Evidence space',Math.max(0,left)],['Over budget',Math.max(0,-left)],'Instructions take 1,000 and the answer needs 1,200. Reduce the history until there is space for a 4,000-token report.'],
 [['Actions',['read',f?'read':'policy','finish'].slice(0,f?Math.min(v,2):v).join(' → ')],['Outcome',f&&v>=2?'Repeated lookup':v<3?'Incomplete':'Warning'],'The final action needs a reading and a limit. A duplicate lookup stops the run immediately.'],
 [['Message',['initialize','tools/list','tools/call','result'][v-1]],['Purpose',['Agree capabilities','Find get_reading','Request api','Check R7 · 220 ms'][v-1]],'This simplified trace groups the handshake into step one. Discovery describes the tool. The measurement arrives at step four.'],
 [['Service',['api','db','42 (number)'][v-1]],['Decision',v===3?'Invalid type':v===2&&!f?'Denied':'Run handler'],'This user can always read api. Try request 2 with both permission settings. Request 3 fails validation even with permission.'],
 [['Time',v<540?'08:'+String(v-480):'09:0'+(v-540)],['Decision',(v<540?'P1':'P2')+' · '+(220>=limit?'warning':'normal')],'At this time the limit is '+limit+' ms. Move one minute forward from 08:59 to see why a historical report needs the event time.'],
 [['Cosine',Math.cos(v*Math.PI/180).toFixed(3)],['Direction',v===90?'Perpendicular':v<90?'Acute or aligned':'Obtuse or opposite'],'The cosine of the angle measures directional similarity. Try 0°, 90° and 180°. Even a perfect match needs a source check.'],
 [['Scope',f?'Different':'Same'],['Recall',f?'Blocked':v>=30?'Expired':'220 ms · R7'],'Reuse needs the same user, same project and age below 30 seconds. Move from 29 to 30.'],
 [['Wait',Math.max(100,Math.min(v,200))+' ms'],['Result',f||v>200?'Incomplete':'20 ms over'],'Both start together. The reading finishes at 100 ms. In this simulation a policy taking over 200 ms times out. One missing result blocks the comparison.'],
 [['Discovery',v?'Listed':'Hidden'],['Direct call',f?'Allowed':'Denied'],'The list controls what users see. The execution handler checks permission independently. Try a hidden tool with permission turned off.']
 ][j]
 return <div className="explore"><div className="tag"><Play/>INTERACTIVE MODEL</div><h3>{title}</h3><label>{label} <strong>{v}</strong><input type="range" aria-label={label} min={min} max={max} step={step||1} value={v} onChange={e=>change(+e.target.value)}/></label>
 {option&&<label className="checkline"><input type="checkbox" checked={f} onChange={e=>toggle(e.target.checked)}/>{option}</label>}
 <div className="sim" aria-live="polite">{[a,b].map(([key,val])=><div key={key}><small>{key}</small><b>{val}</b></div>)}</div><p>{why}</p></div>
}

function CourseUnit({a,go,practice=false}){
const isAI=a.i===5, engineering=a.i===4, isTest=a.i===3||engineering||isAI, extraFile=a.i===3&&a.j===6
const b=(isAI?ai:engineering?advanced:isTest?testing:backend)[a.j], [part,choose]=useStore((isAI?'aiPart':engineering?'advancedPart':isTest?'testingPart':'backendPart')+a.j,0)
const [ticks,tick]=useStore('checks'+a.id,[]),[note,write]=useStore('labnotes'+a.id,'')
const titles=['Concepts','Walkthrough','Bun lab']
function download(event,source=b.code,filename=b.file){
 const url=URL.createObjectURL(new Blob([source+'\n'],{type:'text/plain'}))
 const link=document.createElement('a')
 link.href=url;link.download=filename;link.click()
 setTimeout(()=>URL.revokeObjectURL(url),10000)
}
const support=extraFile&&<button className="outline" onClick={e=>download(e,alarmSource,'alarm.ts')}><FileText/>Download alarm.ts</button>
const lab=<><div className="row spread"><h2>{b.name}</h2><button className="outline" onClick={download}><FileText/>Download {b.file}</button></div><p>{b.intro}</p>
{isAI&&<AILabs j={a.j}/>}{engineering&&<><LabsLink/>{a.j===7&&<WorkspaceDemo/>}{a.j===8&&<><p>Effect is the only chapter lab that needs a third-party package. In the extracted labs folder run bun install once. For a standalone download, use a fresh folder and run the following command before the test.</p><Code file="Ubuntu terminal" code="bun add effect@3.22.6" notes={['Install the tested v3 release in the current practice folder. Internet access is needed for a fresh install.']}/></>}</>}{isTest?<><p>Save {extraFile?'both files':'the file'} in a separate practice folder. Select a code line for an explanation. Show output reveals the expected result. Run the test on Ubuntu with the command below.</p>
{extraFile&&<>{support}<Code file="alarm.ts" code={alarmSource} notes={['Export a function accepting one numeric duration.','Warn at or above 200 ms. Change the operator here for your experiment.','End the rule and keep the test in a separate file.']}/></>}
<Code file="Ubuntu terminal" code={'bun test '+(extraFile?'--coverage ':'')+'./'+b.file} notes={['Run this test file from its own folder using Bun.'+(extraFile?' The coverage option measures the imported alarm module.':'')]}/>
<details className="setup"><summary>First time running a Bun test?</summary><p>Check bun --version in the terminal. If it is missing, see the <a href="https://bun.sh/docs/installation">installation instructions</a>. Open a terminal in the folder containing your download. Keep the .test.ts ending. Use the listed setup commands for Effect, token counting and MCP.</p><p>Start with the passing version. On a failure read the test name and compare Expected with Received. Change one thing, run the same command again and keep a note of what changed.</p></details></>:<p>Save the file in a practice folder. In that folder, run <code>bun run {b.file}</code> in your Ubuntu terminal. Select a line to see its explanation. Show output reveals the expected result.</p>}
<Code file={b.file} code={b.code} notes={b.notes} out={b.output}/>
<details className="setup"><summary>Read all {b.notes.length} lines together</summary><ol>{b.notes.map((n,i)=><li key={i}>{n}</li>)}</ol></details></>
if(practice)return <><div className="tag">ASSIGNMENT　/　{a.id}</div><h2>{b.task}</h2><p>{b.prompt}</p>
<button className="primary" onClick={download}><FileText/>Download starter file</button>{support}{isAI&&<AILabs j={a.j}/>}{engineering&&<><LabsLink/>{a.j===7&&<WorkspaceDemo/>}</>}
<details className="setup"><summary>Open starter code and run instructions</summary>{lab}</details>
<h3>Check your results</h3><p>Run the modified file locally. Tick each outcome you verify.</p>
{b.checks.map((s,i)=><label key={i} className={'checkline '+(ticks.includes(i)?'sel':'')}><input type="checkbox" checked={ticks.includes(i)} onChange={()=>tick(ticks.includes(i)?ticks.filter(t=>t!==i):[...ticks,i])}/>{s}</label>)}
<small>{ticks.length} of {b.checks.length} outcomes verified by you</small>
<details className="setup"><summary>Show a solution hint</summary><p>{b.hint}</p></details>
<label>Lab notebook<textarea value={note} placeholder="Record the input, what you expected and what actually happened…" onChange={e=>write(e.target.value)}/></label>
<small>Your notes and checklist are saved to your account.</small>{isAI?<AIProject/>:engineering?<EngineeringProject/>:isTest?<TestingProject/>:<MonitorProject/>}<div className="row spread"><button onClick={()=>go('lesson')}><ArrowLeft/>Lesson</button><button className="primary" onClick={()=>go('test')}>Take chapter test <ArrowRight/></button></div>
{a.j===data[a.i].items.length-1&&<button className="outline" onClick={()=>go('exam')}><GraduationCap/>Phase {a.i+1} exam · {engineering||isAI?50:40} questions</button>}<hr/></>
function move(n){choose(n);window.scrollTo(0,0)}
return <><div className="steps">{titles.map((t,i)=><button className={part===i?'sel':''} aria-pressed={part===i} key={t} onClick={()=>move(i)}>{i+1}. {t}</button>)}</div>
<div key={part}>{part===0?<><h2>{b.title}</h2>{b.blocks.map(([title,...paras],i)=><React.Fragment key={title}><h3>{title}</h3>{paras.map(s=><p key={s}>{s}</p>)}{i===0&&(isAI?<AIModel j={a.j}/>:engineering?<Experiment j={a.j}/>:isTest?<Investigate j={a.j}/>:<Explore j={a.j}/>)}</React.Fragment>)}
<a href={b.ref} target="_blank" rel="noopener">Reference documentation ↗</a></>:part===1?<><h2>Follow the example</h2><p>{a.x}</p><p>{a.y}</p><p><strong>{isAI?(a.j===9?'Read-only Git commands · run inside your local checkout.':'Worked example · open Bun lab for executable TypeScript.'):engineering?labels5[a.j]:isTest?labels4[a.j]:['HTTP exchange · read as an example, not a shell command.','Save the code as server.ts, then run the terminal commands described above.','API contract · example requests and responses.','Policy snippet · this assumes an existing session lookup.','Standalone TypeScript · save as timed.ts and run bun run timed.ts.','Browser snippet · requires an existing WebSocket service.','Two separate database clients · run only in disposable practice databases.','PostgreSQL session · this uses the sample table from chapter 3.7.'][a.j]}</strong></p><Code file={a.id+' · Walkthrough'} code={a.c} notes={notes[a.k]}/><p>{a.d}</p><details className="setup"><summary>{a.q}</summary><p>{a.r}</p></details></>:lab}</div>
<div className="row spread nextrow"><button disabled={part===0} onClick={()=>move(part-1)}><ArrowLeft/>Back</button><button className="primary" onClick={()=>part<2?move(part+1):go('practice')}>{part<2?titles[part+1]:'Start assignment'}<ArrowRight/></button></div></>
}

function Lesson({a,go,finish,done}){
const[idx,set]=useStore('chapter1part',0)
if(a.i===2||a.i===3||a.i===4||a.i===5)return <><CourseUnit a={a} go={go}/><hr/><button className="finish" onClick={finish}>{done?<CheckCircle2/>:<Circle/>}{done?'Chapter completed':'Mark chapter complete'}</button></>
return <>{a.k===0?<><div className="row spread"><div className="row"><span className="num">{pad(idx+1)}</span><h2>{deep[idx][0]}</h2></div><select aria-label="Lesson section" value={idx} onChange={e=>set(+e.target.value)}><option hidden value={idx}>Part {idx+1} of 11</option>{deep.map(([s],i)=><option key={i} value={i}>{i+1}. {s}</option>)}</select></div>
<StudyTools key={"tools."+idx} group="variables" index={idx} initial={deep[idx][3]} draftKey={"variables."+idx} useDraft={useStore}/><p>{deep[idx][1]}</p><p>{deep[idx][2]}</p>
<Code key={idx} code={deep[idx][3]} notes={deep[idx][4]} out={deep[idx][5]} file="variables.ts"/>
<div className="tip"><Lightbulb/><div><b>Remember</b><p>{deep[idx][6]}</p></div></div>
<div className="row spread"><button disabled={!idx} onClick={()=>{set(idx-1);window.scrollTo(0,0)}}><ArrowLeft/> Previous part</button>{idx<10?<button className="primary" onClick={()=>{set(idx+1);window.scrollTo(0,0)}}>Next part <ArrowRight/></button>:<button className="primary" onClick={()=>go('practice')}>Try the lab <ArrowRight/></button>}</div>
<h3>Inside this chapter</h3>{deep.map(([s],i)=><button key={s} className={'part '+(i===idx?'sel':'')} onClick={()=>{set(i);window.scrollTo(0,0)}}>{pad(i+1)}　{s}<ChevronRight className="push"/></button>)}
<p><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types">Read the JavaScript guide ↗</a> · <a href="https://www.typescriptlang.org/docs/handbook/2/everyday-types.html">Everyday types ↗</a></p></>:<>
{a.i===1&&<><div className="row"><span className="num">01</span><h2>{["From text to a running program","Installing your first tools","Two files that work together","How types protect your data","Sharing a rule between files","Saving a sensor reading","Changing settings without editing code","Turning code into a command"][a.j]}</h2></div><p><b>In this lesson</b>　{extra[a.j*2][0]} · {extra[a.j*2+1][0]}</p>{a.j===0&&<details className="setup"><summary>First time with Bun? Set up your Ubuntu practice folder</summary><p>Run each shell command separately. If bun --version fails, follow the <a href="https://bun.sh/docs/installation">Bun installation guide</a> before continuing.</p><Code file="Ubuntu terminal" code={'bun --version\nmkdir -p ~/bun-labs/runtime\ncd ~/bun-labs/runtime\nnano reading.ts'} notes={['Confirm that the Bun command is available and print its version.','Make a practice folder inside your home directory. The -p option also creates any missing parents.','Move into this folder before creating a script.','Open the text editor. Paste the second example below, save with Ctrl+O and Enter, then exit with Ctrl+X. Run bun run reading.ts 72.']}/><button onClick={()=>go('lesson',all[0])}><BookOpen/> Review variables and data types</button></details>}</>}{a.i!==1&&<h2>How it works</h2>}<p>{a.x}</p><p>{a.y}</p><Code code={a.c} notes={notes[a.k]} file={a.id+' · Worked example'}/><h3>Follow the example</h3><p>{a.d}</p>{a.i===1&&extra.slice(2*a.j,2*a.j+2).map(([t,x,c,n,o,y],i)=><section className="topic" key={t}><div className="row"><span className="num">{pad(i+2)}</span><h2>{t}</h2></div><p>{x}</p><Video group="bun" index={2*a.j+i}/><Code code={c} notes={n} out={o} file={([1,2].includes(a.j)||a.j===7&&!i)?'Ubuntu terminal':'TypeScript example'}/><div className="tip"><Lightbulb/><div><b>Try this</b><p>{y}</p></div></div></section>)}<button className="primary" onClick={()=>go('practice')}>Try the practice task <ArrowRight/></button></>}
<hr/><button className="finish" onClick={finish}>{done?<CheckCircle2/>:<Circle/>}{done?'Chapter completed':'Mark chapter complete'}</button></>}
const commands=['bun -e \'import {classify} from "./monitor.ts"; console.log(classify(200))\'','bun run cli.ts 220\nLIMIT_MS=250 bun run cli.ts 220','bun run api.ts\n# In a second terminal\ncurl -i "http://127.0.0.1:4101/check?ms=220"','bun test ./monitor.test.ts','bun run batch.ts','bun run explain.ts api\nbun run explain.ts db']
function Practice({a,go}){
const [v,set]=state('72'),[show,reveal]=state(false),[note,write]=useStore(a.id+'note','')
let ok=v.trim()!==''&&Number.isFinite(Number(v)),z=data[a.i]
if(a.i===2||a.i===3||a.i===4||a.i===5)return <CourseUnit a={a} go={go} practice/>
return <>{(!a.k||a.k===8)&&<><h2>Motor temperature simulator</h2><p>The sensor sends text. Predict what happens when the program adds 2 before and after conversion. Try 72, 0, a blank and 78C.</p><label>Sensor input <input value={v} onChange={e=>set(e.target.value)} placeholder="Type a reading"/></label><div className="sim">{[['raw + 2',JSON.stringify(v+2)],['Number(raw) + 2',String(Number(v)+2)],['Valid reading?',ok?'Yes':'No'],['At least 75°C?',ok?(+v>=75?'Warning':'Normal'):'No data']].map(([t,r])=><div key={t}><small>{t}</small><b>{r}</b></div>)}</div><p>{ok?'The first expression joins text. The second adds numbers. The warning compares the original converted reading to 75.':'Blank text can turn into zero and invalid text can produce NaN. Validate the input before using it.'}</p></>}
{a.i===1&&<><h2>{exercises[a.j][0]}</h2><p>{exercises[a.j][1]}</p><Code file={[3,4,5].includes(a.j)?"TypeScript exercise":"Ubuntu terminal"} code={exercises[a.j][2]} notes={exercises[a.j].slice(3,-1)} out={exercises[a.j].at(-1)}/><hr/></>}<h2>Explain it in your words</h2><p>{a.q}</p><textarea placeholder="Write your prediction and reasoning…" value={note} onChange={e=>write(e.target.value)}/><button className="outline" onClick={()=>reveal(!show)}>{show?'Hide':'Compare with'} model answer</button>{show&&<p className="tip">{a.r}</p>}
<h2>Phase project · {z.file}</h2><p>Build a service monitor in one folder. Each phase adds one file. Start with phase 1 and save each file in order. Use Bun in your Ubuntu terminal. The last step uses sample data and a fixed explanation without calling a live AI model.</p><Code code={z.code} file={z.file}/><Code code={commands[a.i]} file="Ubuntu terminal"/><p>Expected result · {['slow for exactly 200 ms.','slow, then ok with the higher limit.','A JSON reply with a slow state. Stop with Ctrl+C.','Two tests pass. Change >= to > temporarily and see which assertion catches it.','slow, ok, unknown.','A warning citing R7 and P2 for api. The db reading is unknown.'][a.i]}</p><button className="primary" onClick={()=>go('test')}>Take chapter test <ArrowRight/></button></>}
function shuffle(x){let y=x.slice();for(let i=y.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[y[i],y[j]]=[y[j],y[i]]}return y}
function Quiz({kind,a,go}){
const isScenarioExam=kind==='exam'&&(a.i===2||a.i===3||a.i===4||a.i===5)
const base=kind+(kind==='exam'?a.i:kind==='final'?'':a.id)
const previousKey=base+((a.i===2||kind==='final')?'-backend-v2':'')
const prior=(kind==='final'||a.i===3)?base+'-testing-v3':previousKey
const previousGen=(kind==='final'||a.i===4)?base+'-engineering-v4':prior
const key=(kind==='final'||a.i===5)?base+'-ai-v5':previousGen
let earlier=null
try{if(key!==base)earlier=JSON.parse(account.values[(kind==='final'?previousGen:base)+'best'])}catch{}
const [attempt,store]=useStore(key+'run',null),[best,score]=useStore(key+'best',0)
const chapters=kind==='test'?[a]:kind==='exam'?all.filter(v=>v.i===a.i):all
const pool=chapters.flatMap(v=>(isScenarioExam?(a.i===5?aiCases:a.i===4?engineeringCases:a.i===3?testCases:cases)[v.j]:bank[v.k]).map(([q,c,b,d,e])=>({q,c,e,opts:[c,b,d],id:v.id})))
const [i,at]=useStore(key+"position",0)
function start(){store({qs:shuffle(pool.map((v,j)=>({j,opts:shuffle(v.opts)}))),ans:{},done:false});at(0)}
let n=pool.length,answered=Object.keys(attempt?.ans||{}).length,correct=attempt?.qs.filter(({j})=>attempt.ans[j]===pool[j].c).length||0,pc=Math.round(correct*100/n)
return <div className="quiz"><div className="row"><span className="num"><Target/></span><h2>{kind==='test'?'Chapter test':kind==='exam'?'Phase '+(a.i+1)+' exam':'Final exam'}</h2></div><p>{n} questions · {chapters.length} chapter{chapters.length>1?'s':''} · Best score {best}%</p>{earlier!=null&&<small>Best score on the previous question set · {earlier}%</small>}
{!attempt?<><p>Choose one answer per question. Review the reasoning after you submit. {isScenarioExam?'This exam uses five new scenarios per chapter. Review the explanation for each decision after submission.':kind==='test'?'You can retry with shuffled questions and answer choices.':'This exam combines chapter questions in a new order.'} Your answers are saved to your account.</p><button className="primary" onClick={start}>Start test <ArrowRight/></button></>:attempt.done?<><h2>{correct} / {n} correct · {pc}%</h2>{isScenarioExam&&<div className="breakdown"><h3>Results by chapter</h3>{chapters.map(v=>{const items=attempt.qs.filter(({j})=>pool[j].id===v.id),hits=items.filter(({j})=>pool[j].c===attempt.ans[j]).length;return <button key={v.id} className="part" onClick={()=>go('lesson',v)}>{v.id} · {v.t}<span className="push">{hits}/{items.length}</span><ChevronRight/></button>})}</div>}<button className="primary" onClick={start}><RotateCcw/>Retry test</button>{attempt.qs.map(({j},k)=>{let q=pool[j],answer=attempt.ans[j];return <div key={j} className={'review '+(answer===q.c?'right':'wrong')}><b>{k+1}. {q.q}</b><p>Your answer · {answer}</p><strong>Correct · {q.c}</strong><p>{q.e}</p><button onClick={()=>go('lesson',all.find(b=>b.id===q.id))}>Review chapter {q.id} <ChevronRight/></button></div>})}</>:<>
<div className="row spread"><b>Question {i+1} of {n}</b><small>{answered} answered</small></div><progress max={n} value={answered}/>
{[attempt.qs[i]].map(({j,opts})=><div key={j}><h3>{pool[j].q}</h3>{opts.map((o,k)=><button key={k} aria-pressed={attempt.ans[j]===o} className={'option '+(attempt.ans[j]===o?'sel':'')} onClick={()=>store({...attempt,ans:{...attempt.ans,[j]:o}})}><b>{'ABC'[k]}</b>{o}</button>)}</div>)}
<div className="row spread"><button disabled={!i} onClick={()=>at(i-1)}><ChevronLeft/>Back</button>{i<n-1?<button className="primary" onClick={()=>at(i+1)}>Next <ArrowRight/></button>:answered<n?<button className="primary" onClick={()=>at(attempt.qs.findIndex(({j})=>!attempt.ans[j]))}>Find unanswered</button>:<button className="primary" onClick={()=>{store({...attempt,done:true});score(Math.max(best,pc))}}>Submit test</button>}</div>
<details><summary>Jump to a question</summary>{attempt.qs.map(({j},k)=><button key={j} className={attempt.ans[j]?'sel':''} onClick={()=>at(k)}>{k+1}</button>)}</details></>}</div>}


import {Panel} from "../Panel"
import {probe} from "../probe"
const paper=steps.flatMap((s,i)=>s.exam.map(q=>({i,q})))
function Stream(){
 const [source,setSource]=state(0)
 const load=React.useMemo(()=>{
  let rows=[]
  return async()=>{
   if(source===0){const res=await fetch("/history");if(!res.ok)throw Error("No history");return res.json()}
   const sample=source===1?await probe("./book.svg"):{at:Date.now(),ms:[0,0,54,850,32][source],status:source===4?503:200}
   rows=[...rows.slice(-29),sample]
   return rows
  }
 },[source])
 return <>
 <div className="row spread pwflex"><h2>Service monitor</h2><select aria-label="Sample source" value={source} onChange={e=>setSource(+e.target.value)}>{['Live · MongoDB history','Live · BunLab icon','Simulate · 54 ms','Simulate · 850 ms','Simulate · HTTP 503'].map((x,i)=><option key={x} value={i}>{x}</option>)}</select></div>
 <Panel key={source} load={load}/>
 <p><strong>{source>1?'Simulated readings.':source===0?'Live server measurements.':'Live browser measurement.'}</strong> {source===0?'Showing the latest 30 samples stored by the Bun server. The other modes are temporary experiments.':source>1?'These fixed examples let you check the rule and advice without affecting a service.':'This page fetches BunLab’s small icon two seconds after each check. The duration includes the network trip and response body.'} Switching sources resets the view. The background collector keeps running.</p>
 <p>Green means OK, gold means slow and red means failed. The dashed line marks 200 ms. P95 is the time at or below which at least 95% of the successful checks in this window finished.</p>
 <h3>Try a short incident</h3><p>Choose 54 ms, then 850 ms, then HTTP 503. Watch how a fast failure still turns red. The bracketed ID points to a similar case in guide.ts. The suggestion is a place to start investigating.</p>
 </>
}
const startCmd=['unzip BunLab-Master.zip','cd BunLab','bun --version','bun install --frozen-lockfile','bun run check','bun test','bun run start']
const startHelp=['Extract the source in a new directory from your download folder. You can also use Extract Here.','Enter the project folder containing package.json.','Check that Bun is installed. The project was verified with Bun 1.5.0.','Install the exact package versions from bun.lock. The first install requires internet.','Run strict TypeScript checking without generating files.','Run the master examples, monitor tests and account lifecycle test. Use a disposable local test database server.','Build the browser bundle and keep the local server running. Use Ctrl+C to stop it.']
function MongoSetup(){
 return <><h3>Start MongoDB first</h3><p>Use a running local MongoDB on port 27017. If you already have one, skip the Docker command. Otherwise, on a trusted single-user computer with Docker, run this once.</p>
 <Code file="Ubuntu terminal" code="docker run -d --name pulsewatch-mongo -p 127.0.0.1:27017:27017 -v pulsewatch-data:/data/db mongo:7" notes={['Start MongoDB on loopback and keep accounts in a named volume. This development database has no database password. Keep it local. If the container already exists and is stopped, use docker start pulsewatch-mongo.']}/>
 <p>The server defaults to <code>mongodb://127.0.0.1:27017/pulsewatch</code>. To use a different database, set MONGODB_URI privately in the server’s .env file. Include a database name. Tests use a separate temporary database on local MongoDB or TEST_MONGODB_URI.</p></>
}
function Accounts({setup}){
 const [file,pick]=state("auth.ts"),snippet=projectFiles[file]
 return <><h2>MongoDB accounts</h2><p>Hosted registration requires the private signup code from your site owner. The instructions below describe running a separate local copy. The same session opens this course. Each local account can view the same monitored service.</p>
 <button className="primary" onClick={setup}>Set up MongoDB and Bun <ArrowRight/></button>
 <h3>Try the account flow</h3>
 <ol><li>After starting the server, open <code>http://127.0.0.1:4310</code>. Use this exact address.</li><li>Choose <strong>New here? Sign up</strong>. Enter an email and confirm a password of 15–128 characters. Registration opens the dashboard automatically.</li><li>Refresh the page. The server checks the session cookie and restores your account.</li><li>Choose <strong>Sign out</strong>. Open <code>/history</code> in the same browser and check that it now asks you to sign in.</li><li>Return to the home page and choose <strong>Sign in</strong> with the same credentials.</li></ol>
 <h3>Where does the data go?</h3><p>MongoDB keeps email addresses and Argon2id password hashes in users. The sessions collection holds a digest of each random session token and an eight-hour deadline. The browser carries the token in an HttpOnly cookie. MongoDB also holds the shared readings and each learner’s private course state.</p>
 <p>The local copy permits open registration. On Render use the private signup code. It does not verify email ownership. Keep the database and server on loopback.</p>
 <h3>Read the account code</h3><div className="row pwflex">{["auth.ts","client.tsx","server.ts","learning.ts","auth.test.ts"].map(f=><button key={f} className={file===f?"sel":""} onClick={()=>pick(f)}>{f}</button>)}</div>
 <Code key={file} file={file} code={snippet.code} notes={snippet.notes}/>
 <h3>Practical assignment</h3><p>Run <code>bun test ./auth.test.ts</code>. Then add a test that signs up with a mixed-case email and tries registering its lowercase version. Expect HTTP 409. Check that a failed login never issues a session cookie.</p></>
}
function StartPulse(){
 return <><h2>Run PulseWatch on Ubuntu</h2><MongoSetup/><h3>Install and launch</h3>
 <p>Start with the working project. Open a terminal in the folder containing the downloaded ZIP. If needed, follow the <a href="https://bun.sh/docs/installation" target="_blank" rel="noopener">Bun installation instructions</a>. Run one line at a time.</p>
 <Code file="Ubuntu terminal" code={startCmd.join('\n')} notes={startHelp}/>
 <h3>See your first measurement</h3><p>Open <code>http://127.0.0.1:4310</code> in your browser. Choose New here? Sign up, enter an email and confirm a password of 15–128 characters. After registration you should see a new bar about every two seconds. This first check targets the server’s own /health route. Open a second terminal for these commands.</p>
 <Code file="Ubuntu terminal" code={'curl -i http://127.0.0.1:4310/health\ncurl http://127.0.0.1:4310/history'} notes={['Expect HTTP 200 and the word ready.','Expect HTTP 401 because curl has no session cookie. Open the history URL in your signed-in browser for the JSON array.']}/>
 <h3>Monitor another local service</h3><p>Stop the server first. Use a fresh project copy for each target so the saved histories stay separate. Replace the example address with a small read-only health endpoint you control. If nothing listens on port 3000, expect a red no-response reading.</p>
 <Code file="Ubuntu terminal" code="TARGET=http://127.0.0.1:3000/health bun run start" notes={['Set the target for this process. The dashboard stays on port 4310.']}/>
 <p>Keep the monitor running while checking the other service. Closing a browser tab leaves the sampler active. Stopping Bun ends collection. This local learning project has no independent alert service to report its own downtime.</p>
 <details className="setup"><summary>Having trouble?</summary><p>If port 4310 is busy, stop your earlier copy. If history is empty, check the terminal and wait for one sample. If the page says disconnected, check /history before blaming the target. Restart after editing source files to rebuild ui.js.</p></details></>
}
function ProjectExam({review}){
 const [answers,select]=useStore('pwExam',{}),[graded,grade]=useStore('pwGraded',false),[best,record]=useStore('pwBest',0)
 const score=paper.filter(({q},i)=>answers[i]===q[4]).length
 return <div className="quiz"><h2>Project test</h2><p>12 questions · Best {best}/12 · {Object.keys(answers).length} answered</p>
 {graded&&<div className="tip"><strong>{score} / 12 correct</strong><p>Review each answer below and revisit any step you missed.</p><button className="outline" onClick={()=>{select({});grade(false)}}>Retry test</button></div>}
 {paper.map(({i,q},n)=><div key={n} className={graded?'review '+(answers[n]===q[4]?'right':'wrong'):''}><h3>{n+1}. {q[0]}</h3>{q.slice(1,4).map((s,x)=><button key={x} aria-pressed={answers[n]===x} className={'option '+(answers[n]===x?'sel':'')} onClick={()=>!graded&&select({...answers,[n]:x})}><b>{'ABC'[x]}</b>{s}</button>)}{graded&&<><strong>Correct · {q[1+q[4]]}</strong><p>{q[5]}</p><button onClick={()=>review(i)}>Review step {i+1}<ArrowRight/></button></>}</div>)}
 {!graded&&<button className="primary" disabled={Object.keys(answers).length!==12} onClick={()=>{grade(true);record(Math.max(best,score));window.scrollTo(0,0)}}>Submit project test</button>}</div>
}
function BuildStep({i,next,test}){
 const s=steps[i], [file,pick]=state(0),filename=s.files[file],snippet=projectFiles[filename]
 const [checks,tick]=useStore('pwChecks'+i,[]),[note,write]=useStore('pwNotes'+i,''),[answer,choose]=useStore('pwQ'+i,-1)
 return <><div className="tag">PHASE {i+1} · {names[i]}</div><h2>{s.title}</h2><StudyTools key={"tools."+i} group="project" index={i} initial={starter(all[[1,7,16,24,33,44][i]])} draftKey={"project."+i} useDraft={useStore}/><p>{s.story}</p><p>{s.detail}</p>
 <h3>Read the source</h3><p>Select a file and then any line. Use the arrows below the code to move through the explanation.</p>
 <div className="row pwflex">{s.files.map((f,n)=><button key={f} className={file===n?'sel':''} aria-pressed={file===n} onClick={()=>pick(n)}>{f}</button>)}</div>
 <Code key={filename} file={filename} code={snippet.code} notes={snippet.notes}/>
 <details className="setup"><summary>Read all {snippet.notes.length} line explanations</summary><ol>{snippet.notes.map((x,k)=><li key={k}>{x}</li>)}</ol></details>
 <h3>Practical assignment</h3><p>{s.task}</p><details className="setup"><summary>Show hint</summary><p>{s.hint}</p></details>
 <p>Run <code>bun run check</code> and <code>bun test</code> after editing. Tick what you verified locally.</p>
 {s.checks.map((c,k)=><label className="checkline" key={k}><input type="checkbox" checked={checks.includes(k)} onChange={()=>tick(checks.includes(k)?checks.filter(x=>x!==k):[...checks,k])}/>{c}</label>)}
 <label>Lab notebook<textarea value={note} onChange={e=>write(e.target.value)} placeholder="What did you change? What did you observe?"/></label><small>Saved to your account</small>
 <h3>Check your understanding</h3><strong>{s.q[0]}</strong>{s.q.slice(1,4).map((x,k)=><button key={k} className={'option '+(answer===k?'sel':'')} onClick={()=>choose(k)}>{x}</button>)}
 {answer!==-1&&<p role="status">{answer===s.q[4]?'Correct. '+s.q[5]:'Try again. '+s.q[5]}</p>}
 <div className="row spread pwflex">{i>0&&<button onClick={()=>next(i-1)}><ArrowLeft/>Previous step</button>}<button className="primary push" onClick={()=>i===5?test():next(i+1)}>{i===5?'Project test':'Next step'}<ArrowRight/></button></div></>
}
function Pulse({go}){
 const [tab,show]=state(location.search==='?accounts'?4:0),[i,change]=useStore('pwStep',0)
 function open(x){show(x);window.scrollTo(0,0)}
 function review(n){change(n);open(2)}
 return <main><div className="hero"><div className="heroText"><div className="tag"><Layers/>ALL SIX PHASES　/　CAPSTONE</div><h1>PulseWatch</h1><div className="sub">Build a real-time service monitor with Bun, TypeScript, MongoDB and React.</div></div><svg className="cubes" viewBox="0 0 330 200" aria-hidden="true"><g stroke="#35ac89" strokeOpacity=".28">{Array.from({length:8},(_,n)=><path key={n} d={'M30 '+(33+19*n)+'h280 M'+(35+38*n)+' 25v150'}/>)}</g><path d="M20 109 H76 L94 80 117 151 151 25 184 166 213 80 236 109H308" fill="none" stroke="#109a73" strokeWidth="6" strokeLinejoin="round"/><circle cx="307" cy="109" r="10" fill="#fac451" stroke="#116d59" strokeWidth="3"/></svg></div>
 <div className="tabs pwflex">{['Monitor','Setup','Build','Test','Accounts'].map((s,n)=><button key={s} className={tab===n?'chosen':''} onClick={()=>open(n)}>{s}</button>)}</div>
 <div className="reading"><a className="labsLink" href="/#dashboard">Open the live MongoDB dashboard <ArrowRight/></a>
 {tab===4?<Accounts setup={()=>open(1)}/>:tab===0?<Stream/>:tab===1?<StartPulse/>:tab===2?<><label>Build step <select className="pwselect" value={i} onChange={e=>review(+e.target.value)}>{steps.map((s,n)=><option key={n} value={n}>{n+1} · {s.title}</option>)}</select></label><BuildStep key={i} i={i} next={review} test={()=>open(3)}/></>:<ProjectExam review={review}/>}
 {tab<2&&<><h3>Build in six steps</h3>{steps.map((s,n)=><button className="part" key={n} onClick={()=>review(n)}><span className="num">{n+1}</span>{s.title}<ChevronRight className="push"/></button>)}<button className="primary" style={{marginTop:24}} onClick={()=>open(tab+1)}>{tab===0?'Set up locally':'Open build guide'}<ArrowRight/></button></>}</div>
 <footer><button onClick={()=>go('lesson')}><ArrowLeft/>Return to course</button></footer></main>
}

function App(){
const [view,set]=useStore('view',{mode:'lesson',k:0}),a=all[view.k],mode=view.mode,exam=['exam','final'].includes(mode)
const [done,mark]=useStore('done',[]),[stars,star]=useStore('stars',[]),[dark,theme]=useStore('dark',false)
const [open,expand]=state(mode==='project'?-1:a.i),[drawer,menu]=state(false),[modal,show]=state(''),[term,search]=state('')
const toggle=(l,x)=>l.includes(x)?l.filter(y=>y!==x):[...l,x]
function go(mode,b=a){set({mode,k:b.k});expand(mode==='project'?-1:b.i);menu(false);show('');window.scrollTo(0,0)}
useEffect(()=>{function jump(){if(location.hash==='#project'){go('project');history.replaceState(null,'',location.pathname+location.search)}else if(['#phase-3','#phase-4','#phase-5','#phase-6'].includes(location.hash)){go('lesson',all[location.hash==='#phase-6'?42:location.hash==='#phase-5'?32:location.hash==='#phase-4'?24:16]);history.replaceState(null,'',location.pathname+location.search)}}jump();window.addEventListener('hashchange',jump);return()=>window.removeEventListener('hashchange',jump)},[])
function find(x){search('');show(x)}
useEffect(()=>{function key(e){if(e.key==='Escape'){show('');menu(false)}if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();find('Search lessons')}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
useEffect(()=>{document.title=(mode==='project'?'PulseWatch':exam?'Exam':a.t)+' · BunLab'},[view])
return <div className={dark?'shell dark':'shell'}>
{drawer&&<div className="shade" onClick={()=>menu(false)}/>}
<aside className={drawer?'opened':''}><div className="brand"><img width="36" height="36" src="./book.svg"/>BunLab<button className="push mobile" aria-label="Close menu" onClick={()=>menu(false)}><X/></button></div>
<div className="side"><div className="progress"><div className="row spread"><strong>Course progress</strong><b>{Math.round(done.length/52*100)}%</b></div><progress value={done.length} max="52"/><small>{done.length} of 52 chapters complete</small></div>
<button className={'phase '+(mode==='project'?'current sel':'')} onClick={()=>go('project')}><span><Terminal/></span>PulseWatch project<ChevronRight className="push"/></button><a className="labsLink" href="/#dashboard">Dashboard &amp; sign out <ArrowRight/></a><div className="caps">COURSE CONTENT</div>
{data.map((p,i)=><div key={i}><button className={'phase '+(open===i?'current':'')} aria-expanded={open===i} onClick={()=>expand(open===i?-1:i)}><span>{pad(i+1)}</span>{names[i]}{open===i?<ChevronDown className="push"/>:<ChevronRight className="push"/>}</button>
{open===i&&<div className="chapters">{all.filter(b=>b.i===i).map(b=><button key={b.id} className={a===b&&!exam&&mode!=='project'?'sel':''} onClick={()=>go('lesson',b)}>{done.includes(b.id)?<CheckCircle2/>:a===b&&!exam&&mode!=='project'?<span className="dot"/>:<Circle/>}{b.t}</button>)}<button className={mode==='exam'&&a.i===i?'sel':''} onClick={()=>go('exam',all.find(b=>b.i===i))}><ClipboardCheck/>Phase {i+1} exam</button></div>}</div>)}
<button className="phase capstone" onClick={()=>go('final')}><GraduationCap/>Final exam<ChevronRight className="push"/></button></div>
<button className="saved" onClick={()=>find('Saved chapters')}><Bookmark/>Saved chapters<span className="push">{stars.length}</span></button></aside>
<div className="page"><header><button className="mobile" onClick={()=>menu(true)} aria-label="Open course menu"><Menu/></button><span className="crumb"><BookOpen/>Course<ChevronRight/>{mode==='project'?'Capstone':'Phase '+(a.i+1)}<ChevronRight/></span><strong>{mode==='project'?'PulseWatch':exam?(mode==='exam'?'Phase exam':'Final exam'):'Chapter '+(a.j+1)}</strong>
<button className="search push" aria-label="Search lessons" onClick={()=>find('Search lessons')}><Search/><span>Search lessons</span><kbd>Ctrl K</kbd></button>
<Fullscreen/><button className="round" onClick={()=>theme(!dark)} aria-label="Toggle theme">{dark?<Sun/>:<Moon/>}</button><Sync/></header>
{mode==='project'?<Pulse go={go}/>:<main><div className="hero"><div className="heroText"><div className="tag"><Layers/> {mode==='final'?'ALL SIX PHASES':'PHASE '+pad(a.i+1)+(exam?'':'　 /　 CHAPTER '+pad(a.j+1))}</div><h1>{exam?(mode==='exam'?names[a.i]:'Engineering final exam'):a.k?a.t:'Variables & data types'}</h1><div className="sub">{exam?'Test your knowledge and review every answer.':a.i===5?'AI engineering · 3 parts · 1 lab · 5 questions':a.i===4?'Advanced engineering · 3 parts · 1 lab · 5 questions':a.i===3?'Testing & debugging · 3 parts · 1 lab · 5 questions':a.i===2?'Backend development · 3 parts · 1 lab · 5 questions':a.k?data[a.i].name:'Learn how programs store, use and update information.'}</div></div><Cubes/></div>
{!exam&&<div className="tabs">{[['lesson',BookOpen,'Lesson'],['master',GraduationCap,'Master'],['practice',CodeXml,'Practice'],['test',ClipboardCheck,'Chapter test']].map(([id,Icon,label])=><button key={id} className={mode===id?'chosen':''} onClick={()=>go(id)}><Icon/>{label}</button>)}<button className="push" aria-label="Save chapter" aria-pressed={stars.includes(a.id)} onClick={()=>star(toggle(stars,a.id))}><Bookmark fill={stars.includes(a.id)?'currentColor':'none'}/></button></div>}
<div className="reading" key={a.id+mode}>{!exam&&mode!=="test"&&!(mode==="lesson"&&a.k===0)&&<StudyTools index={a.k} initial={starter(a)} draftKey={a.id} useDraft={useStore}/>}{mode==='lesson'?<Lesson a={a} go={go} finish={()=>mark(toggle(done,a.id))} done={done.includes(a.id)}/>:mode==='master'?<Master a={a} go={go}/>:mode==='practice'?<Practice a={a} go={go}/>:<Quiz a={a} kind={mode} go={go}/>}</div>
<footer>{exam?<button onClick={()=>go('lesson')}><ArrowLeft/> Return to course</button>:<>{a.k>0&&<button onClick={()=>go('lesson',all[a.k-1])}><ArrowLeft/> Previous chapter</button>}<button className="push" onClick={()=>all[a.k+1]?.i===a.i?go(mode==='master'?'master':'lesson',all[a.k+1]):go('exam')}>{all[a.k+1]?.i===a.i?'Next chapter':'Phase exam'}<ArrowRight/></button></>}</footer></main>}</div>
{modal&&<div className="overlay" onClick={()=>show('')}><section role="dialog" aria-label={modal} onClick={e=>e.stopPropagation()}><div className="row spread"><h2>{modal}</h2><button aria-label="Close" onClick={()=>show('')}><X/></button></div><input autoFocus type="search" value={term} placeholder="Find a chapter or concept" onChange={e=>search(e.target.value)}/>{(()=>{const hits=all.filter(b=>(modal!=='Saved chapters'||stars.includes(b.id))&&[b.t,JSON.stringify(master[b.k]),b.x,b.y,b.c,b.d,b.q,b.r,...(!b.k?deep.flat(2):[]),b.i===2?JSON.stringify(backend[b.j]):b.i===3?JSON.stringify(testing[b.j]):b.i===5?JSON.stringify(ai[b.j]):b.i===4?JSON.stringify(advanced[b.j]):""].join(' ').toLowerCase().includes(term.trim().toLowerCase()));return hits.length?hits.map(b=><button key={b.id} className="part" onClick={()=>go('lesson',b)}>{b.id}　{b.t}<ChevronRight className="push"/></button>):<p>{modal==='Saved chapters'&&!stars.length?'Use the bookmark icon to save your first chapter.':'No matching chapters.'}</p>})()}</section></div>}</div>}
createRoot(document.getElementById('app')).render(<App/>)
