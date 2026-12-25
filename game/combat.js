// Each discipline has exactly four actions. The first is the held basic attack.
const classes=[
 {name:'Espresso Blade',role:'Swift melee',color:'#ffb764',moves:[
 ['Crema Cut','A fast sweeping slash.',.36,0,'slash'],
 ['Ristretto','Blink to a foe and strike twice as hard.',3,20,'blink'],
 ['Double Shot','Hit two distant targets with espresso bolts.',5,25,'double'],
 ['Red Eye','Attack twice as fast for six seconds.',15,40,'haste']]},
 {name:'Iron Roaster',role:'Armored brawler',color:'#ff8e51',moves:[
 ['Tamp','A heavy hammer swing.',.58,0,'hammer'],
 ['Steam Vent','Knock back enemies in a hot rush of steam.',4,22,'vent'],
 ['Brass Jacket','Block all damage for three seconds.',10,25,'guard'],
 ['French Press','Slam the ground and stun nearby mobs.',12,40,'press']]},
 {name:'Cold Brew Mystic',role:'Ranged healer',color:'#7eead8',moves:[
 ['Drip','Shoot a drop of cold brew at the nearest foe.',.52,0,'drip'],
 ['Flash Chill','Freeze nearby enemies for two seconds.',5,24,'freeze'],
 ['Sweet Cream','Heal nearby allies for a third of their health.',12,35,'heal'],
 ['Nitro Bloom','Chain a blast through six nearby enemies.',10,42,'chain']]}
]
function classMenu(first=false){
 let selected=classes[opt.job||0]
 if(!first&&!inTown()){
  panel(selected.name,selected.moves.map(([name,desc],i)=>(i+1)+'. '+name+' — '+desc).join(' ')+' Change classes in town.',[],pause)
  return
 }
 panel('Choose a class','Four skills per class. Change at either town from your pack.',
 classes.map((job,i)=>[(selected===job&&opt.job!=null?'◆  ':'')+job.name+'   /   '+job.role,()=>{
  panel(job.name,job.moves.map(([name,desc],k)=>(k+1)+'. '+name+' — '+desc).join(' '),[['Equip '+job.name,()=>{
   opt.job=i;self().job=i;closeMenu();if(first)welcome()
  }]],()=>classMenu(first));menu.skills=i
 }]),()=>{if(first){mode='title';closeMenu()}else pause()})
}
function welcome(){
 if(location.hash.length>1){connect(location.hash.slice(1));return}
 if(!s.started){s.started=true;episode('The last warm stone')}
 else if(s.reading&&scenes[s.reading.name]?.[s.reading.at]!=null){
  film=s.reading;cut=Object.keys(scenes).indexOf(film.name)*100+film.at;playVoice()
 }
}
function strike(a,f,amount){
 if(f.hp<=0)return
 let dmg=(10+s.level*1.6+s.blade*2)*(a.buff>t?2:1)*amount
 if(f.boss===3){
  if(f.phase===1)dmg=Math.min(dmg,f.hp-f.max/2)
  else if(!f.vented){toast('Open the relief rune');return}
 }
 if(f.boss===0)soundAt(21,f,.45)
 f.hp-=dmg;f.hit=t+.12;soundAt(f.hp>0?17:18,f,.35)
 fx.push({x:f.x,y:f.y-58,n:Math.round(dmg),end:t+.5})
 if(f.hp<=0)reward(f)
}
function ability(a,key){
 let job=classes[a.job], [name,desc,cool,cost,kind]=job.moves[key]
 if(a.cool[key]>t)return
 if(a.energy<cost){if(a===self())toast('Let your stamina refill');return}
 let close=foes.filter(f=>f.hp>0&&dist(a,f)<440&&clearPath(a,f)).sort((f,g)=>dist(a,f)-dist(a,g))
 let enemy=close[0]
 if(!enemy&&['blink','double','chain'].includes(kind))return
 a.cool[key]=t+cool*(a.haste>t?.5:1);a.energy-=cost;soundAt(a.job*4+key,a,.66)
 let ring=(r,color=job.color)=>fx.push({radius:r,x:a.x,y:a.y-18,color,end:t+.42})
 let bolt=(f,p)=>{fx.push({beam:true,x:a.x,y:a.y-36,tx:f.x,ty:f.y-34,color:job.color,end:t+.25});strike(a,f,p)}
 function area(r,p,effect){
  for(let f of close)if(dist(a,f)<r+(f.big?36:0)){
   strike(a,f,p)
   if(!f.big&&effect)effect(f)
  }
  ring(r)
 }
 switch(kind){
  case 'slash': case 'hammer':
   a.cd=t+.36;area(kind==='slash'?105:120,kind==='slash'?1:1.64);break
  case 'blink':
   bolt(enemy,2.5);displace(a,enemy.x-a.x+(enemy.x>a.x?-48:48),enemy.y-a.y);a.immune=t+.4;ring(74);break
  case 'double':close.slice(0,2).forEach(f=>bolt(f,2));break
  case 'haste':a.haste=t+6;ring(94);break
  case 'vent':area(162,2,f=>{move(f,f.x-a.x,(f.y-a.y)*1.5,94)});break
  case 'guard':a.guard=t+3;ring(82);break
  case 'press':area(223,4,f=>f.frozen=t+2);break
  case 'drip':if(enemy)bolt(enemy,1.38);else ring(62);break
  case 'freeze':area(200,1.6,f=>f.frozen=t+2);break
  case 'heal':for(let p of actors)if(dist(a,p)<300&&p.hp)p.hp=Math.min(hp(),p.hp+hp()/3);ring(300,mint);break
  case 'chain':close.slice(0,6).forEach(f=>bolt(f,3));break
 }
 foes=foes.filter(f=>f.hp>0)
}
function effects(){
 for(let b of fx){
  if(!b.radius&&!b.beam){label(b.n,b.x,b.y-90*(.5-b.end+t),18,gold);continue}
  c.save();c.strokeStyle=b.color;c.lineWidth=b.beam?5:3;c.globalAlpha=clamp((b.end-t)*3,0,1)
  c.beginPath()
  if(b.beam){c.moveTo(b.x,b.y);c.lineTo(b.tx,b.ty)}
  else{let r=Math.max(1,b.radius*(1-(b.end-t)/.42));c.ellipse(b.x,b.y,r,r*.64,0,0,7)}
  c.stroke();c.restore()
 }
}
let skillRequest=-1,queued=-1
const touchKeys=[[878,442,45],[765,460,34],[781,362,34],[881,321,34]]
function circle(x,y,r,fill,edge,width=2){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function skillIcon(job,i,x,y,w){
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(art.skills,i*362+5,job*362+5,352,352,x-w/2,y-w/2,w,w)
 c.restore()
}
function combatBar(a){
 const job=classes[a.job]
 if(!job)return
 let touch=opt.touch
 if(touch){
  c.save();c.globalAlpha=opt.fade?.72:.96
  let x=stick?.ox??112,y=stick?.oy??419
  circle(x,y,70,'#06090c8c','#dfba7b',3);circle(x,y,54,'#0b171e66','#938064')
  let d=Math.max(1,Math.hypot(stick?.x||0,stick?.y||0)/48)
  x+=(stick?.x||0)/d;y+=(stick?.y||0)/d
  circle(x,y,27,'#392b20','#ffda92',3);circle(x,y,21,'#1a3936','#97774f')
  circle(x-5,y-6,8,'#fff4be30')
  c.restore()
 }
 job.moves.forEach(([name,,cool,cost],i)=>{
  let left=Math.max(0,a.cool[i]-t),color=left?'#af9f93':a.energy<cost?'#c17958':job.color
  if(touch){
   let [x,y,r]=touchKeys[i]
   c.globalAlpha=opt.fade?.78:1;circle(x,y,r,'#0b0a11',color,3)
   c.save();c.beginPath();c.arc(x,y,r-2,0,Math.PI*2);c.clip()
   skillIcon(a.job,i,x,y,r*2)
   if(left>.55||a.energy<cost)rect(x-r,y-r,r*2,r*2,'#090613b3')
   c.restore()
   if(left>.55)label(left.toFixed(1),x,y,22,white)
   else label(String(i+1),x-r+8,y-r+9,15,white)
   label(name,x,y+r+9,13,white);c.globalAlpha=1
  }else{
   const x=402+i*52
   button('',x,507,44,44,()=>skillRequest=i)
   skillIcon(a.job,i,x,507,38)
   if(left>.55||a.energy<cost)rect(x-19,488,38,38,'#080619b5')
   if(left>.55)label(left.toFixed(1),x,506,14,white)
   label(String(i+1),x-17,521,14,white)
   rect(x-19,525,38*clamp(1-left/cool,0,1),2,color)
   if(inside(mouse,buttons.at(-1)))label(name,x,470,16,white)
  }
 })
 if(touch){
  circle(669,449,31,'#100e16ca',gold);label('Roll',669,449,15)
  circle(680,365,30,'#100e16ca',mint);label('Use',680,365,15)
 }else{
  label('Shift  Roll',894,516,14)
  label('E  Interact',65,516,14)
 }
}
function stickMove(p){stick.x=p.x-stick.ox;stick.y=p.y-stick.oy}
function analog(){
 if(!stick)return [0,0]
 let d=Math.hypot(stick.x,stick.y)
 if(d<6)return [0,0]
 let r=clamp((d-6)/42,0,1)/d
 return [stick.x*r,stick.y*r]
}
function chooseClass(){
 rect(0,0,960,540,'#08070ce6')
 label('Choose your class',480,55,31,gold)
 label('You can change classes in town.',480,91,16,white)
 classes.forEach((job,i)=>{
  let x=207+i*273, b={x:x-123,y:127,w:246,h:307,fn:menu.rows[i][1]}
  buttons.push(b)
  let lit=focus===i||inside(mouse,b)
  box(b.x,b.y,b.w,b.h,lit)
  rect(b.x+4,b.y+5,b.w-8,b.h-10,lit?'#221710':'#111017')
  light(x,255,119,lit?'#e4954666':'#8e997a3c')
  c.fillStyle='#00000088';c.beginPath();c.ellipse(x,314,73,13,0,0,7);c.fill()
  crew(i,x,315+(lit?Math.sin(now*3)*2:0),167,i===2)
  label(job.name,x,350,21,job.color)
  label(job.role,x,380,16)
  for(let j=0;j<4;j++)skillIcon(i,j,x-54+j*36,411,30)
 })
 button('‹  Back',480,481,192,38,menu.back,focus===3)
}
function viewSkills(i){
 let job=classes[i]
 rect(0,0,960,540,'#050408c9')
 box(81,62,798,416)
 label(job.name,480,105,28,job.color)
 light(225,254,130,'#b7704244')
 crew(i,193,373,223)
 for(let j=0;j<4;j++){
  let y=162+j*64,[name,desc,cool,cost]=job.moves[j]
  skillIcon(i,j,328,y+10,48)
  label((j+1)+'   '+name,365,y,18,gold,'left')
  label(cost?cost+' STA  /  '+cool+'s':'Hold',845,y,14,job.color,'right')
  label(desc,365,y+23,15,white,'left')
 }
 button('‹  Back',222,432,190,40,menu.back,focus===1)
 button(menu.rows[0][0],605,432,383,40,menu.rows[0][1],focus===0)
}
