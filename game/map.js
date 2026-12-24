function playerOnMap(){
 if(wild())return self()
 return insideBuilding()?towns[s.place].entries[s.building]:capital
}
function mapMenu(){
 if(!leader())return
 panel('The coffee roads','',[
  ...destinations.map((p,i)=>[p.name,()=>selectWaypoint(i)]),
  ['Journey',()=>{s.track=null;closeMenu();toast(chapters[s.journey])}],
  ['Strangers',strangers],
  ['Journals',()=>{
    let a=playerOnMap(),n=sites.filter(n=>n.kind==='Journal'&&!s.journal.includes(n.leaf)).sort((b,d)=>dist(a,b)-dist(a,d))[0]
    s.track=n?'p'+n.site:null;closeMenu()
    if(!n)toast('All journals collected')
  }],
  ['Zoom',()=>zoomMap()]
 ])
 menu.zoom=1
 focus=destinations.map((p,i)=>({i,d:dist(playerOnMap(),p)})).sort((a,b)=>a.d-b.d)[0].i
}
// Click the parchment to inspect a region. The same projection is used
// to place icons and convert taps back to world coordinates.
function zoomMap(point){
 if(point){menu.center=point;menu.zoom=menu.zoom===1?3:12}
 else{
  menu.zoom=menu.zoom===1?3:menu.zoom===3?12:1
  if(menu.zoom===1)menu.center=null
 }
}
function selectWaypoint(i){
 let p=destinations[i],known=s.waypoints.includes(i),rows=[]
 if(known)rows.push(['Fast travel to '+p.name,()=>fastTravel(i)])
 rows.push(['Mark route on foot',()=>{s.track='w'+i;closeMenu()}])
 if(i>=2&&!s.hunts.includes(i-2))rows.push(['Track '+lords[i-2],()=>{s.track='b'+(i-2);closeMenu()}])
 panel(p.name,known?'Waypoint active.':'Unlit waypoint. Reach it on foot to unlock fast travel.',rows,mapMenu)
}
function mapPath(points,project,color,width,dash=[]){
 c.save();c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash)
 for(let p of points)c.lineTo(...project(p))
 c.stroke();c.restore()
}
function drawRoutes(project,scale,limits,detail=false){
 const [x1,y1,x2,y2]=limits
 const skip=scale>.05?32:130
 for(let i=0;i<8;i++){
  if(Y+routes[i]>y1-200&&Y+routes[i]<y2+200){
   let pts=[]
   for(let x=x1;x<=x2+skip;x+=skip)pts.push({x,y:roadY(i,x)})
   mapPath(pts,project,'#2b1910cc',scale>.05?5:2)
   mapPath(pts,project,'#d9b17c95',scale>.05?3:1.2,scale>.05?[]:[3,3])
  }
  if(X+roads[i]>x1-220&&X+roads[i]<x2+220){
   let pts=[]
   for(let y=y1;y<=y2+skip;y+=skip)pts.push({x:roadX(i,y),y})
   mapPath(pts,project,'#2b1910cc',scale>.05?5:2)
   mapPath(pts,project,'#d9b17c95',scale>.05?3:1.2,scale>.05?[]:[3,3])
  }
 }
 for(let i=0;i<streams.length;i++){
  if(streams[i]<x1-730||streams[i]>x2+730)continue
  let pts=[]
  for(let y=y1;y<=y2+skip;y+=skip)pts.push({x:waterX(i,y),y})
  mapPath(pts,project,'#151e26',scale<.04?3.3:202*scale)
  mapPath(pts,project,scale<.04?'#72939a':'#5699a9',scale<.04?1.8:180*scale)
 }
 if(scale>.04)for(let p of yards){
  if(p.right<x1||p.left>x2||p.y<y1||p.top>y2)continue
  let [x,y]=project({x:p.left,y:p.top})
  const [rx,ry]=project({x:p.right,y:p.y})
  rect(x,y,rx-x,ry-y,'#baa96857')
  mapPath([p.center,{x:p.x,y:p.road}],project,'#debb86c0',3)
 }
 if(scale>.04)for(let w of walls){
  if(w.x+w.w<x1||w.x>x2||w.y+w.h<y1||w.y>y2)continue
  let [x,y]=project(w)
  const [right,bottom]=project({x:w.x+w.w,y:w.y+w.h})
  rect(x,y,Math.max(2,right-x),Math.max(2,bottom-y),w.type==='fence'?'#a97a50':'#0b0a0c')
 }
 for(const town of towns){
  const [x,y]=project({x:town.left,y:town.top}),[x2,y2]=project({x:town.left+town.w,y:town.top+town.h})
  if(detail){
   c.save()
   c.imageSmoothingEnabled=true
   c.drawImage(town.paint,x,y,x2-x,y2-y)
   c.restore()
   continue
  }
  rect(x,y,x2-x,y2-y,'#ad856095')
  for(const [l,t,r,b] of town.blocks){
   const [u,v]=project(townPoint(town,l,t)),[u2,v2]=project(townPoint(town,r,b))
   rect(u,v,u2-u,v2-v,'#362028df')
   if(scale>.04)rect(u,v,u2-u,1,'#ecc77d')
  }
  circle(...project(townPoint(town,...town.fountain)),Math.max(2,town.scale*town.fountain[2]*scale),'#512b18',gold,1)
 }
 for(let p of bridges){
  if(p.x<x1-150||p.y<y1||p.x>x2+150||p.y>y2)continue
  let [x,y]=project(p),w=Math.max(6,244*scale)
  rect(x-w/2,y-2,w,5,'#27180c')
  rect(x-w/2,y-1,w,3,'#f3c78b')
 }
}
function jewel(x,y,r,color){
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(Math.PI/4)
 rect(-r-1,-r-1,r*2+2,r*2+2,ink)
 rect(-r,-r,r*2,r*2,color)
 rect(1-r,1-r,r,1,'#ffffffb3')
 c.restore()
}
function atlas(){
 const a=playerOnMap(),z=menu.zoom||1
 const left=25,top=62,w=910,h=392
 const sx=w*z/W,sy=h*z/H
 const center=menu.center||(focus<6&&z>1?destinations[focus]:a)
 const ox=clamp(center.x-W/z/2,0,W-W/z),oy=clamp(center.y-H/z/2,0,H-H/z)
 const project=p=>[left+(p.x-ox)*sx,top+(p.y-oy)*sy]
 buttons.push({x:left,y:top,w,h,fn:()=>zoomMap({x:ox+(mouse.x-left)/sx,y:oy+(mouse.y-top)/sy})})
 rect(0,0,960,540,'#0c0910')
 c.drawImage(art.atlas,0,0,960,540)
 c.save();c.beginPath();c.rect(left,top,w,h);c.clip()
 c.imageSmoothingEnabled=true
 c.drawImage(art.atlas,ox/W*art.atlas.width,oy/H*art.atlas.height,art.atlas.width/z,art.atlas.height/z,left,top,w,h)
 c.imageSmoothingEnabled=false
 rect(left,top,w,h,z===12?'#150f0cb8':'#100b0e4f')
 drawRoutes(project,sx,[ox,oy,ox+W/z,oy+H/z],z===12)
 for(let p of sites){
  if(p.kind==='Journal'&&!s.journal.includes(p.leaf))jewel(...project(p),2,gold)
 }
 if(z===1)biomes.forEach((n,i)=>{
  let x=i%2?723:225,y=i>=2?357:129
  label(n.toUpperCase(),x,y,20,'#f7d69b')
 })
 for(let [i,p] of guardians.entries())if(!s.hunts.includes(i))label('×',...project(p),18,'#fc7950')
 if(s.journey<8&&z!==12){
  const trail=[]
  for(let x=startRoad.x;x<capital.x;x+=40)trail.push({x,y:roadY(3,x)})
  mapPath(trail,project,'#ffd478',2.5,[5,3])
 }
 if(z===12){
  for(let town of towns){
   for(let door of town.entries){
    const [x,y]=project(door)
    jewel(x,y,4,white)
    label(door.kind,x,y-15,13,white)
   }
  }
  for(let yard of yards){
   const [x,y]=project(yard.center)
   if(x>left+62&&x<left+w-62)label(yard.name,x,y-8,13,white)
  }
 }
 const dest=tracked()
 if(s.track&&dest)jewel(...project(dest),5,'#9ad7ff')
 for(let [i,p] of destinations.entries()){
  let [x,y]=project(p),lit=s.waypoints.includes(i),selected=i===focus
  let color=lit?mint:'#c6aa88'
  if(lit)light(x,y,28,'#3cf5afbf')
  circle(x,y,selected?11:8,'#1b1110',selected?white:color,2)
  if(lit)jewel(x,y,4,mint)
  else{circle(x,y-2,3,ink,color,1.5);rect(x-4,y,8,5,color)}
  if(x>left&&x<left+w&&y>top&&y<top+h){
   const size=z===1?26:40
   buttons.push({x:x-size/2,y:y-size/2,w:size,h:size,fn:()=>selectWaypoint(i)})
  }
 }
 const task=storyDestination()
 if(task)jewel(...project(task),6,gold)
 const side=pinned()?.point
 if(side)jewel(...project(side),6,mint)
 let [px,py]=project(a)
 circle(px,py,6,white,ink,2)
 circle(px,py,2,'#20384c')
 if(focus<6&&!menu.center){
  let [x,y]=project(destinations[focus])
  label(destinations[focus].name,clamp(x,94,854),clamp(y-27,80,432),17,white)
 }
 c.restore()
 rect(22,18,916,44,'#100b0af0');rect(22,454,916,69,'#100b0af5')
 label('THE COFFEE ROADS',158,40,20,gold)
 label(s.waypoints.length+'/6 waypoints',409,40,15,mint)
 label('◆ Main',541,40,14,gold);label('◆ Pinned',632,40,14,mint);label('● You   × Boss',809,40,14)
 label(menu.center?'Tap map to recenter':focus<6?(s.waypoints.includes(focus)?'Active • ':'Locked • ')+destinations[focus].name:'Select a waypoint',163,488,15,white)
 ;[...menu.rows.slice(6),['Close',menu.back]].forEach(([name,fn],i)=>{
  button(i===3&&z>1?(z===3?'Streets':'Zoom out'):name,348+122*i,488,114,37,fn,focus===6+i,15)
 })
}
function minimap(a){
 const x=12,y=12,w=159,h=111,mx=x+w/2,my=y+h/2
 const scale=.076
 const project=p=>wild()?[mx+(p.x-a.x)*scale,my+(p.y-a.y)*scale]:[x+6+p.x/960*(w-12),y+5+p.y/540*(h-10)]
 box(x,y,w,h)
 c.save();c.beginPath();c.rect(x+3,y+3,w-6,h-6);c.clip()
 if(wild()){
  const r=w/(2*scale),d=h/(2*scale)
  c.fillStyle=['#1c332b','#354354','#412921','#38243c'][biome(a.x,a.y)]
  c.fillRect(x,y,w,h)
  c.globalAlpha=.22
  c.drawImage(art.atlas,(a.x-r)*art.atlas.width/W,(a.y-d)*art.atlas.height/H,2*r*art.atlas.width/W,2*d*art.atlas.height/H,x,y,w,h)
  c.globalAlpha=1
  drawRoutes(project,scale,[a.x-r,a.y-d,a.x+r,a.y+d])
 }else{
  c.globalAlpha=.39
  if(insideBuilding()){
   const i=Math.min(s.building,5)
   c.drawImage(art.indoors,i%2*724,Math.floor(i/2)*362,724,362,x,y,w,h)
  }else c.drawImage(art[boss()?'boss':'dungeon'],x,y,w,h)
  c.globalAlpha=1
 }
 for(let p of targets()){
  if(p.kind==='Harvest')continue
  if(p.entry!=null){
   const [u,v]=project(p)
   rect(u-3,v-3,7,7,ink);rect(u-2,v-2,5,5,'#efddbf')
  }else jewel(...project(p),p.stage!=null?4:2,p.stage!=null?gold:'#e6b88c')
 }
 for(let p of foes)circle(...project(p),p.big?4:2.3,'#ff5f45',ink,1)
 if(wild()){
  function mark(p,color){
   if(!p)return
   const [u,v]=project(p),k=Math.max(1,Math.abs(u-mx)/(w/2-10),Math.abs(v-my)/(h/2-10))
   const px=mx+(u-mx)/k,py=my+(v-my)/k
   circle(px,py,6,ink,color,1)
   jewel(px,py,3.6,color)
  }
  if(s.track)mark(tracked(),'#9ad7ff')
  mark(pinned()?.point,mint)
  mark(storyDestination(),gold)
 }
 for(let p of actors)circle(...project(p),p.id===me?4:3,p.id===me?white:'#62ceff',ink,1.5)
 c.restore();label('N',x+w-13,y+13,12,white)
 if(leader())buttons.push({x,y,w,h,fn:mapMenu})
}
