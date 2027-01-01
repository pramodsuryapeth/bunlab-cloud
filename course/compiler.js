// One worker per run. Only QuickJS evaluates student JavaScript.
import ts from 'typescript'
import variant from '@jitl/quickjs-singlefile-browser-release-sync'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import { TraceMap, originalPositionFor } from '@jridgewell/trace-mapping'

const hints={
  1005:'Look just before the marker for a missing comma, bracket or quote.',
  1128:'Check for an extra closing brace or a missing opening brace.',
  2304:'Check the spelling and capital letters. Declare this name before using it.',
  2322:'The value and its declared type disagree. Check whether you meant a number, a string or another type.',
  2339:'Check the property name and the type of the value before the dot.',
  2345:'Compare the argument you passed with the type the function expects.',
  2365:'Check both sides of the operator. Convert text to a number before doing math.',
  2451:'Use a different name or update your original variable instead of declaring it again.',
  2540:'This property is read-only. Create a new object with the updated value.',
  2554:'Count the required parameters and compare them with the values you supplied.',
  2588:'Constants cannot be reassigned. Use let if the value must change.',
  7006:'Add a type after the parameter name, for example ms: number.',
  18048:'Check for undefined before using the value.'
}
const unsupported='This example needs a local runtime. Run Bun, package imports, files, network requests and timers on your computer.'
function compile(source){
  const options={strict:true,noLib:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,
    moduleDetection:ts.ModuleDetectionKind.Force,sourceMap:true,skipLibCheck:true}
  const files={'main.ts':source,'library.d.ts':standardLibrary+'\ndeclare const console: { log(...args:unknown[]):void; warn(...args:unknown[]):void; error(...args:unknown[]):void };'}
  const out={}
  const host={
    getSourceFile:(name,target)=>Object.hasOwn(files,name)?ts.createSourceFile(name,files[name],target):undefined,
    getDefaultLibFileName:()=> 'library.d.ts',writeFile:(name,text)=>out[name]=text,
    getCurrentDirectory:()=>'',getDirectories:()=>[],fileExists:name=>Object.hasOwn(files,name),
    readFile:name=>files[name],getCanonicalFileName:name=>name,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n'
  }
  const program=ts.createProgram(Object.keys(files),options,host)
  const file=program.getSourceFile('main.ts')
  const syntax=program.getSyntacticDiagnostics(file)
  const errors=syntax.length?syntax:program.getSemanticDiagnostics(file)
  if(errors.length)return {errors:errors.slice(0,8).map(e=>{
    const p=file.getLineAndCharacterOfPosition(e.start??0)
    const message=ts.flattenDiagnosticMessageText(e.messageText,' ')
    const hint=/\b(Bun|fetch|require|process|document|window|setTimeout|setInterval|WebSocket)\b|Cannot find module/.test(message)?unsupported:hints[e.code]||'Start with the first error. Check this line and the one above it, then run again.'
    return {line:p.line+1,column:p.character+1,message:'TS'+e.code+' · '+message,hint}
  })}
  program.emit()
  return {js:out['main.js'].replace(/^export \{\};?$/gm,''),map:new TraceMap(out['main.js.map'])}
}

async function execute(js,map){
  const engine=await newQuickJSWASMModuleFromVariant(variant)
  const vm=engine.newContext()
  const logs=[]
  try{
    const until=Date.now()+1800
    vm.runtime.setMemoryLimit(24*1024*1024)
    vm.runtime.setMaxStackSize(512*1024)
    vm.runtime.setInterruptHandler(()=>Date.now()>until)
    const send=vm.newFunction('__print',value=>{
      if(logs.length<80)logs.push(vm.getString(value).slice(0,1200))
      else if(logs.length===80)logs.push('Output truncated.')
    })
    vm.setProp(vm.global,'__print',send)
    send.dispose()
    const setup=vm.evalCode(`
      const console=(()=>{
        function format(x){
          if(typeof x==='string')return x
          if(typeof x==='bigint')return x+'n'
          if(x===null || typeof x!=='object' || x instanceof Error)return String(x)
          try{return JSON.stringify(x)}catch{return String(x)}
        }
        const log=(...xs)=>__print(xs.map(format).join(' ').slice(0,1200))
        return {log,warn:log,error:log}
      })()
    `)
    vm.unwrapResult(setup).dispose()
    const result=vm.evalCode('(async()=>{\n'+js+'\n})()','exercise.js')
    let failure
    if(result.error){
      failure=vm.dump(result.error);result.error.dispose()
    }else{
      const promise=result.value
      try{
        while(vm.runtime.hasPendingJob()){
          if(Date.now()>until)throw Error('interrupted')
          vm.unwrapResult(vm.runtime.executePendingJobs(100))
        }
        const settled=vm.getPromiseState(promise)
        if(settled.type==='rejected'){failure=vm.dump(settled.error)??'Error';settled.error.dispose()}
        else if(settled.type==='fulfilled')settled.value.dispose()
        else throw Error('Promise never finished. Check where you resolve it.')
      }finally{promise.dispose()}
    }
    if(failure!==undefined){
      const match=/exercise\.js:(\d+)(?::(\d+))?/.exec(failure?.stack||'')
      const pos=match&&+match[1]>1?originalPositionFor(map,{line:+match[1]-1,column:Math.max(0,Number(match[2]||1)-1)}):null
      const message=String(failure?.message??failure).slice(0,500)
      return {logs,errors:[{line:pos?.line,column:(pos?.column??0)+1,message,hint:/interrupt/.test(message)?'Time limit reached. Check that each loop can stop.':/undefined|null/.test(message)?'Check whether the value exists before reading its properties.':'Print the inputs with console.log and check which value caused this error.'}]}
    }
    return {logs}
  }finally{vm.dispose()}
}
self.onmessage=async({data})=>{
  try{
    const result=compile(data)
    if(result.errors)return self.postMessage(result)
    self.postMessage({running:true})
    self.postMessage(await execute(result.js,result.map))
  }catch(e){
    self.postMessage({errors:[{message:String(e.message).slice(0,300),hint:'Check for a loop that never stops, deep recursion or an oversized input.'}]})
  }
}
