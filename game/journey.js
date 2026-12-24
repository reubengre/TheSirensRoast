// The courier trail is a real stretch of the fourth eastbound coffee road.
const onRoad=(x,dy=0,r=3)=>safePoint({x,y:roadY(r,x)+dy})
const startRoad=onRoad(9620)
const village=towns[0].arrival,capital=towns[1].arrival
const destinations=[
 {...village,name:'Pike End',place:3},
 {...capital,name:'Starfall',place:3},
 ...[27,28,35,36].map((id,i)=>({...sites[id],name:['Arabica Inn','Frost Inn','Cinder Inn','Moonmilk Inn'][i],place:3}))
]
const storyStops=[
 {...onRoad(9805,20),kind:'Gwen',who:2,stage:0},
 {...onRoad(10810),kind:'Silver cup',stage:1},
 {...onRoad(13520),kind:'Duy',who:1,stage:4},
 {...onRoad(13920,66),kind:'Red valve',valve:1,stage:5},
 {...onRoad(14330,-68),kind:'Red valve',valve:2,stage:5},
 {...onRoad(14900),kind:'Speaking pipe',stage:6},
 {...onRoad(18949),kind:'Damien',who:3,stage:7}
]
const chapters=[
 'Speak to Gwen by the wagon','Recover Nell’s silver cup','Enter Pike End','Give the cup to Shon',
 'Find Duy on the east road','Shut both red valves','Listen at the speaking pipe',
 'Find Damien at Starfall','Enter the Guild castle','Break the twelve seals'
]
function migrateRoad(){
 if(s.journey!=null)return
 // Keep old campaigns, but give saves with no story progress the new opening.
 const progressed=s.started&&(s.place===1||s.place===2||s.seal>0||s.room>0||s.books.length>0)
 s.journey=progressed?9:0
 s.valves=0;s.waypoints=[];s.track=null;s.building=3
 s.mapVersion=3
 if(!progressed){s.place=3;s.wx=startRoad.x;s.wy=startRoad.y}
 else{
  if(s.place===1||s.place===2||s.seal||s.room)s.waypoints.push(1)
  if(s.place===0)s.waypoints.push(0)
  if(s.place<2){
   const p=towns[s.place].arrival
   s.wx=p.x;s.wy=p.y;s.place=3
  }
 }
}
function discover(i){
 if(!s.waypoints.includes(i)){
  s.waypoints.push(i);s.lastStop=i
  soundAt(21,self(),.47);toast('Waypoint lit  •  '+destinations[i].name)
  save()
 }
}
function fastTravel(i){
 if(!leader()||!s.waypoints.includes(i))return toast('Reach this waypoint on foot first')
 let dest=destinations[i]
 if(!dest)return
 s.track=null
 if(dest.place===3){s.wx=dest.x;s.wy=dest.y+30}
 s.lastStop=i
 travel(dest.place)
}
function leaveTown(){
 const p=towns[s.place].entries[s.building]
 s.wx=p.x;s.wy=p.y+12
 travel(3)
}
function rescue(){
 if(s.waypoints.includes(s.lastStop))return fastTravel(s.lastStop)
 if(s.waypoints.length)return fastTravel(s.waypoints.at(-1))
 s.wx=startRoad.x;s.wy=startRoad.y;travel(3)
}
function questStep(stage,id){
 s.journey=stage;s.track=null
 if(wild())placeStory()
 if(id!=null)episode(id)
 else save()
}
function placeStory(){
 nodes=nodes.filter(n=>n.stage==null)
 for(const n of storyStops){
  if(n.stage!==s.journey)continue
  if(n.valve&&(s.valves&n.valve))continue
  nodes.push(n)
 }
}
function visitStory(n){
 if(n.stage!==s.journey)return
 switch(n.stage){
 case 0:questStep(1,26);break
 case 1:
  if(foes.some(f=>f.courier))return toast('Defeat both cherry hounds first')
  questStep(2,27);break
 case 4:questStep(5,28);break
 case 5:
  s.valves|=n.valve;soundAt(5,n)
  if(s.valves===3)questStep(6,29)
  else{placeStory();toast('Pressure falling • One valve remains');save()}
  break
 case 6:
  questStep(7);scene(0,3);break
 case 7:questStep(8,31);break
 }
}
function talkInTown(who){
 if(who===0&&s.journey===3){questStep(4,0);return}
 if(who===4&&s.journey===8){questStep(9,1);return}
 const memory=[[0,3,8],[28,29,30,7,10],[26,27,4,9],[31,2,6,11],[1,5,8,11]][who].filter(i=>s.seen.includes(i)).at(-1)
 if(memory!=null)episode(memory)
 else toast(chapters[s.journey])
}
function storyDestination(){
 if(dungeon()||s.seal===12)return
 if(s.journey===2||s.journey===3)return {...towns[0].entries[1],title:s.journey===2?'Reach Pike End':'Find Shon in Supplies'}
 if(s.journey>=8)return {...towns[1].entries[3],title:'Starfall • Guild castle'}
 let current=storyStops.find(n=>n.stage===s.journey&&!(n.valve&s.valves))
 if(!current)return
 if(s.journey===1){
  let f=foes.find(f=>f.courier)
  if(f)return {...f,title:'Defeat the cherry hounds'}
 }
 return {...current,title:current.valve?'Red valves  '+Number(!!s.valves)+'/2':chapters[s.journey]}
}
function drawStop(n,x,y){
 if(n.who!=null){
  if(n.who!==3)sprite('outposts',n.who===2?7:10,x+88,y-10,121)
  crew(3+n.who,x,y,90,true)
 }else if(n.stage===1){
  sprite('outposts',3,x+12,y,92)
  light(x,y-36,90,'#ffcb688c')
  label('☕',x,y-44,29)
 }else{
  sprite('outposts',10,x,y,100)
  if(n.valve){circle(x,y-43,14,'#651e10','#ff6b45',3);label('+',x,y-43,24)}
 }
 const h=n.who!=null?104:111
 label((n.stage===s.journey?'◆  ':'')+n.kind,x,y-h,16,n.stage===s.journey?gold:mint)
 if(dist(self(),n)<122)label('E  /  Use',x,Math.max(self().y+22,y+22),14,white)
}
function storyMobs(){
 if(s.journey>1)return
 for(let j=0;j<2;j++){
  if((s.couriers||0)&(1<<j))continue
  const p=onRoad(10842+j*105,j*55-10)
  mob(p.x,p.y,1,1)
  Object.assign(foes.at(-1),{beast:0,courier:j+1,home:p})
 }
}
// Each leg follows an existing route to a crossing, shrine or industrial site.
function bridgeBank(i,r,side){
 let b=bridges[i*8+r]
 return onRoad(b.x+side*194,0,r)
}
function beside(site){
 const p=yards.find(p=>p.site===site||p.annex===site)
 return safePoint(p.task)
}
const searchSites=[
 [[bridgeBank(3,3,1),'East of the willow bridge'],[beside(28),'Frost inn cart yard']],
 [[bridgeBank(4,3,-1),'West bridge intake'],[beside(21),'Ice quarry pump']],
 [[onRoad(19150,54,4),'Marsh bridge tracks'],[beside(36),'Moonmilk trail'],[bridgeBank(4,4,1),'Eastern scent trail']],
 [[bridgeBank(3,4,1),'Willow bridge lookout'],[beside(44),'South watch'],[beside(43),'Abandoned barracks']],
 [[bridgeBank(3,3,-1),'West riverbank'],[beside(19),'Northern post'],[bridgeBank(3,2,1),'North bridge']]
]
function questClue(i){
 return ['Follow the cart tracks across the willow bridge to the frost inn.',
 'Reach the west intake, then cross east and follow the road north to the ice quarry.',
 'Cross the marsh bridge. Follow the scent past Joel’s shrine and the inn.',
 'Search the willow crossing, then the southern watch and barracks.',
 'Check the west riverbank, the northern post and the next bridge.'][i]
}
