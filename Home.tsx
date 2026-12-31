import { Fullscreen } from "./Fullscreen"
import React from "react"
import { ArrowRight, ArrowDown, Braces, Boxes, Server, Bug, Cpu, BrainCircuit, Plus, Activity, BookOpen, FlaskConical, Layers3 } from "lucide-react"
import { Artwork } from "./Artwork"

export const phases = [
  [Braces,"Programming fundamentals","Start with variables, types and functions. Use arrays to calculate an average response time and handle missing readings."],
  [Boxes,"Bun & TypeScript","Run your first TypeScript file, add packages and read data safely. Learn where type checking ends and runtime checks begin."],
  [Server,"Backend development","Build HTTP routes, understand status codes and use MongoDB indexes to store and retrieve readings."],
  [Bug,"Testing & debugging","Reproduce a failure, isolate its cause and write a regression test. Practice with timeouts and real database queries."],
  [Cpu,"Advanced software engineering","Explore the event loop, workers, queues and state machines. Decide what to do when work arrives faster than you can process it."],
  [BrainCircuit,"AI engineering","Learn how models rank answers, retrieve useful context and evaluate quality. Check a suggested diagnosis against the evidence."]
] as const

export function Brand(){return <a className="brand" href="/"><img src="/book.svg" alt="" width="39" height="39"/>BunLab</a>}
export function Footer(){return <footer><Brand/><span>Owned by <b>Pramod Suryapeth</b></span><span>© {new Date().getFullYear()} BunLab. All rights reserved.</span></footer>}
export function Home({account}:{account:string}){
  const start=account?"/course":"#signup"
  return <>
    <header><nav><Brand/><div className="links"><a href="#curriculum">Curriculum</a><a href="#project">Final project</a></div>
      <Fullscreen/><a href={account?"#dashboard":"#signin"}>{account?"Dashboard":"Sign in"}</a>
      <a className="btn small" href={start}>{account?"Open course":"Sign up"} <ArrowRight size={17}/></a></nav></header>
    <main>
      <div className="hero">
        <div><div className="kicker"><span/> Hands-on developer course</div>
          <h1>Learn Bun &amp;<br/><em>TypeScript.</em></h1>
          <p>Go from your first variable to a working service monitor. Learn with simple explanations, line-by-line examples and practical coding labs.</p>
          <div className="actions"><a className="btn" href={start}>{account?"Continue learning":"Start learning"} <ArrowRight size={19}/></a><a href="#curriculum">View curriculum <ArrowDown size={17}/></a></div>
        </div>
        <Artwork/>
      </div>
      <div className="facts">{([[Layers3,6,"phases"],[BookOpen,52,"chapters"],[FlaskConical,52,"master labs"],[Activity,1,"final project"]] as const).map(([Icon,num,label])=><div key={label}><Icon/><b>{num}</b> {label}</div>)}</div>
      <section id="curriculum"><div className="kicker">Curriculum</div><h2>Six phases, step by step.</h2>
        <p>Each chapter includes an assignment and a test. Take a phase exam before moving on, then try the 244-question final.</p>
        {phases.map(([Icon,name,detail],i)=><details key={name}><summary><span className="badge"><Icon size={22}/></span><small>Phase 0{i+1}</small><b>{name}</b><span>{i<4?8:10} chapters</span><Plus size={21}/></summary><p>{detail}</p></details>)}
      </section>
      <section id="project"><div className="kicker"><Activity/> Final project</div><h2>Build PulseWatch.</h2><p>Measure how fast a service responds, save each check in MongoDB and plot the results in React. Test a slow response and use the evidence to explain what happened.</p><a className="btn" href={start}>{account?"Open course":"Join BunLab"} <ArrowRight size={18}/></a></section>
    </main><Footer/>
  </>
}
