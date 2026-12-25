const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),gold='#ffd184',white='#fff1c6',mint='#68fbd2',ink='#0e0a10',keys={},art={};c.scale(2,2);c.imageSmoothingEnabled=false
const items=['Latte','Scone','Double shot'],sets=['Apron','Sootplate','Hearthguard','Sirenmail'],parts=['Hood','Coat','Boots']
let s=JSON.parse(localStorage.caldora5||'null')||{at:0,level:1,xp:0,g:30,bank:0,beans:3,milk:2,bag:[4,2,1],slot:0,books:[],gear:[0,0,0],blade:0,zone:0,inside:0,visited:[],fallen:{},picked:{},items:[],seen:[],started:false}
let opt=JSON.parse(localStorage.trailOptions5||'null')||{music:true,audio:true,touch:matchMedia('(pointer:coarse)').matches,fade:true}
s.played??=[0,0,0,0,0]
let mode='title',menu=null,focus=0,buttons=[],t=0,now=0,notice='',until=0,actors=[],foes=[],nodes=[],shots=[],fx=[],goal=null,stick=null,held={},prev={},ready=false
const save=()=>{if(actors[0]&&leader())s.position=[actors[0].x,actors[0].y];if(leader()&&!visiting){localStorage.caldora5=JSON.stringify(s)}localStorage.trailOptions5=JSON.stringify(opt)}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.5)
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function label(str,x,y,size=17,color=white,align='center'){c.font='bold '+size+'px monospace';c.textAlign=align;c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#090609';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)}
function box(x,y,w,h,lit=false){rect(x-2,y-2,w+4,h+4,'#070507');rect(x,y,w,h,lit?gold:'#987047');rect(x+2,y+2,w-4,h-4,lit?'#402518':'#100c13f5');for(let a of [x,x+w-4])for(let b of [y,y+h-4])rect(a,b,4,4,gold)}
let mouse={x:-1,y:-1}
const inside=(p,b)=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h
function button(str,x,y,w,h,fn,lit=false,size=16){let b={x:x-w/2,y:y-h/2,w,h,fn};buttons.push(b);lit||=inside(mouse,b);box(b.x,b.y,w,h,lit);label(str,x,y+1,size,lit?white:gold)}
function toast(str){notice=str;until=t+2.4;toastExpires=performance.now()+2600}
let toastExpires=0
function panel(title,info,rows,back=closeMenu){buttons=[];menu={title,info,rows,back};focus=0;goal=null}
function closeMenu(){buttons=[];menu=null;focus=0;save()}
function showMenu(){
buttons=[]
if(menu.work)return drawWork()
if(menu.title==='Choose a class')return chooseClass()
if(menu.skills!=null)return viewSkills(menu.skills)

rect(0,0,960,540,'#050308ac')
let {title,info,rows,back}=menu,all=[...rows,['‹  Back',back]],words=info.split(' '),ls=['']
for(let w of words){if(ls.at(-1).length+w.length>54)ls.push('');ls[ls.length-1]+=w+' '}
let h=94+ls.length*21+all.length*42,y=(540-h)/2
box(176,y,608,h);label(title,480,y+32,25,gold)
ls.forEach((l,i)=>label(l.trim(),480,y+66+i*21,16))
all.forEach(([str,fn],i)=>button(fn===fullscreen?fullscreenLabel():str,480,y+96+ls.length*21+i*42,498,36,fn,focus===i))
}
const inFullscreen=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement)
const fullscreenLabel=()=>inFullscreen()?'Exit fullscreen':'Fullscreen'
async function fullscreen(){
 const exiting=inFullscreen()
 const target=exiting?document:document.documentElement
 const toggle=exiting
  ? document.exitFullscreen||document.webkitExitFullscreen
  : target.requestFullscreen||target.webkitRequestFullscreen
 if(!toggle)return toast('This browser does not support fullscreen')
 try{await toggle.call(target)}
 catch{toast('Fullscreen blocked. Try opening the game in its own tab.')}
}
function settings(){
let rows=[['Music','music'],['All audio','audio'],['On-screen controls','touch'],['Transparent controls','fade']].map(([name,k])=>[name+'   '+(opt[k]?'ON':'OFF'),()=>{opt[k]=!opt[k];save();settings()}])
panel('Settings','',rows.concat([[fullscreenLabel(),fullscreen],['Controls',()=>controls(settings)]]),mode==='title'?closeMenu:pause)
}
function controls(back){panel('Controls','Move with WASD, arrows or left stick. Click a destination or a shop sign. Hold Space, mouse on a foe or A to strike. E or X interacts. Shift or B dodges. Q or Y uses your one item. Esc or Start opens the pack. Skills 1–4 or A, LB, RB, RT. Use the left stick to navigate menus. M opens the map. J opens the quest journal. Party invites are in the pack.',[],back)}
function pause(){if(!leader())return panel('Online party','The party leader manages travel, the shared cup and loot.',[['Journal',journal],['Party',partyMenu],['Settings',settings],['Class',()=>classMenu()]])
panel('Roaster’s pack  ·  Lv '+s.level,'Act '+(1+(objective()?.act??4))+'   •   XP '+s.xp+'/'+need()+'   •   '+s.beans+' beans   •   '+s.milk+' milk',[
['Active cup  ·  '+items[s.slot]+' ×'+s.bag[s.slot],bag],['Armor & blade',gear],['Main story & memories',journal],['Class  ·  '+classes[self().job].name,()=>classMenu()],['Online party',partyMenu],['Settings',settings],['Chapter map',mapMenu],[room?'Leave party':'Save & title',()=>{if(room)return socket.close();closeMenu();mode='title'}]],closeMenu)}
function bag(){panel('One active item','Equip one consumable. Use it with Q or tap its slot.',items.map((n,i)=>[(s.slot===i?'◆ ':'')+n+' ×'+s.bag[i]+'   '+['Heal 50%','Heal 25%','Power ×2 for 20s'][i],()=>{s.slot=i;closeMenu()}]),pause)}
function gear(){panel('Equipment','Best finds equip automatically. Three matching tiers give 25% more health. Blade +'+s.blade+' adds '+s.blade*2+' damage.',parts.map((n,i)=>[n+'  ·  '+setName(s.gear[i])+' +'+s.gear[i],()=>toast('Forged by Damien at the Vault')]),pause)}
const setName=n=>sets[n]
function readBook(i){panel(booksData[i][0],booksData[i][2],[])}
function books(){panel('Field books',s.books.length+' / 5 found. Search the shrines and the places where guardians fell.',booksData.map(([name,site],i)=>[s.books.includes(i)?name:'◇  '+site,()=>s.books.includes(i)?readBook(i):toast('Undiscovered')]))}
function shop(){panel('Starbucks  ·  Green Apron Supplies',s.g+' gold',items.concat('Milk').map((n,i)=>[n+'   '+[8,4,12,2][i]+' G',()=>{let cost=[8,4,12,2][i];if(s.g<cost)return toast('Need more gold');s.g-=cost;i===3?s.milk++:s.bag[i]++;shop();toast(n+' acquired')}]))}
function vault(){panel('Bean Vault',s.g+' gold in hand   •   '+s.bank+' stored safely',[['Deposit all',()=>{s.bank+=s.g;s.g=0;vault()}],['Withdraw all',()=>{s.g+=s.bank;s.bank=0;vault()}]])}
function brew(){panel('Craft at the roaster',s.beans+' beans   •   '+s.milk+' milk   •   '+s.g+' gold',[[2,1,0],[1,0,0],[4,0,0],[6,0,30+s.blade*10]].map(([b,m,g],i)=>[(items[i]||'Temper blade +'+(s.blade+1))+'   '+b+' beans'+(m?' + milk':'')+(g?' + '+g+' G':''),()=>{if(s.beans<b||s.milk<m||s.g<g)return toast('Missing ingredients');s.beans-=b;s.milk-=m;s.g-=g;i===3?s.blade++:s.bag[i]++;brew();toast('Crafted!')}]))}
let visiting=false,socket,room='',ids=['solo'],me='solo',remote={},lastNet=0,joining=false
const leader=()=>ids[0]===me,self=()=>actors.find(a=>a.id===me)||actors[0]
function partyMenu(){
panel('Online party  ·  '+ids.length+'/4',room?'Invite code '+room+'  •  '+(leader()?'Leader':'Guest')+'. Shared campaign, loot and travel.':'Start a party or open an invite link to join.',room?[['Copy invite link',async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]+'#'+room);toast('Invite copied')}catch{prompt('Invite link',location.href.split('#')[0]+'#'+room)}}],['Leave party',()=>socket.close()]]:[['Host online',()=>connect(Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(36)).join(''))],['Join by code',()=>{let code=prompt('Invite code');if(code)connect(code.trim())}]],pause)}
function connect(code){
if(socket||!code)return
joining=true
socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/party/'+encodeURIComponent(code))
socket.onmessage=e=>{
let m=JSON.parse(e.data)
if(m.full){toast('Party full');return}
if(m.ids){
let old=actors.length
ids=m.ids;me=m.id;room=code;joining=false
if(leader()){
if(cut>=0&&visiting)playVoice()
if(menu?.shared)workbench()
if(ids.length===1&&old===1)actors[0].id=me
actors=ids.map(id=>actors.find(a=>a.id===id)||hero(id,actors[0]?.x||480,actors[0]?.y||360))
scaleParty(old)
if(menu?.title.startsWith('Online'))partyMenu()
}else if(!actors.some(a=>a.id===me))closeMenu()
toast(ids.length+' / 4 online')
}else if(m.from){
 const cmd=m.input?.board
 if(cmd&&leader()&&menu?.work&&cmd.stop===s.at&&ids.includes(m.from)){
  const len=s.work.type==='C'?s.work.n+2:s.work.a.length
  if(Number.isInteger(cmd.tile)&&cmd.tile>=0&&cmd.tile<len)operate(cmd.tile)
 }else if(!cmd)remote[m.from]=m.input
}
else if(m.world){
visiting=true
let oldCut=cut,boardOpen
;[s,actors,foes,nodes,shots,fx,t,cut,notice,until,film,boardOpen]=m.world
if(boardOpen&&s.work){
 if(!menu?.shared)menu={work:true,title:objective().name,shared:true,cursor:s.work.at}
 s.work.at=menu.cursor
}else if(menu?.shared)menu=null
for(const sound of m.sounds||[])localEffect(...sound)
if(oldCut!==cut){playVoice();if(cut>=0)menu=null}
mode='play'
}}
socket.onclose=()=>{let guest=!leader();socket=null;joining=false;room='';me='solo';ids=[me];remote={};if(guest||visiting)location.replace(location.pathname+'?solo='+Date.now());else{scaleParty(actors.length);actors=actors.slice(0,1);if(actors[0])actors[0].id=me;closeMenu();toast('Party disconnected')}}
}
function scaleParty(old){for(let f of foes){let r=(1+.7*(ids.length-1))/(1+.7*(Math.max(1,old)-1));f.hp*=r;f.max*=r}}
const need=()=>25+s.level*9,hp=()=>Math.round((100+s.level*4+s.gear.reduce((a,b)=>a+b*11,0))*(s.gear[0]&&new Set(s.gear).size===1?1.25:1))
const hero=(id,x,y)=>({id,x,y,hp:hp(),job:0,cool:[0,0,0,0],cd:0,dash:0,immune:0,buff:0,face:1,energy:100})
function use(a){
if(!a||!a.hp||a.used>t)return
let i=s.slot;if(!s.bag[i])return toast('Your cup is empty')
if(i===2)a.buff=t+20;else a.hp=Math.min(hp(),a.hp+hp()*(i?.25:.5))
s.bag[i]--;a.used=t+.5
}
function reward(f){
soundAt(f.big?16:19,f,.53)
if(f.key)s.fallen[f.key]=true
s.xp+=f.big?65:4;s.g+=f.big?80:2
while(s.xp>=need()){s.xp-=need();s.level++;toast('Level '+s.level)}
if(f.big){s.bag[0]+=2;actors.forEach(a=>a.hp=hp())}
if(Math.random()<.1)s.bag[0]++
}
function hurt(a,n){if(a.immune>t||a.guard>t||!a.hp)return;soundAt(20,a,.38);a.hp=Math.max(0,a.hp-n);a.immune=t+.65}
function move(a,x,y,speed){let d=Math.hypot(x,y)||1;displace(a,speed*x/d,speed*y/d/1.5)}


function fight(f,dt){
 const a=actors.filter(a=>a.hp).sort((a,b)=>dist(a,f)-dist(b,f))[0]
 if(!a||f.frozen>t)return
 let d=dist(a,f)
 if(!dungeon()&&(d>274&&f.hit<t-.8||!clearPath(f,a))){
  const x=f.home.x+24*Math.sin(t+f.home.y),y=f.home.y+11*Math.cos(t+f.home.x)
  if(Math.hypot(f.x-x,f.y-y)>4)move(f,x-f.x,y-f.y,30*dt)
  return
 }
 f.face=a.x>f.x?-1:1
 if(f.idArt===11&&d<165&&t>=(f.leap||0)){f.leap=t+3;f.charging=t+.24}
const phase=f.boss===3?(f.hp<=f.max/2?2:1):f.big?Math.min(3,1+Math.floor((1-f.hp/f.max)*3)):1
 if(phase!==f.phase){
  creatureSound(f);f.phase=phase
  if(f.boss===3){
   shots=[];node(191,370,'relief','Relief rune',{id:29})
   episode('Overpressure');return
  }
  toast(f.name+' • Phase '+phase)
 }
 if(f.big&&t>=(f.surge||0)){
  f.surge=t+4.1-phase*.48
  const zones=[{x:a.x,y:a.y}]
  if(f.boss===1)zones.push({x:960-a.x,y:540-a.y+150})
  if(f.boss===3&&phase===2)zones.push({x:a.x+157,y:a.y},{x:a.x-157,y:a.y})
  f.warning={zones,end:t+1.25,band:f.boss===0}
 }
 if(f.warning&&t>=f.warning.end){
  for(let p of actors)for(let z of f.warning.zones)if(f.warning.band?Math.abs(p.y-z.y)<35:dist(p,z)<98)hurt(p,23+f.lv)
  delete f.warning
 }
if(!f.big)for(let other of foes){
if(f===other||Math.abs(other.x-f.x)>43)continue
let gap=dist(f,other)
if(gap<43)move(f,f.x-other.x,f.y-other.y,dt*(43-gap)*3)
}
if(d>(f.big?78:f.idArt===9?210:36))move(f,a.x-f.x,(a.y-f.y)*1.5,dt*(f.big?38+phase*12:f.charging>t?358:f.idArt===10?52:65+f.lv%7*6))
if(d<390&&t>(f.call??0)){creatureSound(f);f.call=t+5+Math.random()*4}
if(t>=f.cd&&clearPath(f,a)){
if(d<105)creatureSound(f)
if(d<(f.big?92:48))hurt(a,Math.round((f.big?18:8)+f.lv*.39))
if(f.big||f.idArt===9||f.idArt===15){
let count=f.big?(f.boss===2?8+phase*2:phase*4):1
for(let i=0;i<count;i++){let r=(f.boss===2?t:Math.atan2(a.y-f.y,a.x-f.x))+i*Math.PI*2/count;shots.push({x:f.x,y:f.y,vx:Math.cos(r)*190,vy:Math.sin(r)*190,life:t+3,power:9+f.lv*.4})}}
f.cd=t+(f.big?2.3-phase*.48:1.35)
}}
function step(dt,input){
t+=dt
fieldTick(dt)
for(let a of actors)if(!a.hp&&actors.some(b=>b.hp&&dist(a,b)<65)){a.hp=hp()*.35;a.immune=t+2;toast('Ally revived')}
for(let a of actors){
if(!a.hp)continue
let p=a.id===me?input:remote[a.id]||{},x=Number(p.x)||0,y=Number(p.y)||0,hit=p.hit
if(Number.isInteger(p.job)&&classes[p.job]&&(!a.assigned||inTown())){a.job=p.job;a.assigned=true}
if(Number.isInteger(p.skill)&&p.skill>=0&&p.skill<=3){ability(a,p.skill);p.skill=-1}
if(a.id===me&&goal?.follow){
 const f=goal.follow
 if(!foes.includes(f)||x||y)goal=null
 else if(dist(a,f)<(a.job===2?393:99)&&clearPath(a,f)){goal=null;hit=true}
 else if(dist(f,goal)>20){goal={x:f.x,y:f.y,follow:f}}
}
if(a.id===me&&goal){

if(!goal.route)goal.route=clickRoute(a,goal)
if(x||y)goal=null
else if(!goal.route){goal=null;toast('Follow the trail')}
else if(goal.route?.length){
 while(goal.route.length&&dist(a,goal.route[0])<.15)goal.route.shift()
 const to=goal.route[0]||goal
 x=to.x-a.x;y=(to.y-a.y)*1.5
}
else if(dist(a,goal)<(goal.fn?58:8)&&clearPath(a,goal)){let fn=goal.fn;goal=null;fn?.();if(menu||cut>=0||!actors.includes(a))return}
else{x=goal.x-a.x;y=(goal.y-a.y)*1.5}}
if(p.use){use(a);p.use=false}
if(p.interact){
 const n=nodes.find(n=>dist(n,a)<86&&['fruit','switch','relief'].includes(n.kind))
 if(n&&clearPath(a,n))collect(n)
 p.interact=false
 if(cut>=0||!actors.includes(a))return
}
a.energy=Math.min(100,a.energy+dt*22)
if(p.dash&&a.energy>=35&&t>a.dash+.3){a.energy-=35;a.dash=t+.18;a.immune=t+.32}
if(x)a.face=Math.sign(x)
a.walk=!!(x||y)
if(a.walk){
 let speed=dt*Math.min(1,Math.hypot(x,y))*(a.dash>t?610:wild()?199:173)
 if(goal&&a.id===me)speed=Math.min(speed,Math.hypot(x,y))
 move(a,x,y,speed)
}
if(hit)ability(a,0)
if(a.id===me&&a.walk&&!goal&&!s.inside&&!foes.length){
 const exit=nodes.find(n=>n.story&&!n.id)
 if(exit&&dist(a,exit)<21){collect(exit);return}
}
}
if(objective()?.boss!=null&&objective().zone===s.zone&&!foes.length){shots=[];progress();return}
for(let f of foes.slice())fight(f,dt)
if(cut>=0)return
for(let b of shots){b.x+=dt*b.vx;b.y+=dt*b.vy;if(blocked(b.x,b.y)){b.life=0;continue}for(let a of actors)if(Math.hypot(a.x-b.x,a.y-b.y)<20){hurt(a,b.power);b.life=0}}

shots=shots.filter(b=>b.life>t);fx=fx.filter(b=>b.end>t)
if(!actors.some(a=>a.hp)){
 s.g=Math.floor(s.g*.9);enter(s.zone);toast('Rescued • Lost 10% of carried gold')
}
}
let cx=0,cy=0,viewScale=1
const glyph={P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],E:[31,16,16,30,16,16,31],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],A:[14,17,17,31,17,17,17]}
function title(){
c.drawImage(art.title,0,0,960,540)
for(let i=0;i<60;i++){
let y=(i*97+now*(16+i%23))%165
rect((i%2?885:75)+Math.sin(i*6.6+now)*y*.39,322-y,3,3,'rgba(255,179,65,'+(1-y/165)+')')}
for(let i=0;i<16;i++){
let f=(now*.42+i/16)%1
rect(496+Math.round(Math.sin(f*7+now)*7),35-f*38,4,4,'rgba(255,231,165,'+(.42*(1-f))+')')
}
let b={x:296,y:451,w:368,h:80,fn:begin};buttons.push(b)
c.save();c.shadowColor='#ffae3d';c.shadowBlur=inside(mouse,b)?18:7+Math.sin(now*3)*3
;[...'PRESS START'].forEach((l,i)=>glyph[l]?.forEach((row,y)=>{for(let x=0;x<5;x++)if(row&(16>>x))rect(350+i*24+x*4,476+y*4,4,4,y>4?gold:white)}))
c.restore()
for(let j of [-1,1]){
for(let i=0;i<5;i++)rect(480+j*(153+i*4),488-4*Math.min(i,4-i),4,4+8*Math.min(i,4-i),gold)
rect(j<0?260:662,489,38,2,'#ae692d')
}
button('⚙  Settings',103,490,158,42,settings,false,17)
button(fullscreenLabel(),852,490,174,42,fullscreen,false,17)
}
function begin(){
if(!ready)return

mode='play';until=0;enter(s.zone,s.position,s.inside)
if(opt.job==null)classMenu(true);else welcome()
}
let requestInteract=false,useOnce=false,mouseHit=false
function useInput(){useOnce=true}
function action(k){
unlock()
if(k==='f')return fullscreen()
if(menu){
if(menu.work)return workKey(k)
let count=menu.rows.length+1
if(k==='escape'||k==='m'&&menu.title==='Chapter map'||k==='j'&&menu.title==='Caldora')return menu.back()
if(k==='arrowdown'||k==='s'||k==='arrowright'||k==='d')focus=(focus+1)%count
if(k==='arrowup'||k==='w'||k==='arrowleft'||k==='a')focus=(focus+count-1)%count
if(['enter',' ','e'].includes(k))(menu.rows[focus]?.[1]||menu.back)()
return}
if(mode==='title'){if(['enter',' '].includes(k))begin();if(k==='escape')settings();return}
if(cut>=0){if(k==='r')playVoice();else if(k==='escape'){nextScene(true)}else if(['enter',' ','e'].includes(k))nextScene();return}
if(k==='escape'||k==='i'||k==='enter')pause()
if(k==='q')useInput()
if('1234'.includes(k))skillRequest=Number(k)-1
if(k==='m'&&leader())mapMenu()
if(k==='j')journal()
if(k==='e'){if(leader())interact(self());else requestInteract=true}
}
onkeydown=e=>{let k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey)return;if(k===' '||k.startsWith('arrow'))e.preventDefault();keys[k]=1;if(!e.repeat)action(k)}
onkeyup=e=>keys[e.key.toLowerCase()]=0
onblur=()=>{for(let k in keys)keys[k]=0;held={};stick=null;mouseHit=false}
function point(e){let b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*960/b.width,y:(e.clientY-b.top)*540/b.height}}
canvas.onpointermove=e=>{let p=point(e);mouse=p;canvas.style.cursor=buttons.some(b=>inside(p,b))?'pointer':'default';if(stick?.id===e.pointerId){stickMove(p)}}
let fullscreenPointer=null
canvas.onpointerdown=e=>{
unlock();canvas.setPointerCapture(e.pointerId)
let p=point(e),b=buttons.slice().reverse().find(b=>inside(p,b));mouse=p
// Touch browsers grant fullscreen activation on release.
if(b?.fn===fullscreen){fullscreenPointer=e.pointerId;return}
if(b){b.fn();return}
if(menu||mode==='title')return
if(cut>=0){if(!opt.touch||p.y>356&&p.x>64&&p.x<896)nextScene();return}
if(opt.touch){
if(p.x<308&&p.y>230){
 stick={id:e.pointerId,ox:clamp(p.x,72,234),oy:clamp(p.y,293,458),x:0,y:0}
 if(Math.hypot(p.x-112,p.y-419)<82){stick.ox=112;stick.oy=419}
 stickMove(p);return
}
let ix=touchKeys.findIndex(([x,y,r])=>Math.hypot(p.x-x,p.y-y)<r+9)
if(ix===0){held[e.pointerId]='hit';skillRequest=0;return}
if(ix>0){skillRequest=ix;return}
if(Math.hypot(p.x-669,p.y-449)<41){held[e.pointerId]='dash';return}
if(Math.hypot(p.x-680,p.y-365)<41){action('e');return}
}
p.x=p.x/viewScale+cx;p.y=p.y/viewScale+cy
const targetFoe=foes.find(f=>Math.abs(p.x-f.x)<(f.big?66:27)&&p.y<f.y+12&&p.y>f.y-(f.big?131:55))
if(targetFoe){
 mouseHit=true
 if(leader())goal={x:targetFoe.x,y:targetFoe.y,follow:targetFoe}
}
else {
 let n=nodes.filter(n=>n.kind!=='sign'&&Math.abs(p.x-n.x)<46&&p.y<n.y+18&&p.y>n.y-(n.kind==='service'?236:92)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(leader())goal=n?{x:n.x,y:n.y,fn:()=>collect(n)}:p
 else if(n)requestInteract=true
}
}
canvas.onpointercancel=canvas.onpointerup=e=>{
 if(e.pointerId===fullscreenPointer){
  fullscreenPointer=null
  if(e.type==='pointerup'&&buttons.some(b=>b.fn===fullscreen&&inside(point(e),b)))fullscreen()
 }
 mouseHit=false;delete held[e.pointerId];if(stick?.id===e.pointerId)stick=null
}
function inputs(){
let pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean),x=0,y=0,hit=false,dash=false
if(pad){
let down=i=>pad.buttons[i]?.pressed
for(let [i,k] of [[0,' '],[1,'escape'],[2,'e'],[3,'q'],[9,'enter'],[4,'2'],[5,'3'],[7,'4'],[8,'m']]){
if(down(i)&&!prev[i]&&(i!==1||menu||cut>=0))action(i===3&&cut>=0?'r':k);prev[i]=down(i)}
x=Math.abs(pad.axes[0])>.18?pad.axes[0]:0;y=Math.abs(pad.axes[1])>.18?pad.axes[1]:0
let axis=Math.abs(x)>Math.abs(y)?x:y
if(menu&&Math.abs(axis)>.5&&!prev.axis)action(axis<0?'arrowup':'arrowdown')
prev.axis=Math.abs(axis)>.5
hit=down(0);dash=down(1)
}
let heldKeys=Object.values(held),use=useOnce;useOnce=false
let skill=skillRequest;skillRequest=-1
if(menu||cut>=0)return {job:opt.job}
let [ax,ay]=analog()
return {skill,job:opt.job,x:x+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft)+ax,y:y+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup)+ay,hit:!!(hit||keys[' ']||mouseHit||heldKeys.includes('hit')),dash:!!(dash||keys.shift||heldKeys.includes('dash')),use}
}
let last=0,bufferUse=false
function frame(ms){
const elapsed=Math.min(1,(ms-last)/1000)
let dt=Math.min(.05,elapsed);last=ms;now=ms/1000;buttons=[]
if(mode==='play'&&leader()&&!document.hidden&&(!menu||menu.work)&&!film?.replay){
 const act=objective()?.act??(film?.name==='The Second Pour'?4:null)
 if(act!=null)s.played[act]+=elapsed
}
let input=inputs()
if(mode==='title'){t+=dt;title()}
else{

if(leader()&&cut<0&&(!menu||ids.length>1&&!menu.work))step(dt,input)
bufferUse||=input.use;if(input.skill>=0)queued=input.skill
if(socket?.readyState===1&&room&&ms-lastNet>48){
lastNet=ms;socket.send(JSON.stringify(leader()?{world:[s,actors,foes,nodes,shots,fx,t,cut,notice,until,film,!!menu?.work],sounds:mixer.events.splice(0)}:{...input,skill:queued,use:bufferUse,interact:requestInteract}));bufferUse=false;requestInteract=false;queued=-1}
world()}
if(menu)showMenu()
if(until>t&&(!leader()||performance.now()<toastExpires)&&cut<0&&!menu?.work)label(notice,480,menu?518:454,17,mint)
if(joining)label('Joining party…',480,270,26)
mixAudio()
requestAnimationFrame(frame)}
async function load(name){
 let img=art[name]=new Image()
 img.src=name+'.webp'
 try{await img.decode()}catch{img.src=name+'.webp?retry';await img.decode()}
}
prepareAudio()
label('Roasting…',480,270,24)
window.addEventListener('pagehide',()=>{if(leader()&&mode==='play')save()})
Promise.all(['caldora','title',...roomArt,'heroes',...roads.map(r=>r.image),'vaults','depths','crown','skills'].map(load)).then(()=>{
 buildPaths();bakeArt();ready=true;requestAnimationFrame(frame)
}).catch(error=>{
 console.error(error)
 rect(0,0,960,540,ink);label('A shipment was lost. Tap to retry.',480,270,22)
 canvas.onpointerdown=()=>location.reload()
})
setInterval(()=>{if(leader()&&mode==='play')save()},5000)
