// Streams and obstacles use the same world-space geometry for walking and maps.
const streams=[5150,10500,14650,17980,24100,28800,33600]
function waterX(i,y){
 // Broad meanders outside the settled mill road, narrower at the weirs.
 const open=Math.max(0,Math.min(1,(Math.abs(y-9250)-640)/3100))
 const bend=[279,418,278,335,444,305,518][i]*Math.sin((y-9250)/(764+71*i)+i*2.7)
 return Math.round(streams[i]+open*bend+142*Math.sin(y/490+i)+50*Math.sin(y/165+i*3))
}
const bridges=streams.flatMap((base,i)=>routes.map((_,r)=>{
 let x=base,y=roadY(r,x)
 for(let j=0;j<21;j++){x=waterX(i,y);y=roadY(r,x)}
 return {x,y,r,i}
}))
const walls=[]
function barrier(x,y,w,h,type){
 if(towns.some(p=>x+w>p.left-50&&x<p.left+p.w+50&&y+h>p.top-48&&y<p.top+p.h+48))return
 walls.push({x,y,w,h,type})
}
// Each enclosure has a specific use, a south-facing gate and a footpath
// to the delivery road. Sites keep their original save IDs.
const yards=[]
function yard(name,x,row,use,options={}){
 const {site,annex,span=448,deep=236,asset}=options
 const road=roadY(row,x)
 let edge=road
 for(let u=x-span/2;u<=x+span/2;u+=10)edge=Math.min(edge,roadY(row,u))
 const y=edge-79,left=x-span/2,right=x+span/2,top=y-deep
 const material=['orchard','cart','garden','drying'].includes(use)?'fence':'wall'
 const size=material==='fence'?19:33,opening=use==='cart'?184:130
 const p={name,x,y,left,right,top,use,site,annex,asset,material,road,opening,
  task:{x:x+78,y:y-68},center:{x,y:y-85}}
 yards.push(p)
 if(site!=null)Object.assign(sites[site],{x:x-85,y:y-89})
 barrier(left,top,span,size,material)
 barrier(left,top,size,deep,material)
 barrier(right-size,top,size,deep,material)
 for(const u of [left,x+opening/2])barrier(u,y,(span-opening)/2,size,material)
}
// Pike End gets its fruit here. Delivery wagons stop at two wayside inns.
yard('Gwen’s coffee orchard',10146,3,'orchard',{span:494})
yard('Pike drying yard',13025,3,'drying',{span:414})
yard('Arabica cart yard',16140,3,'cart',{asset:7})
yard('Frost inn cart yard',21860,3,'cart',{annex:28,asset:7})
yard('North dispatch post',16275,2,'watch',{site:19,asset:1})
yard('Ice quarry pump',26570,2,'pump',{site:21,asset:6})
yard('Abandoned barracks',16160,5,'watch',{site:43,asset:9})
yard('South watch',20800,5,'watch',{site:44,asset:13})
yard('Moonmilk herb beds',22020,4,'garden',{annex:36})
yard('First Cup sanctuary',3310,0,'shrine',{site:0,asset:2})
yard('Black frost vault',30015,0,'vault',{site:6,asset:5})
yard('Red bean terraces',7240,1,'orchard',{site:9,span:558})
yard('Cold brew reserve',22024,1,'vault',{site:12,asset:5})
yard('Cinder furnace',3340,5,'pump',{site:40,asset:10})
yard('Ash vault',17252,6,'vault',{site:51,asset:9})
yard('The sunken chapel',25345,7,'shrine',{site:61,asset:14})
yard('Moonmilk nursery',30850,6,'garden',{site:54})
function fieldAt(x,y,pad=0){
 return yards.find(v=>x>=v.left-pad&&x<=v.right+pad&&y>=v.top-pad&&y<=v.y+45+pad)
}
function fieldProps(layers){
 for(const p of yards){
  if(p.right<cx-80||p.left>cx+1040||p.y<cy-40||p.top>cy+780)continue
  const {x,y,use,site,asset}=p
  const add=(dx,dy,prop,w,sheet='outposts')=>layers.push({x:x+dx,y:y+dy,prop,w,sheet})
  if(use==='drying'){
   for(let u of [-120,0,120])add(u,-139,3,104)
   add(-133,-65,11,92)
  }else if(use==='orchard'||use==='garden'){
   const plant=use==='orchard'?0:p.annex===36||site===54?14:0
   for(let u of [-126,0,126])add(u,-158,plant,plant===0?119:95,'props')
   if(site==null)add(-127,-67,plant,93,'props')
   if(!p.annex)add(133,-64,3,60)
  }else if(use==='cart'){
   add(-119,-116,7,158);add(91,-155,3,98);add(-140,-66,3,61)
  }else{
   add(-77,-95,asset,178)
   add(108,-136,use==='pump'?6:11,90)
  }
 }
}
function fieldHarvest(){
 for(const p of yards)if(p.site==null){
  nodes.push({...p.center,kind:'Harvest',field:p.name})
 }
}
// The marked highlands flank named areas, with passes between the ridges.
// No man-made barriers cut across a road or flank an empty riverbank.
const ridges=[
 // South face of the glacier, overlooking the quarry.
 [24640,5900,1040,68],[25650,5950,670,70],[26310,6000,741,64],
 [27320,5820,860,72],[28145,5470,66,400],
 // A gap on the western caldera rim opens towards the furnace.
 [220,13745,1270,52],[1480,13785,827,49],[2650,13710,1057,66],[3695,13611,77,138],[3740,13610,800,67],
 // Split escarpment behind the barracks.
 [14960,13995,760,51],[15710,14026,716,65],[16629,13860,735,57],[17330,13905,321,55],
 // North lip of the moonmilk basin, with a narrow path up to the watch.
 [18775,13502,1244,48],[20008,13535,900,58],[21284,13523,672,76],[21913,13586,1304,63],
 // The western foothills shelter the terraced farms.
 [5590,3500,1120,58],[6695,3440,940,65],[7950,3505,1410,60],[9350,3430,562,90]
]
for(const r of ridges)barrier(...r,'cliff')
// Spatial buckets keep collision checks local even with many roaming monsters.
const sectors=new Map()
for(const w of walls){
 for(let i=Math.floor((w.x-14)/512);i<=Math.floor((w.x+w.w+14)/512);i++)
 for(let j=Math.floor((w.y-12)/512);j<=Math.floor((w.y+w.h+12)/512);j++){
  const k=i*100+j
  if(!sectors.has(k))sectors.set(k,[])
  sectors.get(k).push(w)
 }
}
function wet(x,y){
 for(let i=0;i<streams.length;i++){
  if(Math.abs(x-streams[i])>830||Math.abs(x-waterX(i,y))>100)continue
  for(let j=i*8;j<i*8+8;j++)if(Math.abs(y-bridges[j].y)<31&&Math.abs(x-bridges[j].x)<128)return false
  return true
 }
 return false
}
function blocked(x,y){
 if(x<65||x>W-65||y<55||y>H-55||wet(x,y)||townBlocked(x,y))return true
 const near=sectors.get(Math.floor(x/512)*100+Math.floor(y/512))
 return near?.some(w=>x>=w.x-12&&x<=w.x+w.w+12&&y>=w.y-7&&y<=w.y+w.h+7)||false
}
function safePoint(p){
 if(!blocked(p.x,p.y))return p
 for(let r=16;r<1500;r+=16)for(let j=0;j<16;j++){
  const x=p.x+Math.cos(Math.PI*j/8)*r,y=p.y+Math.sin(Math.PI*j/8)*r
  if(!blocked(Math.round(x),Math.round(y)))return {...p,x:Math.round(x),y:Math.round(y)}
 }
 return p
}
function clearPath(a,b){
 if(!wild())return true
 const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/9)
 for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false
 return true
}
function displace(a,dx,dy){
 if(!wild()){a.x+=dx;a.y+=dy;if(insideBuilding())indoorBounds(a);return}
 const n=Math.ceil(Math.hypot(dx,dy)/7)
 for(let i=0;i<n;i++){
  if(!blocked(a.x+dx/n,a.y))a.x+=dx/n
  if(!blocked(a.x,a.y+dy/n))a.y+=dy/n
 }
}
// A small local path search lets a click route around a fence or onto a nearby bridge.
function clickRoute(a,b){
 if(blocked(b.x,b.y))return null
 if(clearPath(a,b))return []
 let queue=[{x:a.x,y:a.y,prev:null}], head=0
 const found=new Set(),step=22
 while(head<queue.length&&head<6000){
  let p=queue[head++]
  if(Math.hypot(p.x-b.x,p.y-b.y)<32&&clearPath(p,b)){
   let path=[]
   for(;p.prev;p=p.prev)path.push({x:p.x,y:p.y})
   return path.reverse()
  }
  for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   let q={x:p.x+dx*step,y:p.y+dy*step,prev:p},k=Math.round(q.x)+Math.round(q.y)*W
   if(found.has(k))continue
   found.add(k)
   if(!blocked(q.x,q.y))queue.push(q)
  }
 }
 return null
}
// Bake palette variants once. Green in the source marks moss and ground cover.
const materials=[]
function prepareMaterials(){
 const palettes=[
  ['#17121b','#594134','#b69662','#ffe1a4','#658431','#302614'],
  ['#101835','#425482','#89add1','#ecfaff','#ceeaff','#4382b8'],
  ['#120f20','#39303d','#744243','#d58152','#bf4820','#ff9a32'],
  ['#100e22','#342743','#705484','#c69ccc','#39726a','#56dedc']
 ]
 for(const colors of palettes){
  const rgb=colors.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)))
  function bake(img,rock){
   const sheet=document.createElement('canvas')
   sheet.width=img.width;sheet.height=img.height
   const g=sheet.getContext('2d')
   g.drawImage(img,0,0)
   const pixels=g.getImageData(0,0,sheet.width,sheet.height),d=pixels.data
   for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue
    const r=d[i],green=d[i+1],b=d[i+2]
    const moss=green>b*1.45&&green>=r*.94
    const water=rock&&b>r*1.4&&green>r*1.2
    const l=(r*.3+green*.56+b*.14)
    const v=Math.min(2.999,l/78),lo=Math.floor(v),f=v-lo
    for(let k=0;k<3;k++){
     let value=rgb[lo][k]*(1-f)+rgb[lo+1][k]*f
     if(moss)value=rgb[4][k]*Math.min(1.3,l/130)
     if(water)value=.68*d[i+k]+.32*rgb[1][k]
     d[i+k]=.13*d[i+k]+.87*value
    }
   }
   g.putImageData(pixels,0,0)
   return sheet
  }
  materials.push({stone:bake(art.barriers,false),rock:bake(art.roads,true),cap:colors[4],accent:colors[5]})
 }
}
function weathering(x,y,width,b,cliff){
 const mat=materials[b]
 for(let i=0;i<width;i+=6){
  const r=hash(x+i,y,93),u=x+i,w=Math.min(width-i,6)
  if(b===1){
   rect(u,y-2,w,4+Math.floor(r*4),'#d6ebff')
   rect(u,y-2,w,2,'#f3fcff')
   if(r>.69){
    rect(u,y+4,3,7+r*8,'#81bdea')
    rect(u,y+4,1,11+r*8,'#ddfaff')
   }
  }else if(b===2){
   if(r>.84){
    let px=u
    for(let j=0;j<(cliff?12:4);j++){
     px+=hash(u,j)> .5?2:-2
     rect(px-1,y+j*4,4,5,'#ac321e')
     rect(px,y+j*4,2,4,mat.accent)
    }
   }
  }else if(r>.49){
   const len=4+Math.floor(r*13)
   rect(u,y,w,5,mat.cap)
   for(let j=0;j<len;j+=4)rect(u+(j%8?2:0),y+j,3,5,j%8?mat.cap:'#284531')
   if(r>.86){
    rect(u,y+len,4,4,b===3?mat.accent:'#c82f29')
    rect(u,y+len,2,1,'#ffebbb')
   }
  }
 }
}
function drawBarrier(w){
 let {x,y,w:width,h,type}=w
 const upright=width<h,b=biome(x+width/2,y+h/2),mat=materials[b]
 if(type!=='cliff'){
  const rail=type==='fence'
  if(upright){
   c.drawImage(mat.stone,rail?1985:1767,9,rail?112:144,704,x-4,y-20,width+8,h+32)
   for(let j=0;j<h;j+=Math.round((h+32)/(rail?3.8:5)))weathering(x+2,y-16+j,width-4,b,false)
  }else{
   const count=Math.ceil(width/(rail?320:540))
   for(let i=0;i<count;i++){
    const w=width/count
    c.drawImage(mat.stone,11,rail?444:105,1651,rail?232:252,x+i*w-4,y-(rail?31:45),w+8,h+(rail?35:49))
   }
   const n=rail?4:8
   for(let j=0;j<=n;j++)weathering(x+Math.round(j*(width-width/(n*1.7))/n),y-(rail?30:41),Math.floor(width/(n*1.7)),b,false)
  }
  return
 }
 if(upright){
  for(let dy=0;dy<h;dy+=77){
   const size=Math.min(h-dy,77)
   c.drawImage(mat.rock,753,637,164,size*6,x-2,y+dy-10,width+4,size+1)
  }
  return
 }

 for(let dx=0;dx<width;dx+=18){
  const u=x+dx,size=Math.min(width-dx,18)
  const top=32+Math.round(8*Math.sin(u/64)+6*hash(u,y))
  const end=2+Math.round(hash(u,y,22)*8)
  const local=biome(u,y),band=materials[local].cap
  c.drawImage(materials[local].rock,638+(dx%144)*3.7,668,68,548,u,y-top,size,h+top+end)
  rect(u,y-top,size,4,band)
  for(let k=0;k<size;k+=4)rect(u+k,y-top-3,4,4+Math.floor(hash(u,k)*10),band)
  weathering(u,y-top,size,local,true)
  if(local&&hash(u,y,77)<.11)sprite('props',local*4+2,u,y+h+14,34)
 }
}
function waterAndWalls(){
 for(let i=0;i<streams.length;i++){
  if(streams[i]<cx-850||streams[i]>cx+1810)continue
  for(let y=cy-cy%3;y<cy+548;y+=3){
   let x=waterX(i,y),r=hash(i,y)
   const phase=y%480,src=phase<240?phase:477-phase
   c.drawImage(materials[biome(x,y)].rock,631,3+src*2.56,620,8,Math.round(x)-120,y,240,3)
   if(r<.24)rect(x-72+Math.floor(hash(i,y,9)*135)+Math.round(6*Math.sin(now*2+y)),y,5+r*24,1,'#b8f7f989')
  }
 }
 for(const p of bridges){
  if(Math.abs(p.x-cx-480)>650||Math.abs(p.y-cy-270)>366)continue
  let x=p.x-120,y=p.y-34
  c.drawImage(materials[biome(p.x,p.y)].rock,4,773,618,306,x-8,y-33,256,128)
  for(let dx of [0,240]){light(x+dx,y-22,54,'#f587197d');rect(x+dx-3,y-28,7,10,'#ffe09e')}
 }
 for(const w of walls)if(w.x+w.w>=cx&&w.x<cx+960&&w.y+w.h>=cy&&w.y<cy+590)drawBarrier(w)
}
