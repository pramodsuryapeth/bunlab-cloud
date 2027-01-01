import ai from "./course/ai.json"
import aiCases from "./course/aiCases.json"
import advanced from "./course/advanced.json"
import engineeringCases from "./course/advancedCases.json"
import workspaceDemo from "./course/workspaceDemo.json"
import testing from "./course/testing.json"
import testCases from "./course/testingCases.json"
import backend from "./course/backend.json"
import cases from "./course/cases.json"
import exercises from "./course/exercises.js"
import data from "./course/data.json"
import bank from "./course/bank.json"
import notes from "./course/notes.json"
import extra from "./course/p2.json"
import deep from "./course/deep.js"
import steps from "./course/pulse/steps"
import projectFiles from "./course/pulse/files.json"
import master from "./course/master.json"
const pack={ai,aiCases,advanced,engineeringCases,workspaceDemo,testing,testCases,backend,cases,exercises,data,bank,notes,extra,deep,steps,projectFiles,master}
if (pack.data.flatMap(p=>p.items).length!==master.length || master.length!==52) throw Error("Missing master content")
await Bun.write("catalog.json",JSON.stringify(pack))

// Bundle the compiler separately so lessons load without downloading the playground.
const libs=new Map()
async function include(name){
  if(libs.has(name))return
  const text=await Bun.file('node_modules/typescript/lib/lib.'+name+'.d.ts').text()
  libs.set(name,text)
  for(const ref of text.matchAll(/<reference lib="([^"]+)"/g))await include(ref[1])
}
await include('es2022')
const compiler=await Bun.build({entrypoints:['course/compiler.js'],target:'browser',minify:true,format:'iife'})
if(!compiler.success) throw new AggregateError(compiler.logs,'Compiler bundle failed')
await Bun.write('public/compiler.js','const standardLibrary='+JSON.stringify([...libs.values()].join('\n'))+';\n'+await compiler.outputs[0].text())
await Bun.write('public/tools.css',Bun.file('course/tools.css'))
await Bun.write('public/compiler.js.gz',Bun.gzipSync(await Bun.file('public/compiler.js').bytes()))
