// Both settlements live on the same continuous map. Building footprints and
// doors use coordinates on the original 1672 x 941 paintings.
const buildingNames=['Bean Vault','Supplies','Roaster','Castle','Church','Inn','Library']
const towns=[
 {name:'Pike End',key:'pike',left:11064,top:8780,scale:1,
  doors:[[375,397],[402,830],[1340,842],[835,309],[1335,408]],
  fountain:[836,501,146,85],landing:[835,638],
  blocks:[[168,143,520,373],[437,56,590,184],[531,258,676,358],
    [649,47,1014,259],[997,278,1140,364],[1158,47,1328,175],[1242,166,1508,377],
    [218,603,569,799],[460,538,626,637],[625,702,732,788],[1038,559,1180,646],
    [1211,544,1541,808],[517,375,597,411],[1040,374,1109,405],[1087,694,1177,755]]},
 {name:'Starfall',key:'starfall',left:18834,top:8731,scale:1.06,
  doors:[[300,359],[356,586],[1369,586],[835,299],[1365,359],[365,834],[1308,834]],
  fountain:[836,527,218,131],landing:[836,690],
  blocks:[[120,95,486,338],[535,37,1136,255],[1191,94,1573,338],
    [133,402,474,566],[1198,402,1558,566],[139,632,506,810],[1154,634,1553,810],
    [84,859,634,901],[1049,859,1585,901]]}
]
// Move the old wilderness cache to the orchard outside the village.
Object.assign(sites[26],{x:12380,y:8580})
function townPoint(p,x,y){return {x:Math.round(p.left+x*p.scale),y:Math.round(p.top+y*p.scale)}}
towns.forEach((p,i)=>{
 p.id=i;p.w=1672*p.scale;p.h=941*p.scale
 p.arrival=townPoint(p,...p.landing)
 p.entries=p.doors.map(([x,y],id)=>({...townPoint(p,x,y),kind:id===3&&i?'Guild castle':buildingNames[id],entry:id,town:i}))
 p.spring={...townPoint(p,p.fountain[0],p.fountain[1]+p.fountain[3]+15),kind:'Coffee fountain',town:i}
})
function townAt(x,y,pad=0){
 return towns.find(p=>x>=p.left-pad&&x<=p.left+p.w+pad&&y>=p.top-pad&&y<=p.top+p.h+pad)
}
function townBlocked(x,y){
 const p=townAt(x,y)
 if(!p)return false
 const u=(x-p.left)/p.scale,v=(y-p.top)/p.scale,[a,b,rx,ry]=p.fountain
 return ((u-a)/rx)**2+((v-b)/ry)**2<=1||p.blocks.some(([l,t,r,b])=>u>=l&&u<=r&&v>=t&&v<=b)
}
function insideBuilding(){return s.place===0||s.place===1}
function inTown(){return insideBuilding()||wild()&&!!townAt(self().x,self().y)}
function townProgress(a){
 const town=townAt(a.x,a.y)
 if(!town)return
 if(town.id===0&&s.journey===2)questStep(3)
 discover(town.id)
}
function enterDoor(n){
 if(!leader())return
 discover(n.town)
 s.building=n.entry
 travel(n.town)
}
function townInteraction(n){
 if(n.entry!=null)return enterDoor(n)
 if(n.kind==='Coffee fountain'){
  for(const a of actors)a.hp=hp()
  s.lastStop=n.town;save()
  panel(towns[n.town].name+'  /  Coffee fountain','Hot coffee spills over the porcelain. Your party recovers its health. This square is now your rescue point.',[['View waypoints',mapMenu]])
 }
}
function addDoors(){
 for(const p of towns)nodes.push(...p.entries,p.spring)
}
function shadeTowns(){
 // Pre-render once. Darkened eaves, cool shadows and a soft grass border
 // ease the transition back into the surrounding orchards.
 for(const p of towns){
  const cv=document.createElement('canvas');cv.width=1672;cv.height=941
  const g=cv.getContext('2d')
  g.filter='brightness(76%) saturate(72%)'
  g.drawImage(art[p.key],0,0,1672,941);g.filter='none'
  g.fillStyle='#15102d18';g.fillRect(0,0,1672,941)
  g.globalCompositeOperation='destination-in'
  for(let [x1,y1,x2,y2] of [[0,0,1672,0],[0,0,0,941]]){
   let gradient=g.createLinearGradient(x1,y1,x2,y2)
   gradient.addColorStop(0,'transparent');gradient.addColorStop(x2?.053:.115,'black')
   gradient.addColorStop(x2?.947:.924,'black');gradient.addColorStop(1,'transparent')
   g.fillStyle=gradient;g.fillRect(0,0,1672,941)
  }
  p.paint=cv
 }
}
function drawTowns(){
 for(let p of towns){
  if(p.left>cx+960||p.left+p.w<cx||p.top>cy+540||p.top+p.h<cy)continue
  c.drawImage(p.paint,p.left,p.top,p.w,p.h)
  const {x,y}=townPoint(p,p.fountain[0],p.fountain[1]-(p.id?174:132))
  for(let j=0;j<16;j++){
   let u=(now*.45+j*.145)%1
   rect(x+Math.sin(j*7+u*3)*23,y-u*53,3,5,'rgba(255,247,218,'+(.76-u*.73)+')')
  }
 }
}
function doorLabel(n,x,y){
 const near=dist(self(),n)<130
 const main=(n.entry===1&&!n.town&&s.journey===3)||(n.entry===3&&n.town&&s.journey>=8&&s.seal<12)
 if(n.entry==null&&!near||y-cy<85)return
 const name=(main?'◆  ':'')+n.kind
 const w=name.length*9+18
 const top=near?Math.min(y-45,self().y-102):y-45
 rect(x-w/2,top-12,w,22,'#160f16d9')
 label(name,x,top,14,main?gold:white)
 if(near)label('E  /  Use',x,Math.max(y+19,self().y+25),14,mint)
 else jewel(x,y-18,4,main?gold:mint)
}
function serviceName(){
 return ['Iris  /  Bank',s.place?'Perrin  /  Supplies':'Shon  /  Supplies','Duy  /  Roaster',s.place?'Kieran  /  Guild':'Damien  /  Watch','Father Ferris','Lina  /  Inn','Archivist'][s.building]
}
function service(){
 switch(s.building){
  case 0:return vault()
  case 1:return !s.place&&s.journey===3?talkInTown(0):shop()
  case 2:return brew()
  case 3:
   if(s.place){
    if(s.journey<8)return toast('Find Damien at the western gate')
    return guild()
   }
   return panel('Pike Watch','A brass pipe runs east from the mill. The mechanic inspects it beyond the last orchard. Look for the red valves.',[['Open Journal',journal]])
  case 4:return panel('Chapel of the First Cup','The old vow is carved into the altar. One hour of borrowed light for a dream returned at dawn.',[['Receive a blessing',restParty],['Read the Salt Ledger',()=>books()]])
  case 5:return panel('The Drowsy Bean','A pot of honeyed coffee waits by the fire.',[['Rest with your party',restParty],['Change class',()=>classMenu()]])
  case 6:return archive()
 }
}
function restParty(){for(let a of actors)a.hp=hp();s.rescued=false;closeMenu();toast('Party restored')}
function serviceY(){return [339,284,324,294,338,311,311][s.building]}
function indoorBounds(a){
 a.y=Math.max(a.y,serviceY()+6)
 if(s.building===4)a.x=Math.min(767,Math.max(193,a.x))
}
function places(){
 if(!insideBuilding())return []
 return [[480,serviceY(),serviceName(),service],[480,480,'Exit',leaveTown]]
}
function indoorBackground(){
 const id=Math.min(5,s.building)
 c.drawImage(art.indoors,id%2*724+3,Math.floor(id/2)*362+3,718,356,0,0,960,540)
 rect(0,0,960,540,'#100b221f')
}
function drawKeeper(){
 const i=s.building,y=serviceY()
 if(i===0||i===1&&s.place||i>=4&&i!==6)sprite('keepers',i===4?2:i===5?3:i,480,y-(i<2?55:0),122)
 else crew(i===1?3:i===2?4:i===3&&!s.place?6:7,480,y-(i===1?55:0),122,true)
 if(i<2){
  // Redraw the edge of the counter in front of the clerk.
  c.save();c.beginPath();c.rect(384,i?189:236,192,119);c.clip();indoorBackground();c.restore()
 }
}
function keeperClick(p){
 if(!insideBuilding()||Math.abs(p.x-480)>75)return false
 const y=serviceY()
 if(p.y<y-200||p.y>y+10)return false
 if(leader())goal={x:480,y,fn:service}
 return true
}
function indoorSigns(){
 for(let [x,y,name,fn] of places()){
  let py=fn===leaveTown?464:y-(s.building<2?194:145)
  button(name,x,py,Math.max(112,name.length*10+24),32,()=>{if(leader())goal={x,y,fn}},false,15)
 }
}
