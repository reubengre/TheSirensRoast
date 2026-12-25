// Coordinates stay in 960 × 540 game units. The backing store is 1920 × 1080.
const roomArt=['bank','supplies','roaster','ledger','chapel','tavern']
const large=[],frames=[],maps=[],halls=[],houses=[]
function bake(image,sx,sy,sw,sh,w,h){
 const out=document.createElement('canvas')
 out.width=w;out.height=h
 const g=out.getContext('2d')
 g.imageSmoothingQuality='high'
 g.drawImage(image,sx,sy,sw,sh,0,0,w,h)
 return out
}
function bakeArt(){
 const bounds=[[36,45,261,263],[322,44,294,264],[654,44,259,265],[974,46,225,265],
 [41,350,256,270],[364,347,214,274],[637,347,259,271],[993,346,189,271],
 [78,716,190,160],[347,695,230,180],[716,682,161,196],[931,666,279,210],
 [19,919,277,309],[314,912,297,305],[638,908,271,322],[949,925,264,302]]
 for(let i=0;i<16;i++){
  const x=[0,313,625,942][i%4],y=[0,311,623,938][i>>2]
  bounds.push([x,y,310,310])
 }
 bounds.forEach(([x,y,w,h],i)=>{
  const img=i<16?art.heroes:art.caldora
  frames.push(bake(img,x,y,w,h,Math.round(w*58/h),58))
  large.push(bake(img,x,y,w,h,Math.round(w*178/h),178))
 })
 for(const p of roads)maps.push(art[p.image])
 for(const img of [art.vaults,art.depths,art.crown])for(let i=0;i<4;i++)
  halls.push(bake(img,i%2*836+3,Math.floor(i/2)*470+4,830,462,830,462))
 for(const name of roomArt)houses.push(art[name])
}
function crew(i,x,y,h,flip=false){
 const f=(h>=84?large:frames)[i],w=2*Math.round(f.width*h/(2*f.height))
 c.save();c.translate(2*Math.round(x/2),2*Math.round(y/2));if(flip)c.scale(-1,1)
 c.drawImage(f,-Math.round(w/2),-h,w,h);c.restore()
}
function light(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function gem(x,y,color=gold){
 for(let k=-3;k<=3;k++)rect(x-8+Math.abs(k)*2,y+k*2,16-Math.abs(k)*4,2,ink)
 for(let k=-2;k<=2;k++)rect(x-5+Math.abs(k)*2,y+k*2,10-Math.abs(k)*4,2,color)
 rect(x-2,y-2,2,2,white)
}
function actor(a){
 const player=!!a.id,i=player?a.job:a.idArt
 const {x,y}=a,h=player?52:a.big?148:i===8?30:i===9||i===10?36:44
 if(!a.hp){label('✚',x,y-22,22);return}
 c.fillStyle='#090d1b84';c.beginPath();c.ellipse(x,y,h*.42,h*.12,0,0,7);c.fill()
 let bob=Math.sin(t*(a.walk?18:5)+x*.02)
 if(a.immune>t&&a.immune<t+.32||a.hit>t)c.globalAlpha=.55
 if(a.boss===3&&a.phase===2)light(x,y-66,132,'#ff5a15bf')
 crew(i,x,y-(a.walk?Math.abs(bob)*5:bob*1.6),h,a.face<0)
 c.globalAlpha=1
 if(a.guard>t||a.haste>t||a.frozen>t)circle(x,y-h/2,h*.58,'#96f4f514',a.frozen>t?mint:gold)
 if((!player&&a.hp<a.max)||ids.length>1){
  const w=a.big?84:40
  rect(x-w/2-1,y-h-13,w+2,6,ink)
  rect(x-w/2,y-h-12,w*a.hp/(player?hp():a.max),4,player?mint:'#ef5048')
  if(player)label('P'+(actors.indexOf(a)+1),x,y-h-23,13)
 }
 if(player&&a.cd>t+.15){
  c.strokeStyle=white;c.lineWidth=4;c.beginPath();const start=(a.cd-t)*17;c.ellipse(x,y-21,77,43,0,start,start+3.4);c.stroke()
 }
}
function target(n,active){
 const {x,y,kind}=n,near=inReach(self(),n)
 if(wild()&&(x<cx-20||x>cx+960/viewScale+20||y<cy+40||y>cy+540/viewScale+80))return
 if(kind==='switch'||kind==='story'||kind==='relief'||kind==='vendor'){
  if(n.id){
   if(n.id===28)light(x,y-31,73,'#ff9f32a1')
   crew(n.id,x,y,n.id>=29?44:64,n.id<28)
  }
 }else if(kind==='local'){
  crew(n.id,x,y+Math.sin(now*3)*2,52,true)
 }else if(kind==='service'){
  const type=entrance()[2],py=[245,195,308,289,310,294][type]
  c.save()
  if(type<2){
   // Clip at the back edge of the desk so the counter stays in front.
   c.beginPath();c.rect(0,0,960,type===0?210:165);c.clip()
  }
  crew(n.id,x,py,96,true)
  c.restore()
  if(!near&&!active)label(n.name,x,py-114,17,gold)
 } else if(kind==='book'){light(x,y-12,26,'#ffd14473');crew(30,x,y,33)}
 else if(kind==='fruit'){
  for(let j of [-1,1])circle(x+j*5,y-5,6,'#cd4142',ink)
  rect(x-1,y-14,8,5,'#97cb58')
 }
 if(kind==='leave'){button('Exit',x,461,106,33,()=>{if(leader())goal={x,y,fn:()=>collect(n)}},active);return}
 const top=y-(kind==='service'?27:kind==='fruit'?25:n.id?76:44)
 if(active){light(x,top,23,'#ffd85a7a');gem(x,top+3*Math.sin(now*4))}
 else if(kind==='door')gem(x,top,mint)
 if(near||active||kind==='switch'||kind==='door'||kind==='vendor'||kind==='return'){
  const str=(near?(opt.touch?'Use  ':'E  '):'')+n.name
  const px=clamp(x,cx+str.length*5+10,cx+960/viewScale-10-str.length*5)
  label(str,px,top-(active||kind==='door'?19:0),wild()?17:15,near?mint:white)
 }
}
function world(){
 const a=self()
 if(!a)return
 viewScale=wild()?.84:1
 const camera=(v,limit)=>Math.round(clamp(v,0,limit)*viewScale*2)/(viewScale*2)
 cx=wild()?camera(a.x-480/viewScale,W-960/viewScale):0
 cy=wild()?camera(a.y-295/viewScale,H-540/viewScale):0
 c.save();c.scale(viewScale,viewScale);c.translate(-cx,-cy)
 if(wild())c.drawImage(maps[s.zone],0,0,W,H)
 else c.drawImage(dungeon()?halls[s.zone-7]:houses[entrance()[2]],0,0,960,540)
 if(s.zone===0&&!s.inside&&s.at===0&&cut<0){
  crew(22,469,393,54,true)
  crew(16,523,406,56,true)
 }
 if(wild()&&s.zone<2){
  const [x,y]=s.zone?[557,550]:[1159,610]
  for(let j of [-1,1])light(x+j*(s.zone?168:79),y-52,62+6*Math.sin(now*4),'#ffa32e55')
  for(let k=0;k<12;k++){
   const f=(now*.29+k/12)%1
   rect((s.zone?225:348)+Math.round(Math.sin(f*6+now)*6), (s.zone?99:211)-f*65,5,6,'rgba(230,224,200,'+(.42-f*.4)+')')
  }
 }
 const [task,aim]=mission()
 if(s.zone===0&&s.at>0&&!s.inside)crew(28,404,409,64)

 if(cut<0){
  fieldArt()
  for(let n of nodes)target(n,n===aim)
  for(let f of foes)if(f.warning)for(let z of f.warning.zones){
   if(f.warning.band)rect(92,z.y-35,776,70,'#ff573977')
   else {c.fillStyle='#f4352944';c.strokeStyle='#ff893d';c.lineWidth=2;c.beginPath();c.ellipse(z.x,z.y,98,65,0,0,7);c.fill();c.stroke()}
  }
  if(aim?.idArt!=null&&!aim.big)gem(aim.x,aim.y-59+3*Math.sin(now*4))
  for(let p of [...actors,...foes].sort((a,b)=>a.y-b.y))actor(p)
  for(let b of shots){circle(b.x,b.y,7,'#db4323',gold);rect(b.x-2,b.y-2,4,4,white)}
  effects()
 }
 c.restore()
 const shade=c.createRadialGradient(480,260,155,480,260,586)
 shade.addColorStop(0,'#09112200');shade.addColorStop(1,'#070d1e69');c.fillStyle=shade;c.fillRect(0,0,960,540)
 if(wild())for(let i=0;i<32;i++){
  const x=(1267*i+Math.sin(now+i)*12)%960,y=(321*i+now*(s.zone===4?31:4))%540
  if(s.zone===4)rect(x,y,3,3,'#fffdeeaf')
  else if(Math.sin(now*2+i)>.4){light(x,y,10,'#ffde6466');rect(x,y,2,2,'#fff7ac')}
 }
 if(s.zone===0&&s.at===0)for(let i=0;i<105;i++){
  const x=(i*151+1100-now*69%1100)%1100,y=(i*853+now*285)%550
  rect(x,y,1,7,'#b3d2de59')
 }
 if(!objective())light(354,113,512,'#ffce782f')
 if(cut>=0)return cutscene()
 if(!menu)hud(a,task,aim)
}
function hud(a,task,aim){
 // Narrow status strip leaves both edges of the trail visible.
 box(14,13,183,46)
 crew(a.job,40,54,36)
 rect(67,21,118,13,'#44232a');rect(67,21,118*a.hp/hp(),13,'#c5363d')
 rect(67,22,118*a.hp/hp(),3,'#fc7663')
 label(Math.ceil(a.hp)+'/'+hp(),126,28,12)
 rect(67,41,118,6,'#302631');rect(67,41,118*a.energy/100,6,'#f2c05e')
 label('Lv '+s.level+'   '+s.g+' G'+(ids.length>1?'   '+ids.length+'P':''),19,75,15,gold,'left')
 const place=dungeon()?areas[s.zone]:s.inside?entrance()[3]:roads[s.zone].name
 rect(318,10,324,49,'#070c17bc')
 label((objective()?['I','II','III','IV','V'][objective().act]+'  ·  ':'')+place,480,23,16,gold);label(task,480,45,15)
 buttons.push({x:318,y:10,w:324,h:49,fn:journal})
 if(aim&&aim.kind!=='leave'){
  const dx=aim.x*viewScale-cx*viewScale-480,dy=(aim.y-cy)*viewScale-270,k=Math.max(Math.abs(dx)/449,Math.abs(dy)/184)
  if(k>1)gem(480+dx/k,270+dy/k)
 }
 const f=foes.find(f=>f.big&&dist(f,a)<550)
 if(f){label(f.boss===3?(f.phase===1?'I • Bitter Reign':'II • Overpressure'):f.name+' • '+f.phase+'/3',480,78,15);rect(365,90,230,7,ink);rect(366,91,228*f.hp/f.max,5,'#e84649')}
 button('   '+s.bag[s.slot],738,33,64,38,useInput);crew(31,724,47,29)
 label(items[s.slot]+(a.buff>t?' ×2':''),738,68,13,mint)
 if(leader())button('Map',820,33,76,38,mapMenu)
 button('☰',911,33,59,38,pause,false,22)
 combatBar(a)
}
function cutscene(){
 buttons=[]
 const {who,text:txt}=cue(),id=portraits[who]
 rect(0,0,960,540,'#080d1b99')
 rect(0,0,960,43,ink)
 label(film.name,480,23,19,gold)
 const off=Math.max(0,1-(performance.now()-beatStart)/420)**2*46
 const largeBoss=who>=8&&who<=11
 light(590,245,204,largeBoss?'#ff783769':'#ffc6685e')
 crew(self().job,318-off,336,124)
 crew(id,605+off,336+Math.sin(now*4)*3,largeBoss?229:144,who!==12)
 box(65,357,830,157)
 label(castNames[who]+(titles[who]?'  /  '+titles[who]:''),96,384,19,gold,'left')
 const words=txt.split(' '),rows=['']
 for(const word of words){if(rows.at(-1).length+word.length>67)rows.push('');rows[rows.length-1]+=word+' '}
 rows.forEach((row,i)=>label(row,96,416+i*24,18,white,'left'))
 button(opt.touch?'Replay voice':'Replay  R / Y',110,76,164,38,playVoice)
 label((film.at+1)+' / '+scenes[film.name].length,124,490,14,gold)
 if(leader()){
  button('Skip scene',859,76,150,38,()=>nextScene(true))
  label(opt.touch?'Tap text to continue  ›':'Continue  ›',858,489,16,mint,'right')
 }else label('Waiting for party leader',850,489,15,mint,'right')

}
