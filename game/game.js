const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),gold='#ffd184',white='#fff1c6',mint='#68fbd2',ink='#0e0a10',keys={},art={};c.imageSmoothingEnabled=false
const lines=["Can you hear me? Don't close the last valve!", "They feed the boilers with stolen dreams.", "Bring that cup to the cathedral.", "Break the seals. I'll send the sleepers home.", "The crown's taking over! Break it, now!", "It's over. Listen to them waking up."]
const areas=['Pike Cellars','Cascara Cloister','Blonde Bastion','Mocha Mines','Caramel Keep','Nitro Cistern','Reserve Reliquary','Espresso Foundry','Verona Vault','Sumatra Spire','Midnight Mill','Cathedral of Foam']
const lore=[
'The first cup was a loan. One hour awake, one dream returned at sunrise. The Siren kept the ledger in sea salt.',
'Gwen found a pearl in her basket. When she held it to her ear, she heard her sister dreaming of harvest.',
'The abbots changed a single word on the cups. Where the glaze once read “borrowed”, it now reads “sold”.',
'At midnight the grinders speak in children’s voices. We have been ordered to grease the gears with chocolate.',
'Burnt sugar seals the cracks in the pipes. Beneath the crust I found the name of every sleeper on my street.',
'The cold brew tanks are full of stars. Last night I watched an entire summer rise through the bubbles.',
'Our green aprons once meant safe passage. Now the guards search every pocket for stolen sleep.',
'The brass knights are hollow. A single frightened dream turns each of their pressure wheels.',
'My mother left me a vault key. Inside was a paper cup, still warm, marked with my childhood name.',
'Her two tails turn the mill in opposite directions. One unwinds a dream. The other winds it into a coin.',
'The guild calls her a monster. Who bolted the crown to her skull? My father did. I held the lamp.',
'Her name is Mara. Strike the crown when the last bell falls silent. Let the sea take back its foam.']
const items=['Latte','Scone','Double shot'],sets=['Apron','Copper','Reserve','Siren'],parts=['Hood','Coat','Boots']
let s=JSON.parse(localStorage.roastSave||'null')||{seal:0,room:0,level:1,xp:0,g:30,bank:0,beans:3,milk:2,bag:[4,2,1],slot:0,books:[],gear:[0,0,0],blade:0,place:0,started:false}
let opt=JSON.parse(localStorage.roastOptions||'null')||{music:true,audio:true,touch:matchMedia('(pointer:coarse)').matches,fade:true}
let mode='title',menu=null,focus=0,buttons=[],t=0,now=0,notice='',until=0,actors=[],foes=[],nodes=[],shots=[],fx=[],goal=null,cut=-1,endCut=0,after,stick=null,held={},prev={},ready=false
const save=()=>{if(leader()&&!visiting)localStorage.roastSave=JSON.stringify(s);localStorage.roastOptions=JSON.stringify(opt)}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.5)
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function label(str,x,y,size=17,color=white,align='center'){c.font='bold '+size+'px monospace';c.textAlign=align;c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#090609';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)}
function box(x,y,w,h,lit=false){rect(x-2,y-2,w+4,h+4,'#070507');rect(x,y,w,h,lit?gold:'#987047');rect(x+2,y+2,w-4,h-4,lit?'#402518':'#100c13f5');for(let a of [x,x+w-4])for(let b of [y,y+h-4])rect(a,b,4,4,gold)}
let mouse={x:-1,y:-1}
const inside=(p,b)=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h
function button(str,x,y,w,h,fn,lit=false,size=16){let b={x:x-w/2,y:y-h/2,w,h,fn};buttons.push(b);lit||=inside(mouse,b);box(b.x,b.y,w,h,lit);label(str,x,y+1,size,lit?white:gold)}
function toast(str){notice=str;until=t+2.4;toastExpires=performance.now()+2600}
let toastExpires=0
function panel(title,info,rows,back=closeMenu){menu={title,info,rows,back};focus=0;goal=null}
function closeMenu(){menu=null;focus=0;save()}
function showMenu(){
buttons=[]
if(menu.title==='Choose a class')return chooseClass()
if(menu.skills!=null)return viewSkills(menu.skills)
if(menu.title==='The coffee roads')return atlas()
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
panel('Roaster’s pack  ·  Lv '+s.level,'Seals '+s.seal+'/12   •   XP '+s.xp+'/'+need()+'   •   '+s.beans+' beans   •   '+s.milk+' milk',[
['Active cup  ·  '+items[s.slot]+' ×'+s.bag[s.slot],bag],['Armor & blade',gear],['Journal  /  Quests & memories',journal],['Class  ·  '+classes[self().job].name,()=>classMenu()],['Online party',partyMenu],['Settings',settings],['World map  /  Waypoints',mapMenu],[room?'Leave party':'Save & title',()=>{if(room)return socket.close();closeMenu();mode='title'}]],closeMenu)}
function bag(){panel('One active item','Equip one consumable. Use it with Q or tap its slot.',items.map((n,i)=>[(s.slot===i?'◆ ':'')+n+' ×'+s.bag[i]+'   '+['Heal 50%','Heal 25%','Power ×2 for 20s'][i],()=>{s.slot=i;closeMenu()}]),pause)}
function gear(){panel('Equipment','Best finds equip automatically. Three matching tiers give 25% more health. Blade +'+s.blade+' adds '+s.blade*2+' damage.',parts.map((n,i)=>[n+'  ·  '+setName(s.gear[i])+' +'+s.gear[i],()=>toast('Found in dungeon caches')]),pause)}
const setName=n=>sets[Math.ceil(n/4)]||sets[3]
function books(page=0){let list=s.books.slice(page*6,page*6+6).map(i=>[areas[i],()=>panel(areas[i],lore[i],[],()=>books(page))]);if(s.books.length>6)list.push(['More pages',()=>books(1-page)]);panel('The Salt Ledger',list.length?'Recovered leaves':'Seek the golden books in the roasteries.',list,pause)}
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
if(visiting&&wild())explored=new Set([...nodes,...foes].flatMap(p=>p.cell==null?[]:[p.cell]))
if(ids.length===1&&old===1)actors[0].id=me
actors=ids.map(id=>actors.find(a=>a.id===id)||hero(id,actors[0]?.x||480,actors[0]?.y||360))
scaleParty(old)
if(menu?.title.startsWith('Online'))partyMenu()
}else if(!actors.some(a=>a.id===me))closeMenu()
toast(ids.length+' / 4 online')
}else if(m.from){remote[m.from]=m.input}
else if(m.world){
visiting=true
let oldCut=cut
;[s,actors,foes,nodes,shots,fx,t,cut,notice,until,wave,endCut,film]=m.world
for(const sound of m.sounds||[])localEffect(...sound)
if(oldCut!==cut){playVoice();if(cut>=0)menu=null}
mode='play'
}}
socket.onclose=()=>{let guest=!leader();socket=null;joining=false;room='';me='solo';ids=[me];remote={};if(guest||visiting)location.replace(location.pathname+'?solo='+Date.now());else{scaleParty(actors.length);actors=actors.slice(0,1);if(actors[0])actors[0].id=me;closeMenu();toast('Party disconnected')}}
}
function scaleParty(old){for(let f of foes){let r=(1+.7*(ids.length-1))/(1+.7*(Math.max(1,old)-1));f.hp*=r;f.max*=r}}
const need=()=>25+s.level*9,hp=()=>Math.round((100+s.level*4+s.gear.reduce((a,b)=>a+b*6,0))*(s.gear[0]&&new Set(s.gear).size===1?1.25:1))
const hero=(id,x,y)=>({id,x,y,hp:hp(),job:0,cool:[0,0,0,0],cd:0,dash:0,immune:0,buff:0,face:1,energy:100})
const biomes=['Arabica Wilds','Cold Brew Glacier','Dark Roast Caldera','Moonmilk Marsh'],lords=['Briar Barista','Frostgrind','Lord Cinder','Lady Lavender']
const depth=180, wild=()=>s.place===3,dungeon=()=>s.place===2,boss=()=>dungeon()&&s.room%15===14
function travel(place){
storySave()
if(place===2&&s.journey<9)return toast('Follow the main road first')
if(place<2||place!==s.place)s.rescued=false

let jobs=actors.map(a=>a.job);let previous=dungeon()&&place===2?actors:[]
s.place=place;until=0;closeMenu();goal=null;foes=[];shots=[];nodes=[];fx=[]
actors=ids.map((id,i)=>hero(id,(wild()?s.wx||startRoad.x:480)+i*28,wild()?s.wy||startRoad.y:390))
actors.forEach((a,i)=>a.job=i===0?opt.job||0:jobs[i]||0)
if(wild()){
 for(let a of actors)Object.assign(a,safePoint(a))
 explored.clear();populate()
}
if(place<2){s.building??=3;s.lastStop=place}
if(dungeon()){
actors.forEach((a,i)=>{let prior=previous[i];if(prior){a.hp=Math.min(hp(),Math.max(prior.hp,hp()*.25)+hp()*.15);a.buff=prior.buff}})
chamber()}
save()
}
function mob(x,y,type,lv,big=false,name='',hue=0){
if(wild())({x,y}=safePoint({x,y}))
let max=(big?320:33)*(1+lv*.155)*(1+.7*(ids.length-1))
foes.push({x,y,type,lv,big,name,hue,max,hp:max,cd:t+1,phase:1,hit:0})
}
let wave=1
function waveLimit(){return boss()?1:3+s.room%3}
function chamber(){
wave=1
let lv=1+s.seal*6+Math.floor(s.room/30),seed=s.room+depth*s.seal
if(boss()){
let final=s.room===depth-1&&s.seal===11
mob(480,285,final?3:2,lv,true,final?'Mara, the Crowned Siren':areas[s.seal]+' Warden',s.seal*22)
if(final)scene(4,4)
}
for(let i=0;i<(boss()?3:5+seed%5);i++)mob(130+(seed*43+i*193)%700,215+(seed*71+i*41)%110,i%4===3?2:1,lv,false,'',seed%12*20)
if(!boss()&&s.room%3===1)for(let x of [265,680])nodes.push({x,y:305,kind:'Valve'})
nodes.push({x:180,y:365,kind:'Harvest'})
if(!s.books.includes(s.seal))nodes.push({x:740,y:345,kind:'Ledger'})
}
function guild(){
if(s.journey===8)return questStep(9,1)
if(s.seal>=12)return panel('A quiet morning','Mara is free. The last dream has gone home. Hunt the four wild guardians or finish the Salt Ledger.',[['Wilds',leaveTown]])
panel(areas[s.seal]+'  ·  Seal '+(s.seal+1),lore[s.seal]+'   Chamber '+(s.room+1)+' of '+depth+'. A warden guards every fifteenth gate.',[['Enter dungeon',()=>travel(2)]])}
function advance(){
if(foes.length)return toast('Defeat the remaining guards')
if(++s.room===depth){
 s.room=0;s.seal++;s.building=3;travel(1)
 if(s.seal===12)scene(5,5)
 else if(!s.seen.includes(1+s.seal))episode(1+s.seal)
 else toast('Seal recovered • Return to the Guild')
}else travel(2)
}
function use(a){
if(!a||!a.hp||a.used>t)return
let i=s.slot;if(!s.bag[i])return toast('Your cup is empty')
if(i===2)a.buff=t+20;else a.hp=Math.min(hp(),a.hp+hp()*(i?.25:.5))
s.bag[i]--;a.used=t+.5
}
function collect(n){
if(!nodes.includes(n))return
if(n.town!=null)return townInteraction(n)
if(n.stage!=null)return visitStory(n)
if(n.incident!=null)return roadChoice(n)
if(n.site!=null)return atSite(n)
if(n.event!=null){
 if(n.piece==null)return encounter(n.event)
 progressEvent(n);nodes.splice(nodes.indexOf(n),1);return
}
if(n.kind==='Valve'){toast('Steam pressure lowered')}
else if(n.kind==='Harvest'){s.beans+=3;s.milk++;toast('+3 beans   +1 milk')}
else if(n.kind==='Ledger'){s.books.push(s.seal);panel(areas[s.seal],lore[s.seal],[])}
else if(n.kind==='Next gate')return advance()
nodes.splice(nodes.indexOf(n),1);save()
}
function targets(){return [...places().map(([x,y,kind,fn])=>({x,y,kind,fn})),...nodes]}
function interact(a){let n=targets().filter(n=>dist(a,n)<125&&clearPath(a,n)).sort((b,d)=>dist(a,b)-dist(a,d))[0];if(n)n.fn?n.fn():collect(n);else toast('Move closer to a sign or resource')}
function reward(f){
if(f.courier){s.couriers=(s.couriers||0)|(1<<(f.courier-1));save()}
soundAt(f.big?16:19,f,.53)
if(f.event!=null)progressEvent(f)
s.xp+=f.big?65:4;s.g+=f.big?80:2
while(s.xp>=need()){s.xp-=need();s.level++;toast('Level '+s.level)}
if(f.big&&wild()){(s.hunts??=[]).push(lords.indexOf(f.name));toast(f.name+' defeated!')}
if(f.big||Math.random()<.04){
let i=s.gear.indexOf(Math.min(...s.gear)),tier=wild()?1+biome(f.x,f.y):s.seal+1
if(s.gear[i]<tier){s.gear[i]=tier;toast(setName(tier)+' '+parts[i]+' +'+tier+' equipped')}
}
if(Math.random()<.045)s.bag[0]++
}
function hurt(a,n){if(a.immune>t||a.guard>t||!a.hp)return;soundAt(20,a,.38);a.hp=Math.max(0,a.hp-n);a.immune=t+.65}
function move(a,x,y,speed){let d=Math.hypot(x,y)||1;displace(a,speed*x/d,speed*y/d*.69)}
function fight(f,dt){
let a=actors.filter(a=>a.hp).sort((a,b)=>dist(a,f)-dist(b,f))[0]
if(!a)return
let d=dist(a,f);if(f.frozen>t)return
if(wild()){
 if(d>900||townAt(a.x,a.y))return
 if(f.home&&!f.big){
  if(d>335&&f.hit<t-.7||dist(f,f.home)>550){
   let px=f.home.x+Math.sin(t*.68+f.home.y)*48,py=f.home.y+Math.cos(t*.59+f.home.x)*32
   if(Math.hypot(px-f.x,py-f.y)>4)move(f,px-f.x,py-f.y,dt*37)
   return
  }
  if(f.beast%4===0&&d<215&&d>65&&t>=(f.lunge||0)){f.lunge=t+3.5;f.charging=t+.27}
  if(f.beast%4===2&&d<129&&!f.warning&&t>(f.surge||0)){f.warning={x:a.x,y:a.y,end:t+1.25};f.surge=t+4}
 }
}
let phase=f.big?Math.min(3,1+Math.floor((1-f.hp/f.max)*3)):1
if(f.big&&phase===3&&(!f.surge||t>f.surge)){
f.surge=t+3
f.warning={x:a.x,y:a.y,end:t+1.05}
}
if(f.warning&&t>=f.warning.end){
for(let p of actors)if(dist(p,f.warning)<100)hurt(p,24+f.lv)
delete f.warning
}
if(phase!==f.phase){creatureSound(f);f.phase=phase;toast(f.name+' • Phase '+phase);for(let i of [-1,1])mob(f.x+i*55,f.y,1,f.lv)}
if(!f.big)for(let other of foes){
if(f===other||Math.abs(other.x-f.x)>43)continue
let gap=dist(f,other)
if(gap<43)move(f,f.x-other.x,f.y-other.y,dt*(43-gap)*3)
}
if(d>(f.big?78:f.beast%4===1?210:36))move(f,a.x-f.x,(a.y-f.y)*1.5,dt*(f.big?38+phase*12:f.charging>t?358:f.beast%4===2?52:65+f.lv%7*6))
if(d<390&&t>(f.call??0)){creatureSound(f);f.call=t+5+Math.random()*4}
if(t>=f.cd&&clearPath(f,a)){
if(d<105)creatureSound(f)
if(d<(f.big?92:48))hurt(a,Math.round((f.big?18:8)+f.lv*.62))
if(f.big||f.type===2||f.hue===85){
let count=f.big?phase*5:1
for(let i=0;i<count;i++){let r=Math.atan2(a.y-f.y,a.x-f.x)+i*Math.PI*2/count;shots.push({x:f.x,y:f.y,vx:Math.cos(r)*190,vy:Math.sin(r)*190,life:t+3,power:9+f.lv*.4})}}
f.cd=t+(f.big?2.3-phase*.48:1.35)
}}
function step(dt,input){
t+=dt
if(wild()){frontier();roadside(actors[0])}
for(let a of actors)if(!a.hp&&actors.some(b=>b.hp&&dist(a,b)<65)){a.hp=hp()*.35;a.immune=t+2;toast('Ally revived')}
for(let a of actors){
if(!a.hp)continue
let p=a.id===me?input:remote[a.id]||{},x=Number(p.x)||0,y=Number(p.y)||0,hit=p.hit
if(Number.isInteger(p.job)&&classes[p.job]&&(!a.assigned||inTown())){a.job=p.job;a.assigned=true}
if(Number.isInteger(p.skill)&&p.skill>=0&&p.skill<=3){ability(a,p.skill);p.skill=-1}
if(a.id===me&&goal){
if(goal.follow){goal.x=goal.follow.x;goal.y=goal.follow.y}
if(wild()&&!goal.route)goal.route=clickRoute(a,goal)
if(x||y)goal=null
else if(wild()&&!goal.route){goal=null;toast('Find a bridge or a gap in the wall')}
else if(goal.route?.length){
 while(goal.route.length&&dist(a,goal.route[0])<9)goal.route.shift()
 const to=goal.route[0]||goal
 x=to.x-a.x;y=(to.y-a.y)*1.5
}
else if(dist(a,goal)<(goal.fn?80:9)&&clearPath(a,goal)){let fn=goal.fn;goal=null;fn?.();if(menu||cut>=0||!actors.includes(a))return}
else{x=goal.x-a.x;y=(goal.y-a.y)*1.5}}
if(p.use){use(a);p.use=false}
if(p.interact){let n=nodes.find(n=>dist(n,a)<110&&['Harvest','Valve'].includes(n.kind));if(n&&clearPath(a,n))collect(n);p.interact=false}
a.energy=Math.min(100,a.energy+dt*22)
if(p.dash&&a.energy>=35&&t>a.dash+.3){a.energy-=35;a.dash=t+.18;a.immune=t+.32}
if(x)a.face=Math.sign(x)
a.walk=!!(x||y)
if(a.walk){
 let speed=dt*Math.min(1,Math.hypot(x,y))*(a.dash>t?610:wild()?245:185)
 if(goal&&a.id===me)speed=Math.min(speed,Math.hypot(x,y))
 move(a,x,y,speed)
}
a.x=clamp(a.x,65,wild()?W-65:895);a.y=clamp(a.y,wild()?55:190,wild()?H-55:485)
if(wild()&&a!==actors[0]){
 let lead=actors[0],offset=clamp(lead.y-cy-270,0,138)
 displace(a,clamp(a.x,lead.x-412,lead.x+412)-a.x,clamp(a.y,lead.y-210,lead.y+210-offset)-a.y)
}
if(hit)ability(a,0)
}
for(let f of foes.slice())fight(f,dt)
for(let b of shots){b.x+=dt*b.vx;b.y+=dt*b.vy;if(wild()&&(blocked(b.x,b.y)||townAt(b.x,b.y))){b.life=0;continue}for(let a of actors)if(Math.hypot(a.x-b.x,a.y-b.y)<20){hurt(a,b.power);b.life=0}}
shots=shots.filter(b=>b.life>t);fx=fx.filter(b=>b.end>t)
if(dungeon()&&!foes.length&&nodes.some(n=>n.kind==='Valve')){toast('Close the steam valves with E');return}
if(dungeon()&&!foes.length&&wave<waveLimit()){
wave++
let lv=1+s.seal*6+Math.floor(s.room/30)
for(let i=0;i<4+wave;i++)mob(115+(i*241+wave*107)%710,215+(i*91+wave*37)%200,i%3===0?2:1,lv,false,'',wave*40)
toast('Wave '+wave+' / '+waveLimit())
}
if(dungeon()&&!foes.length&&!nodes.some(n=>n.kind==='Next gate')){nodes.push({x:480,y:204,kind:'Next gate'});toast('Gate open • Walk north')}
if(!actors.some(a=>a.hp)&&s.blessed&&!s.rescued){
 s.rescued=true;for(let a of actors){a.hp=hp()*.6;a.immune=t+3}toast('Joel’s star • A second breath')
}
if(!actors.some(a=>a.hp)){s.g=Math.floor(s.g*.9);rescue();toast('Rescued • Lost 10% of carried gold')}
}
let cx=0,cy=0
function sprite(sheet,index,x,y,w,h=w,flip=false,hue=0){
let img=art[sheet],cols=['props','critters','outposts'].includes(sheet)?4:2,size=img.width/cols
let sy=sheet==='cast'?(index<2?0:520):Math.floor(index/cols)*size
c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1)
if(hue)c.filter='hue-rotate('+hue+'deg)'
c.drawImage(img,Math.ceil(index%cols*size)+1,Math.ceil(sy),Math.floor(size)-2,sheet==='cast'?(index<2?516:730):Math.floor(size)-2,-w/2,-h,w,h);c.restore()
}
function actor(a){
let player=!!a.id,big=a.big,w=player?92:big?202:66,h=player?80:big?222:62,x=a.x,y=a.y,i=actors.indexOf(a)
if(x<cx-120||x>cx+1080||y<cy||y>cy+770)return
c.fillStyle='#08051088';c.beginPath();c.ellipse(x,y-3,w*.35,w*.1,0,0,7);c.fill()
if(!a.hp){label('✚',x,y-20,22);return}
if(a.beast!=null&&big)light(x,y-80,180,'#ffca7759')
if(player?a.immune>t:a.hit>t)c.globalAlpha=.58
let bob=Math.sin(t*(a.walk?19:5)+i)*(a.walk?4:2)
if(player)crew(a.job,x,y+bob,82,a.face<0)
else if(a.beast!=null)sprite('critters',a.beast,x,y+bob,big?204:78,big?204:74,actors[0].x>x)
else if((wild()||dungeon()&&s.room%3===2&&a.type===1)&&!player&&!big)sprite('props',(wild()?biome(x,y):(s.seal+Math.floor(s.room/3))%4)*4+3,x,y+bob,w,h)
else sprite('cast',a.type||0,x,y+bob,w,h,a.face===1,player?i*90:a.hue)
c.globalAlpha=1
if(a.guard>t||a.haste>t||a.frozen>t){c.strokeStyle=a.frozen>t?mint:gold;c.lineWidth=2;c.beginPath();c.ellipse(x,y-30,43,52,0,0,7);c.stroke()}
if(a.beast!=null&&!a.big&&dist(actors[0],a)<175)label(monsters[a.beast],x,y-h-22,13,white)
if(!player||ids.length>1){
let r=a.hp/(player?hp():a.max)
rect(x-27,y-h-9,54,7,ink);rect(x-25,y-h-7,50*r,3,player?mint:'#ff5443')
if(player)label('P'+(i+1),x,y-h-20,13)
}
if(player&&a.cd>t+.15){
c.strokeStyle=white;c.lineWidth=6;c.beginPath();let start=(a.cd-t)*18;c.ellipse(x,y-24,92,52,0,start,start+3.7);c.stroke()
}}
function world(){
let a=actors[0];if(!a)return
let tilt=0
if(wild()){
 let town=townAt(a.x,a.y)
 if(town){
  const spring=town.spring
  tilt=Math.round(clamp((a.y-spring.y+170)/150,0,1)*clamp(1-Math.abs(a.x-spring.x)/520,0,1)*clamp(1-(a.y-spring.y-84)/165,0,1)*138)
 }
 let lord=foes.find(f=>f.big&&dist(f,a)<640)
 if(lord){
  let height=clamp(a.y-lord.y+34,0,138)
  tilt=Math.round(height*clamp((640-dist(a,lord))/210,0,1))
 }
}
cx=wild()?Math.round(clamp(a.x-480,0,W-960)):0
cy=wild()?Math.round(clamp(a.y-270-tilt,0,H-540)):0
c.save();c.translate(-cx,-cy)
let layers=[]
if(wild())layers=landscape()
else if(insideBuilding()){indoorBackground();if(cut<0)drawKeeper()}
else{
if(dungeon()&&!boss()&&s.room%5!==0){
let b=(s.seal+Math.floor(s.room/3))%4
c.drawImage(art.rooms,b%2*627,Math.floor(b/2)*627,627,627,0,0,960,540)
}else
c.drawImage(art[boss()?'boss':'dungeon'],0,0,960,540);c.filter='none'
}
for(let f of foes)if(f.warning){c.beginPath();c.ellipse(f.warning.x,f.warning.y,100,67,0,0,7);c.fillStyle='#ff230057';c.fill();c.lineWidth=3;c.strokeStyle=gold;c.stroke()}
for(let p of [...layers,...actors,...foes].sort((a,b)=>a.y-b.y)){
if(cut>=0&&p.prop==null)continue
if(p.prop!=null){if(actors.some(a=>Math.abs(a.x-p.x)<p.w*.5&&a.y<p.y&&a.y>p.y-p.w)||foes.some(a=>a.big&&Math.abs(a.x-p.x)<p.w*.7&&a.y<p.y&&a.y>p.y-p.w))c.globalAlpha=.16;sprite(p.sheet||'outposts',p.prop,p.x,p.y,p.w);c.globalAlpha=1}
else actor(p)}
if(cut<0)for(let n of nodes){
if(n.x<cx||n.x>cx+960||n.y<cy||n.y>cy+540)continue
let x=n.x,y=n.y+3*Math.sin(t*3)
drawNode(n,x,y)
}
for(let b of shots){rect(b.x-6,b.y-6,13,13,'#ec4325');rect(b.x-3,b.y-3,7,7,white)}
effects()
c.restore()
let shade=c.createRadialGradient(480,265,175,480,265,555)
shade.addColorStop(0,'#05040900');shade.addColorStop(1,wild()?'#0b0c203e':'#05040962')
c.fillStyle=shade;c.fillRect(0,0,960,540)
for(let i=0;i<42;i++){
let x=(i*1327+Math.sin(now+i)*15)%960,y=540-(i*197+now*(10+i%18))%540
rect(x,y,2,2,i%2?'#fff9b7a0':'#ff832284')}
if(cut>=0){cutscene();return}
if(!menu){
if(insideBuilding())indoorSigns()
hud()}
}
function hud(){
let a=self();if(!a)return
minimap(a);questHUD()
box(657,11,220,61);crew(a.job,688,67,52)
for(let i=0;i<5;i++)label('♥',728+i*22,29,23,a.hp/hp()>i/5?'#ff5140':'#503139')
rect(717,46,137,7,'#402f26');rect(717,46,137*a.energy/100,7,'#f5bd38')
label('Lv '+s.level+'  •  '+s.g+' G',783,62,13,gold)
button(['☕','◆','ϟ'][s.slot]+' '+s.bag[s.slot],794,97,77,36,useInput,false,16)
if(a.buff>t)label('×2',794,130,16,mint)
button('☰',918,35,56,44,pause,false,24)
button('Journal',897,96,100,38,journal,false,15)
if(leader())button('Map',698,97,82,36,mapMenu)
let name=wild()?townAt(a.x,a.y)?.name||fieldAt(a.x,a.y,45)?.name||biomes[biome(a.x,a.y)]:dungeon()?areas[s.seal]+'  '+(s.room+1)+'/'+depth:towns[s.place].name+' • '+buildingNames[s.building]
let f=foes.find(f=>f.big&&dist(f,a)<800)
if(f){label(f.name+'  •  Phase '+f.phase,426,86,15);rect(260,102,332,10,ink);rect(262,104,328*f.hp/f.max,6,'#da393e')}
else if(!insideBuilding()){
 const marker=wild()&&s.track&&tracked()
 label(marker?marker.title+'  '+bearing(marker):name+(dungeon()?'  •  Wave '+wave+'/'+waveLimit():''),424,88,16,white)
}
if(ids.length>1)label('P'+(ids.indexOf(me)+1)+'  •  '+ids.length+' online',859,137,14,mint)
combatBar(a)
}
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
mode='play';until=0;explored.clear();storySave();migrateRoad();travel(s.place)
if(opt.job==null)classMenu(true);else welcome()
}
let requestInteract=false,useOnce=false,mouseHit=false
function useInput(){useOnce=true}
function action(k){
unlock()
if(k==='f')return fullscreen()
if(menu){
let count=menu.rows.length+1
if(k==='escape'||k==='m'&&menu.title==='The coffee roads'||k==='j'&&menu.title==='Journal')return menu.back()
if(menu.title==='The coffee roads'&&['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k))menu.center=null
if(k==='arrowdown'||k==='s'||k==='arrowright'||k==='d')focus=(focus+1)%count
if(k==='arrowup'||k==='w'||k==='arrowleft'||k==='a')focus=(focus+count-1)%count
if(['enter',' ','e'].includes(k))(menu.rows[focus]?.[1]||menu.back)()
return}
if(mode==='title'){if(['enter',' '].includes(k))begin();if(k==='escape')settings();return}
if(cut>=0){if(k==='escape'){nextScene(true)}else if(['enter',' ','e'].includes(k))nextScene();return}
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
if(cut>=0)return nextScene()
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
p.x+=cx;p.y+=cy
if(keeperClick(p))return
if(foes.some(f=>Math.abs(p.x-f.x)<(f.big?100:40)&&p.y<=f.y+20&&p.y>f.y-(f.big?220:70)))mouseHit=true
else if(leader()){let n=targets().filter(n=>Math.abs(p.x-n.x)<61&&Math.abs(p.y-n.y+39)<(n.stage!=null?85:66)).sort((a,b)=>dist(a,p)-dist(b,p))[0];goal=n?{x:n.x,y:n.y,follow:n,fn:n.fn||(()=>collect(n))}:p}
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
if(down(i)&&!prev[i]&&(i!==1||menu||cut>=0))action(k);prev[i]=down(i)}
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
let dt=Math.min(.05,(ms-last)/1000);last=ms;now=ms/1000;buttons=[]
let input=inputs()
if(mode==='title'){t+=dt;title()}
else{
if(cut>=0&&leader()&&ms>=after)nextScene()
if(leader()&&cut<0&&(!menu||ids.length>1))step(dt,input)
bufferUse||=input.use;if(input.skill>=0)queued=input.skill
if(socket?.readyState===1&&room&&ms-lastNet>48){
lastNet=ms;socket.send(JSON.stringify(leader()?{world:[s,actors,foes,nodes,shots,fx,t,cut,notice,until,wave,endCut,film],sounds:mixer.events.splice(0)}:{...input,skill:queued,use:bufferUse,interact:requestInteract}));bufferUse=false;requestInteract=false;queued=-1}
world()}
if(menu)showMenu()
if(until>t&&(!leader()||performance.now()<toastExpires)&&cut<0&&menu?.title!=='The coffee roads')label(notice,480,menu?518:454,17,mint)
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
Promise.all(['title','pike','starfall','indoors','keepers','valleys','roads','barriers','dungeon','boss','ground','outposts','crew','critters','portraits','props','cast','rooms','skills','atlas'].map(load)).then(()=>{shadeTowns();pave();prepareMaterials();ready=true;requestAnimationFrame(frame)}).catch(()=>{
 rect(0,0,960,540,ink);label('A shipment was lost. Tap to retry.',480,270,22)
 canvas.onpointerdown=()=>location.reload()
})
setInterval(()=>{if(leader()&&mode==='play')save()},5000)
