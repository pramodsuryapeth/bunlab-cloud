import {test,expect} from "bun:test"
import lessons from "./data.json"
import parts from "./deep"
import extra from "./p2.json"
import steps from "./pulse/steps"
import videos from "./videos.json"
import {starter} from "./starters"

test("every chapter and project step has a direct video reference",()=>{
  const chapters=lessons.flatMap(p=>p.items)
  const groups={chapters,variables:parts,bun:extra,project:steps}
  for(const [name,items] of Object.entries(groups)){
    expect(videos[name]).toHaveLength(items.length)
    for(const [id,title,channel] of videos[name]){
      expect(id).toMatch(/^[a-zA-Z0-9_-]{11}$/)
      expect(title.trim().length).toBeGreaterThan(0)
      expect(channel.trim().length).toBeGreaterThan(0)
    }
  }
  chapters.forEach((a,k)=>expect(starter({...a,k})).toContain("console.log"))
})
