import React, { useState, useEffect } from "react"
import { createRoot } from "react-dom/client"
import { Panel } from "./Panel"
import type { Reading } from "./rules"
async function historyRows(): Promise<Reading[]> {
  const res = await fetch("/history",{signal:AbortSignal.timeout(15000)})
  if (res.status===401) window.location.reload()
  if (!res.ok) throw Error("History unavailable")
  return await res.json()
}
import { Brand, Footer, Home } from "./Home"
import { Artwork } from "./Artwork"
import { ArrowRight, ArrowLeft, Check, Eye, EyeOff, Mail, LockKeyhole, Ticket, MailCheck, Circle } from "lucide-react"
import { strong, passwordRules } from "./password"

async function request(path:string,fields?:Record<string,string>){
  const res=await fetch(path,fields?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields)}:{})
  if(path==="/session"&&res.status===401) return {message:""}
  const body=await res.json().catch(()=>({message:"Service unavailable. Try again later."}))
  if(!res.ok) throw Error(body.message)
  return body
}
function Password({confirm=false,signup,change}:{confirm?:boolean,signup:boolean,change?:(p:string)=>void}){
  const [show,toggle]=useState(false)
  const name=confirm?"confirm":"password"
  return <div><label htmlFor={name}>{confirm?"Confirm password":"Password"}</label>
    <div className="field"><LockKeyhole/><input id={name} name={name} type={show?"text":"password"} required autoComplete={signup?"new-password":"current-password"} maxLength={256} placeholder={confirm?"Repeat your password":signup?"Create a password":"Enter your password"} onChange={e=>change?.(e.target.value)}/>
    <button type="button" aria-label={(show?"Hide ":"Show ")+(confirm?"confirmation":"password")} onClick={()=>toggle(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></div>
}

function Access({signup,login}:{signup:boolean,login:(email:string)=>void}){
  const [password,change]=useState("")
  const [email,setEmail]=useState("")
  const [challenge,start]=useState("")
  const [busy,wait]=useState(false)
  const [error,warn]=useState("")
  const [seconds,count]=useState(0)
  const [notice,notify]=useState("")
  useEffect(()=>{
    if(!seconds) return
    const t=setTimeout(()=>count(seconds-1),1000)
    return ()=>clearTimeout(t)
  },[seconds])
  async function send(path:string,fields:Record<string,string>){
    if(busy) return
    wait(true);warn("");notify("")
    try{
      const result=await request(path,fields)
      if(result.challenge){
        setEmail(fields.email);start(result.challenge);count(60);change("")
        if(path==="/resend") notify("New code sent. Use the latest email.")
      }else login(result.message)
    }catch(e){warn(e instanceof Error?e.message:"Please try again.")}
    finally{wait(false)}
  }
  function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    const fields=new FormData(e.currentTarget)
    const get=(k:string)=>String(fields.get(k)??"")
    if(challenge) return void send("/verify",{email,challenge,code:get("code")})
    if(signup&&!strong(get("password")))return warn("Meet all five password requirements.")
    if(signup&&get("password")!==get("confirm"))return warn("Passwords don’t match.")
    void send(signup?"/signup":"/signin",{email:get("email").trim(),password:get("password"),invite:get("invite")})
  }
  const title=challenge?"Check your email":signup?"Create your account":"Welcome back"
  return <><nav><Brand/><a href="/"><ArrowLeft size={16}/> Back to course</a></nav>
    <main className="access"><aside><Artwork/><h2>Learn by building.</h2><p>6 phases · 52 labs · 1 real project</p></aside>
    <form onSubmit={submit} key={challenge||title}>
      {challenge?<MailCheck color="#08765c" size={36}/>:<div className="kicker">{signup?"Student signup":"Student sign in"}</div>}
      <h2>{title}</h2>
      <p>{challenge?<>Enter the six-digit code sent to <b>{email}</b>. It expires in 10 minutes.</>:signup?"Join BunLab with your invitation from Pramod Suryapeth.":"Sign in to pick up where you left off."}</p>
      <fieldset disabled={busy}>
        {challenge?<><label htmlFor="code">Verification code</label><input className="otp" id="code" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" placeholder="000000" autoFocus/></>:<>
          <label htmlFor="email">Email address</label><div className="field"><Mail/><input name="email" id="email" type="email" autoComplete="username" defaultValue={email} maxLength={254} required placeholder="you@example.com"/></div>
          <Password signup={signup} change={change}/>
          {signup&&<>
            <div className="rules">{passwordRules.map(({label,test})=><span key={label} className={test(password)?"met":""}>{test(password)?<Check size={14}/>:<Circle size={10}/>} {label}</span>)}</div>
            <Password signup confirm/>
            <label htmlFor="invite">Invitation code</label><div className="field"><Ticket/><input id="invite" name="invite" type="password" autoComplete="off" placeholder="Code from the course owner"/></div>
          </>}
        </>}
        {error&&<div role="alert">{error}</div>}{notice&&<div role="status">{notice}</div>}
        <button className="btn" type="submit">{busy?"Please wait…":challenge?"Verify and join":signup?"Send verification code":"Sign in"}<ArrowRight size={18}/></button>
        {challenge?<div className="switch"><button type="button" disabled={seconds>0} onClick={()=>send("/resend",{email,challenge})}>{seconds?"Resend in "+seconds+"s":"Resend code"}</button> · <button type="button" onClick={()=>{start("");warn("");notify("")}}>Edit details</button></div>:
        <div className="switch">{signup?"Already a member? ":"New to BunLab? "}<a href={signup?"#signin":"#signup"}>{signup?"Sign in":"Create an account"}</a></div>}
      </fieldset>
    </form></main><Footer/></>
}

function App(){
  const [account,set]=useState("")
  const [hash,go]=useState(location.hash)
  const [error,warn]=useState("")
  const [ready,checked]=useState(false)
  useEffect(()=>{
    function sync(){go(location.hash); if(!["#curriculum","#project"].includes(location.hash)) window.scrollTo(0,0)}
    window.addEventListener("hashchange",sync)
    request("/session").then(r=>set(r.message)).catch(()=>{}).finally(()=>checked(true))
    return ()=>window.removeEventListener("hashchange",sync)
  },[])
  function login(email:string){set(email);location.hash="dashboard"}
  if(account&&["#dashboard","#signin","#signup"].includes(hash)) return <>
    <nav><Brand/><button onClick={async()=>{try{await request("/signout",{});set("");location.hash=""}catch{warn("Unable to sign out. Please retry.")}}}>Sign out</button></nav>
    <main className="dashboard"><div className="kicker">Student dashboard</div><h2>Your classroom</h2><p>{account}</p>
    <a className="btn" href="/course">Open BunLab <ArrowRight size={18}/></a>
    {error&&<p role="alert">{error}</p>}<h2>PulseWatch</h2><Panel load={historyRows}/><p>Shared monitor · Green is OK, gold is slow and red means failed.</p></main><Footer/></>
  if(hash==="#signin"||hash==="#signup"||hash==="#dashboard") return ready?<Access key={hash} signup={hash==="#signup"} login={login}/>:<main>Checking session…</main>
  return <Home account={account}/>
}
createRoot(document.getElementById("root")!).render(<App/>)
