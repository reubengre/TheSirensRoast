// Run with node tests/routes.js. Use the real simulation without a renderer.
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.join(__dirname,'..','game')
const source = fs.readFileSync(path.join(root,'index.html'),'utf8')
const scripts = [...source.matchAll(/src="(\w+\.js)/g)].map(([,file])=>{
 const code=fs.readFileSync(path.join(root,file),'utf8')
 return file==='game.js'?code.slice(0,code.indexOf('onkeydown=')):code
})
function verify(){
 storySave();migrateRoad();travel(3)
 const go=(target,max=425)=>{
  goal={x:target.x,y:target.y}
  for(let tick=0;tick<max&&goal;tick++)step(1/45,{})
  const a=self()
  assert.ok(!goal&&dist(a,target)<12,'Stalled at '+[a.x,a.y]+' trying to reach '+[target.x,target.y])
 }
 function stand(p){
  assert(!blocked(p.x,p.y),'Blocked '+JSON.stringify(p))
  self().x=p.x;self().y=p.y
  self().immune=Infinity
  frontier()
 }
 assert.equal(walls.filter(w=>w.type!=='cliff').length,5*yards.length)
 for(const p of yards){
  const start={x:p.x,y:p.road}
  stand(start)
  assert(clearPath(start,p.center),'Closed gate '+p.name)
  assert(blocked(p.left,p.y-65)&&blocked(p.right-10,p.y-65)&&blocked(p.x,p.top),'Missing barrier '+p.name)
  go(p.center)
  if(p.site!=null)go(sites[p.site])
  if(p.site!=null||p.annex!=null)go(p.task)
  go(start)
  // A click from behind the enclosure must navigate through its gate.
  stand({x:p.x-45,y:p.top-42})
  go(p.center)
 }
 for(const p of towns){
  for(const door of p.entries){
   stand(p.arrival);go(door)
   interact(self());assert.equal(s.building,door.entry)
   assert.equal(s.place,p.id)
   leaveTown()
   assert(wild()&&dist(self(),door)<45)
  }
  stand({x:p.left-10,y:roadY(3,p.left)})
  go(p.arrival,550);go({x:p.left+p.w+10,y:roadY(3,p.left+p.w)},550)
 }
 for(const b of bridges){
  stand({x:waterX(b.i,b.y-78)-188,y:b.y-78})
  go({x:waterX(b.i,b.y+110)+184,y:b.y+110})
 }
 console.log('Walked through',yards.length,'gates,',towns.length,'towns,',towns.flatMap(p=>p.entries).length,'doorways and',bridges.length,'bridges.')
}
const env = {assert,console,performance,localStorage:{},window:{addEventListener(){}},
 document:{querySelector:()=>({getContext:()=>({})})},matchMedia:()=>({matches:false})}
vm.runInNewContext(scripts.join('\n')+'\n('+verify.toString()+')()',env)
