// World coordinates persist across visits. Towns sit off the coffee roads.
const W=38400,H=21600,X=W/2,Y=H/2
const hash=(a,b=0,n=0)=>{let h=Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(n,83492791);h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^(h>>>16))>>>0)/4294967296}
const east=(x,y)=>x-X+430*Math.sin(y/1031)+160*Math.cos(y/403)
const south=(x,y)=>y-Y+315*Math.sin(x/1490)+115*Math.cos(x/375)
function biome(x,y){return +(east(x,y)>0)+2*(south(x,y)>0)}
const roads=[-16300,-11400,-6800,-2300,2300,6800,11400,16300]
const routes=[-9000,-6480,-3950,-1550,1550,3950,6480,9000]
const bendY=x=>Math.round(121*Math.sin(x/430)+58*Math.cos(x/205))
const bendX=y=>Math.round(132*Math.sin(y/310)+72*Math.cos(y/158))
function roadY(row,x){
 let y=Y+routes[row]+bendY(x)
 if(row!==3)return y
 // The courier road levels out at the two market squares.
 for(let [center,w,target] of [[11900,836,9250],[19720,886,9230]]){
  const factor=Math.max(0,Math.min(1,1-(Math.abs(x-center)-w)/270))
  y+=(target-y)*factor
 }
 return Math.round(y)
}
const roadX=(col,y)=>X+roads[col]+bendX(y)
function junction(col,row){
 let x=X+roads[col],y=Y+routes[row]
 for(let k=0;k<6;k++){x=roadX(col,y);y=roadY(row,x)}
 return {x,y}
}
const camps=[junction(3,3),junction(4,3),junction(3,4),junction(4,4)]
const guardians=camps.map(({x,y},i)=>({x:x+(i%2?1:-1)*1080,y:y+(i>1?1:-1)*800}))
const encounters=[...camps.map(({x,y},i)=>({x:x+[270,680,630,-1230][i],y:roadY(i>1?4:3,x+[270,680,630,-1230][i])+24})),{x:X-860,y:roadY(3,X-860)-22}]
encounters[0].y-=560
encounters[4].y-=740
const shrine={x:18686,y:roadY(4,18686)-55}
const monsters=['Cherry hound','Bean crow','Briar root','Briar Barista','Rime wolf','Cold brew wisp','Ice gargoyle','Frostgrind','Coal tusk','Kettle bat','Steam brute','Lord Cinder','Spore crab','Drowned pourer','Ink eel','Lady Lavender']
const leaves=[
 ['The crooked scoop','Shon filed a notch into the reserve scoop. Every seventh measure fell short. The difference fed the miners who waited by his back door.'],
 ['Red fruit','Gwen taught us to pick only cherries the colour of a split lip. Unripe beans make an honest man dream of a crime.'],
 ['The broken bell','We buried the bell in the roots. At closing time you can still feel the last order through the soles of your boots.'],
 ['A brass token','One cup for the bearer. No expiry. The reverse bears a thumbprint in old coffee and a six-pointed star.'],
 ['Batch 09','The cold brew steeped eighteen hours. When Duy emptied the vat, the little brass gauge read nineteen winters.'],
 ['No ice','Nell always asked for a straw and no ice. The winter they took her name, all the glasses froze from the inside.'],
 ['The thin pipe','A pipe no wider than my wedding ring runs beneath the ice. If I put my ear to it, I hear someone grinding beans in my first kitchen.'],
 ['Night stock','Six green aprons, one cracked carafe, four dozen paper cups. Each cup has the same faint bite mark on its rim.'],
 ['The overtime book','The hands on the furnace clock are painted on. No one knows how many shifts Damien worked before he noticed.'],
 ['First crack','The roaster pops like rain on tin. At second crack the furnace wants a name. Never answer a question from the fire.'],
 ['The ash train','We hauled the spent grounds out in ore carts. They smouldered all winter. Somebody knew how to keep us warm without the Siren.'],
 ['House blend','The guild burned a year of summer to roast this bag. The tasting notes say blackberry, cedar and smoke.'],
 ['The ferryman','The ferryman accepts only an empty cup. He drops it on the water and follows it home, even in the thickest mist.'],
 ['Violet ink','Kieran soaked a nib in the marsh. The names it wrote disappeared in daylight and came back over a hot drink.'],
 ['The refill','Joel served a woman with two tails and a cracked voice. He filled her cup a second time. Nobody had ever asked if she was thirsty.'],
 ['A fresh start','A scrap in the reeds reads “Tomorrow, six cups at our usual table.” The handwriting changes halfway through the word tomorrow.']
]
let sites=[]
for(let r=0;r<8;r++)for(let col=0;col<8;col++){
 let p=junction(col,r),b=biome(p.x,p.y),idx=r*8+col
 let journal=[0,2,5,7].includes(col)&&[0,2,5,7].includes(r)
 let camp=[3,4].includes(r)&&[3,4].includes(col)
 let kind=camp?'Rest':journal?'Journal':idx%3===0?'Reserve':'Cache'
 let leaf=b*4+Number(col===2||col===7)+2*Number(r===2||r===7)
 sites.push({...p,x:p.x-126,y:p.y-54,site:idx,kind,leaf,b})
}
function roadJournal(page=0){
 let list=s.journal.slice(page*6,page*6+6).map(i=>[leaves[i][0],()=>panel(...leaves[i],[],()=>roadJournal(page))])
 if(s.journal.length>6)list.push(['More pages',()=>roadJournal((page+1)%Math.ceil(s.journal.length/6))])
 panel('Coffee road journals',list.length?'Loose pages collected on the road.':'Explore the shrines at distant crossroads.',list,archive)
}
function atSite(n){
 if(n.kind==='Joel')return meetJoel()
 if(n.kind==='Rest'){s.rescued=false;for(let a of actors)a.hp=hp();return panel('Starbucks  ·  Wayside inn','The green apron means shelter. A hot Pike Place roast brings the party back to full health.',[['Order supplies',shop],['Craft at the roaster',brew],['Waypoints',mapMenu]])}
 if(n.kind==='Journal'){
  if(!s.journal.includes(n.leaf)){s.journal.push(n.leaf);s.xp+=15}
  panel(...leaves[n.leaf],[])
 }else if(!s.caches.includes(n.site)){
  s.caches.push(n.site);s.beans+=6;s.g+=35;s.bag[n.kind==='Reserve'?2:0]+=2
  toast('6 beans  •  35 G  •  2 '+(n.kind==='Reserve'?'double shots':'lattes'))
 }
 if(s.track==='p'+n.site)s.track=null
 save()
}
function inPrologue(x,y){
 return s.journey<8&&x>9000&&x<20900&&Math.abs(y-roadY(3,x))<470
}
function populate(){
 storySave()
 for(let i=0;i<4;i++)if(!s.hunts.includes(i)){
  let {x,y}=guardians[i];mob(x,y,2,4+i*7,true,lords[i]);Object.assign(foes.at(-1),{beast:i*4+3,home:{x,y}})
 }
 buildEncounters();placeStory();storyMobs();addDoors();fieldHarvest()
 for(let r=0;r<8;r++)for(let i=0;i<7;i++){
  let id=r*7+i
  if(s.incidents?.[id]===2||hash(r,i,18)<.32)continue
  let x=Math.round(X+roads[i]+(roads[i+1]-roads[i])*(.26+hash(r,i,42)*.5))
  if(r===3&&x<20900&&x>9000)continue
  if(townAt(x,roadY(r,x),230)||blocked(x,roadY(r,x)))continue
  nodes.push({kind:id%2?'Runaway cart':'Sealed boiler',x,y:roadY(r,x),start:x,row:r,incident:id})
 }
 nodes.push({...shrine,site:-1,kind:'Joel'})
 frontier()
}
let explored=new Set()
function frontier(){
 let a=actors[0],u=Math.floor(a.x/800),v=Math.floor(a.y/540)
 for(let i=Math.max(0,u-2);i<=Math.min(W/800-1,u+2);i++)for(let j=Math.max(0,v-2);j<=Math.min(H/540-1,v+2);j++){
  let k=i*100+j;if(explored.has(k))continue;explored.add(k)
  let x=Math.floor(i*800+100+hash(i,j,3)*600),y=Math.floor(j*540+100+hash(i,j,6)*340),b=biome(x,y)
  if(!fieldAt(x,y,100)&&!townAt(x,y,340)&&!inPrologue(x,y)&&hash(i,j,1)<.74&&!camps.some(p=>dist(p,{x,y})<560)&&!guardians.some(p=>dist(p,{x,y})<430)){
   let lv=1+b*2+Math.floor(Math.hypot(x-X,y-Y)/1900)
   for(let n=0;n<(hash(i,j,9)<.26?2:1);n++){
    let beast=b*4+Math.floor(hash(i,j,n+21)*3),px=x+85*n,py=y+24*n
    mob(px,py,beast%4===1?2:1,lv)
    Object.assign(foes.at(-1),{beast,cell:k,home:{x:px,y:py}})
   }
  }
  if(!fieldAt(i*800+400,j*540+270,385)&&!townAt(i*800+400,j*540+270,388)&&hash(i,j,41)<.66&&!sites.some(p=>Math.hypot(p.x-i*800-400,p.y-j*540-270)<570))nodes.push(safePoint({x:Math.round(i*800+90+hash(i,j,53)*610),y:Math.round(j*540+58+hash(i,j,45)*410),kind:'Harvest',cell:k}))
 }
 for(let k of explored)if(Math.abs(Math.floor(k/100)-u)>2||Math.abs(k%100-v)>2)explored.delete(k)
 foes=foes.filter(f=>f.cell==null||explored.has(f.cell))
 nodes=nodes.filter(n=>(n.cell==null||explored.has(n.cell))&&!(n.site>=0))
 for(let site of sites)if(dist(a,site)<1200&&!s.caches.includes(site.site))nodes.push(site)
 for(let i=0;i<5;i++)if(!s.discovered.includes(i)&&dist(a,encounters[i])<440){
  s.discovered.push(i);toast(castNames[i]+'  •  '+['Over here!','Watch the pipes!','Help!','Anybody there?','My pages!'][i]);save()
 }
 s.wx=a.x;s.wy=a.y;townProgress(a)
 for(let i=2;i<6;i++)if(dist(a,destinations[i])<115)discover(i)
 if(s.track?.startsWith('w')&&dist(a,destinations[+s.track.slice(1)])<100)s.track=null
}
function bearing(point){
 let a=self(),theta=Math.atan2(point.y-a.y,point.x-a.x)
 return ['E','SE','S','SW','W','NW','N','NE'][(Math.round(theta*4/Math.PI)+8)%8]+'  '+Math.ceil(dist(point,a)/12)+' m'
}
function light(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
const tiles=new Map(),cell=720
let pathStone
function pave(){
 pathStone=document.createElement('canvas')
 pathStone.width=360;pathStone.height=240
 const g=pathStone.getContext('2d')
 g.filter='saturate(67%) brightness(96%)'
 g.drawImage(art.roads,3,3,620,620,0,0,360,240)
}
function makeTile(col,row){
 let cv=document.createElement('canvas');cv.width=cv.height=cell
 let ctx=cv.getContext('2d',{willReadFrequently:true}),x=col*cell,y=row*cell
 // Blend the four source textures along irregular, broad climate bands.
 function terrain(i){
  ctx.save();ctx.translate(col%2?cell:0,row%2?cell:0);ctx.scale(col%2?-1:1,row%2?-1:1)
  const sx=i%2*627+9,sy=Math.floor(i/2)*627+9
  ctx.drawImage(art.ground,sx,sy,609,609,0,0,cell,cell)
  ctx.globalAlpha=[.74,.72,.8,.86][i]
  ctx.drawImage(art.valleys,sx,sy,609,609,0,0,cell,cell)
  ctx.restore()
 }
 let b=biome(x+cell/2,y+cell/2)
 const eastBlend=Math.abs(x+cell/2-X)<2370,southBlend=Math.abs(y+cell/2-Y)<2000
 if(!eastBlend&&!southBlend)terrain(b)
 else {
  let imgs=[]
  for(let k=0;k<4;k++){
   let source=(eastBlend?k%2:b%2)+(southBlend?k&2:b&2)
   if(!imgs[source]){terrain(source);imgs[source]=ctx.getImageData(0,0,cell,cell)}
   imgs[k]=imgs[source]
  }
  let result=ctx.createImageData(cell,cell)
  for(let j=0;j<cell;j+=4)for(let i=0;i<cell;i+=4){
   let u=x+i,v=y+j,noise=hash(u/4,v/4,3)-.5
   let a=clamp(.5+east(u,v)/2750+noise*.065,0,1),b=clamp(.5+south(u,v)/2250+noise*.065,0,1)
   for(let dy=0;dy<4;dy++)for(let p=((j+dy)*cell+i)*4,end=p+16;p<end;p++)
    result.data[p]=((1-a)*imgs[0].data[p]+a*imgs[1].data[p])*(1-b)+((1-a)*imgs[2].data[p]+a*imgs[3].data[p])*b
  }
  ctx.putImageData(result,0,0)
 }
 // Stamp the original cobbles through a mottled mask along delivery routes.
 if(!routes.some(d=>Math.abs(y+cell/2-Y-d)<cell/2+240)&&!roads.some(d=>Math.abs(x+cell/2-X-d)<cell/2+280))return cv
 const path=document.createElement('canvas');path.width=path.height=cell
 const g=path.getContext('2d')
 const rows=routes.map((d,r)=>r).filter(r=>Math.abs(y+cell/2-Y-routes[r])<cell/2+240)
 const cols=roads.map((d,r)=>r).filter(r=>Math.abs(x+cell/2-X-roads[r])<cell/2+280)
 const hs=[],vs=[]
 const paths=yards.filter(p=>p.x>=x-85&&p.x<=x+cell+85&&p.road>y&&p.top<y+cell)
 for(let i=0;i<cell;i+=6){
  hs[i]=rows.map(r=>roadY(r,x+i))
  vs[i]=cols.map(r=>roadX(r,y+i))
 }
 g.fillStyle='#fff'
 for(let j=0;j<cell;j+=6)for(let i=0;i<cell;i+=6){
  let gap=Infinity
  for(const yy of hs[i])gap=Math.min(gap,Math.abs(y+j-yy))
  for(const xx of vs[j])gap=Math.min(gap,Math.abs(x+i-xx)*.7)
  for(let p of paths)if(y+j>=p.y-138&&y+j<=p.road)gap=Math.min(gap,Math.abs(x+i-p.x)*.97)
  if(gap>65)continue
  g.globalAlpha=clamp((53-gap+hash(x+i,y+j,8)*14)/32,0,.96)
  g.fillRect(i,j,6,6)
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-in'
 g.fillStyle=g.createPattern(pathStone,'repeat')
 g.fillRect(0,0,cell,cell)
 ctx.drawImage(path,0,0)
 return cv
}
function landscape(){
 let layers=[]
 for(let i=Math.floor(cx/cell);i<=(cx+960)/cell;i++)for(let j=Math.floor(cy/cell);j<=(cy+540)/cell;j++){
  let k=i*100+j
  if(!tiles.has(k)){if(tiles.size>=30)tiles.delete(tiles.keys().next().value);tiles.set(k,makeTile(i,j))}
  c.drawImage(tiles.get(k),i*cell,j*cell)
 }
 waterAndWalls();drawTowns();fieldProps(layers)
 let local=sites.filter(n=>Math.abs(n.x-cx-480)<850&&Math.abs(n.y-cy-270)<680)
 for(let n of local){
  if(fieldAt(n.x,n.y))continue
  let prop=n.b*4+(['Rest','Reserve'].includes(n.kind)?1:2)
  layers.push({...n,sheet:n.kind==='Rest'?'props':'outposts',prop,w:n.kind==='Rest'?235:162})
  layers.push({x:n.x+105,y:n.y+15,prop:n.b*4+3,w:78})
  light(n.x+35,n.y-30,175,'#ffab3f50')
 }
 for(let i=Math.floor(cx/180)-1;i<(cx+1160)/180;i++)for(let j=Math.floor(cy/125);j<(cy+800)/125;j++){
  let x=Math.floor(i*180+hash(i,j,8)*162),y=Math.floor(j*125+hash(i,j,6)*120)
  let q=hash(i,j,15)
  if(fieldAt(x,y,69)||townAt(x,y,65)||blocked(x,y)||storyStops.some(p=>Math.hypot(p.x-x,p.y-y)<145)||q<.29||guardians.some(p=>dist(p,{x,y})<305)||encounters.some(p=>Math.hypot(x-p.x,y-p.y)<171)||local.some(n=>dist(n,{x,y})<185)||routes.some((d,r)=>Math.abs(y-roadY(r,x))<83)||roads.some(d=>Math.abs(x-X-d-bendX(y))<72))continue
  let b=biome(x+(hash(i,j,4)-.5)*2140,y+(hash(i,j,5)-.5)*1630)
  let w=83+Math.floor(hash(i,j,7)*83)
  if(q>.83){
   if(b||q>.985)layers.push({x,y,sheet:'props',prop:b*4+2,w:78})
   continue
  }
  layers.push({x,y,sheet:q>.4?'props':'outposts',prop:b*4,w})
 }
 if(dist({x:cx+480,y:cy+270},shrine)<950)layers.push({x:shrine.x-72,y:shrine.y-20,prop:2,w:178})
 light(actors[0].x,actors[0].y,228,'#f1b25619')
 return layers
}
function drawNode(n,x,y){
 if(n.town!=null)return doorLabel(n,x,y)
 if(n.stage!=null)return drawStop(n,x,y)
 if(n.piece!=null&&n.event!=null){
  const [p,name]=searchSites[n.event][n.piece]
  if(!fieldAt(x,y))sprite('outposts',[7,6,8,14,2][n.event],x-76,y-28,110)
  label(name,x,y-118,14,gold)
 }
 if(n.kind==='Rest'){
  let i=destinations.findIndex(p=>p.site===n.site)
  let known=s.waypoints.includes(i)
  light(x,y-20,68,known?'#2bffb987':'#ffad4288')
  jewel(x,y-24,8,known?mint:gold)
  label(destinations[i].name,x,y+9,16,known?mint:gold)
  return
 }
 if(n.incident!=null){
  sprite('outposts',n.incident%2?7:10,x,y,120)
  label(n.kind,x,y-118,16,gold);return
 }
 if(n.event!=null&&n.piece==null||n.kind==='Joel'){
  let i=n.event??5
  light(x,y-30,100,i===5?'#67f1d457':'#f5a82c46')
  if(i===0)sprite('outposts',7,x+87,y,122)
  crew(i+3,x,y,85,true)
  label(n.kind,x,y-98,16,i===5?mint:gold)
  return
 }
 if(n.kind==='Sack')sprite('outposts',3,x,y,70)
 if(n.site!=null){if(fieldAt(n.x,n.y))sprite('outposts',3,x+4,y+22,53);label(n.kind+'  ◆',x,y-12,16,n.kind==='Rest'?mint:gold);return}
 if(n.kind==='Harvest')sprite('outposts',3,x,y,56)
 else if(n.kind==='Valve'){box(x-16,y-34,32,34);label('⚙',x,y-17,24,gold)}
 else if(['Ledger','Page','Badge'].includes(n.kind)){box(x-14,y-30,28,30);rect(x-9,y-26,19,22,'#bd4725');rect(x-6,y-19,13,3,gold)}
 label(n.kind==='Harvest'?'◆':n.kind,x,y-42,n.kind==='Next gate'?23:16,gold)
}
// Incidental roadside events only become visible close to the party.
function roadside(a){
 if(!s.incidents)s.incidents={}
 for(let n of nodes){
  if(n.incident==null)continue
  if(dist(a,n)<320&&!s.incidents[n.incident]){
   s.incidents[n.incident]=1;(s.roadSites??={})[n.incident]={x:n.x,y:n.y}
   toast(n.kind==='Runaway cart'?'A cart rattles downhill!':'A bell rings inside the broken boiler.')
  }
  if(s.incidents[n.incident]===1&&n.kind==='Runaway cart'){
   let nx=n.x+Math.min(5,(t-(n.last??t))*95);n.last=t
   if(!blocked(nx,roadY(n.row,nx)))n.x=nx
   if(n.x>n.start+650)n.x=n.start
   n.y=roadY(n.row,n.x)
  }
 }
}
function roadChoice(n){
 let id=n.incident
 if(s.incidents[id]===2)return
 let finish=(str,g)=>{
  s.incidents[id]=2;(s.outcomes??={})[id]=str;if(opt.pin==="r"+id)opt.pin=null;s.g+=g;nodes=nodes.filter(p=>p.incident!==id);closeMenu();toast(str)
 }
 if(n.kind==='Runaway cart')panel('A runaway coffee cart','You catch the brake. Inside are bags of Pike Place roast meant for a night shelter. A guild bounty is pinned to the seat.',[
 ['Return the load to the shelter',()=>{s.bag[0]+=4;finish('The shelter sends four lattes • +15 G',15)}],
 ['Sell it to the guild',()=>finish('The shelter shutters its doors • +65 G',65)]
 ])
 else panel('Three taps in the copper','A trapped mechanic answers when you knock. The pressure gauge is cracked. A cold latte could cool the valve, or you could pry it open.',[
 ['Pour a latte into the valve',()=>{if(!s.bag[0])return toast('Craft a latte at a wayside inn');s.bag[0]--;s.blade++;finish('The mechanic tempers your blade • +1',0)}],
 ['Force the valve open',()=>{self().hp=Math.max(1,self().hp-20);finish('The mechanic escapes • −20 HP  +35 G',35)}]
 ])
}
