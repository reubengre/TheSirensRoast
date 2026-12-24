const scriptLines=[["Easy! You made it. Where's the rest of my delivery?", "That silver cup was Joel's. He vanished last winter.", "That's our winter stock! Help me get it back!", "That'll keep the kettles on. Here, take my star.", "The guild promised us heat for one winter.", "I signed. I didn't know whose dreams they'd burn.", "Joel left his apron here. Check the pocket.", "Four stars, sewn right into the lining.", "Sit down, Joel. Your coffee's getting cold.", "Take the cup east. Our mechanic knows that mark.", "I've kept six cups on the counter ever since."], ["See that mark? It's a boiler number.", "Shut the two red valves. Quick!", "The tank's cracking! Close both valves!", "You saved the line. Take my apron star.", "My father built the crown. I held the lamp.", "Break those seals and I can reverse the pumps.", "Spent grounds burn hot. We can heat the houses!", "You've got one shot. I'll hold the pressure.", "Hear that? Just a kettle.", "Listen! There's a woman calling from inside the pipe.", "Show the cup to Damien at Starfall's gate."], ["Down! The hounds tore through my wagon!", "Get my sister's silver cup back. Please!", "Those hounds have my scent. Keep them off me!", "I owe you one. Here, take my star.", "Look at this pearl. I can hear Nell inside it!", "She's dreaming about our first day picking cherries.", "Nell always asked for extra foam.", "I'll stay here till she wakes up.", "She knew my name! She even remembered my awful coffee.", "That was Nell's last delivery. She never came home.", "Take it to Shon in Pike End. Follow the road east.", "Joel lent her that cup before he disappeared."], ["That seal on the cup! You're with the missing couriers.", "Go in. Find Kieran at the guild. Show him the cup.", "My patrol's gone. Bring their badges home.", "I'll see their families get paid. Take this star.", "That brass knight was my first recruit.", "I sent him there. They called it a promotion.", "Take the stairs. I'll hold the loading dock.", "Strike the crown! Don't hurt the woman!", "No more night watch. I might grow beans.", "Starfall's sealed. Show me your papers.", "The crown forces Mara to sing. That's what drives the mill."], ["Here's Nell's name. See the line through it?", "The mill takes every sixth courier. Joel was the first.", "My pages! Grab them before the ink runs!", "These are directions! Take a star for your trouble.", "A star used to buy a refill.", "Now the mill takes an hour of sleep for each one.", "That's Joel's signature, under Mara's.", "The last seal binds the crown to the mill.", "Six coffees. Paid in full.", "Twelve seals hold them there. Start beneath Pike End.", "Warm the silver over a cup of espresso.", "Look! The other names are coming back."], ["You found my cup. I thought I'd lost it.", "I'm Joel. I made the bargain with Mara.", "I carved each stolen name into the silver.", "Bring me four apron stars from the coffee roads.", "These stars were gifts. The mill can't claim them.", "Drop them in the cup. Hear that?", "Keep my star. It'll give you a second chance.", "Mara! Take my debt off their shoulders!", "Black, no sugar. You remembered.", "I promised one dream for every cup, returned at dawn.", "The guild kept the dreams and chained her to the mill."]]
const castNames=['Shon','Duy','Gwen','Damien','Kieran','Joel']
const titles=['Keeper of Pike End','Boiler mechanic','Cherry picker','Gate captain','Ledger clerk','The first barista']
let film=null,beatStart=0
const episodes=[
 ['The sixth cup','00','01','0a','09'],
 ['Names in steam','4a','40','41','4b','49'],
 ['The mill','3a','45'],
 ['The price of warmth','04','05'],
 ['Snow in a pearl','24','25'],
 ['The loyalty mark','44','45'],
 ['Under the brass','34','35'],
 ['The lamplighter','14','15'],
 ['One free refill','06','07','46'],
 ['Nell','26','27'],
 ['Spent grounds','16','36'],
 ['The receipt','47','17','37'],
 ['The name beneath the grounds','51','59','5a','57'],
 ['Six coffees','18','28','38','48','08','58'],
 ['Echo at the shrine','50','51','52','53'],
 ['The last regular','54','55','56'],
 ['Winter stock','02'],['The first pour','03'],
 ['The return line','12'],['A message in steam','13'],
 ['A scent on the wind','22'],['An apron star','23'],
 ['The lost patrol','32'],['Next of kin','33'],
 ['Loose leaves','42'],['A map in ink','43'],
 ['The ambush','20','21'],
 ['Nell’s last delivery','29','2b','2a'],
 ['The boiler mark','10','11'],
 ['A knock in the pipe','19'],
 ['The eastern gate','1a'],
 ['Entry papers','39','30','31']
]
function storySave(){
 s.seen??=[]
 s.discovered??=[]
 s.quests??=Array(5).fill(0)
 s.journal??=[]
 s.hunts??=[]
 s.markers??=[]
 s.caches??=[]
}
function scene(i,last){film=null;cut=i;endCut=last;goal=null;playVoice()}
function episode(id,replay=false){
 if(menu)closeMenu()
 goal=null;until=0
 film={id,at:1,replay}
 if(!s.seen.includes(id))s.seen.push(id)
 lineAt();save()
}
function lineAt(){
 let code=episodes[film.id][film.at]
 cut=6+Number(code[0])*12+parseInt(code[1],16)
 playVoice()
}
function nextScene(skip=false){
 if(!leader())return
 if(film){
  if(!skip&&++film.at<episodes[film.id].length){lineAt();return}
  let replay=film.replay, id=film.id;film=null;cut=-1;stopSpeech();save()
  if(id===14&&s.blessed&&!replay&&!skip)return episode(15)
  if(replay)chronicle()
  else if(s.pendingReward){toast(s.pendingReward);delete s.pendingReward}
  return
 }
 if(!skip&&cut<endCut)return scene(cut+1,endCut)
 let done=endCut
 cut=-1;stopSpeech()
 if(done===3)episode(30)
 if(done===5)episode(13)
 save()
}
function crew(i,x,y,w,flip=false){
 const bounds=[[20,0,393,385],[452,0,365,384],[883,0,351,388],[73,396,317,388],[485,390,282,396],[870,394,305,395],[26,793,345,458],[464,792,290,460],[804,794,393,457]]
 let [px,py,b,h]=bounds[i]
 c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1)
 c.drawImage(art.crew,px,py,b,h,-Math.round(w*b/h/2),-w,Math.round(w*b/h),w)
 c.restore()
}
function portrait(i,x,y,w){
 c.drawImage(art.portraits,i%3*512,Math.floor(i/3)*512,512,512,x,y,w,w)
}
function cutscene(){
 let elapsed=(performance.now()-beatStart)/1000
 let who=Math.floor((cut-6)/12)
 let title=film?episodes[film.id][0]:'The Siren’s Roast'
 let phrase=film?scriptLines[who][(cut-6)%12]:lines[cut]
 let actorName=film?castNames[who]+'   /   '+titles[who]:'Mara   /   The Siren'
 rect(0,0,960,540,'#08081094')
 rect(0,0,960,42,'#060609')
 label('◆   '+title.toUpperCase()+'   ◆',480,22,16,gold)
 // The camera holds on a lantern-lit exchange while the speaker approaches.
 let ease=Math.pow(Math.max(0,1-elapsed/1.25),3)
 let left=300-ease*55,right=630+ease*100
 light(480,299,330,'#ea9c4f63')
 if(film){
  let other=episodes[film.id].slice(1).map(code=>Number(code[0])).find(n=>n!==who)
  if(other===undefined)crew(self()?.job||0,left,334,161)
  else crew(3+other,left,334,166)
  light(right,255,156,who===5?'#21ffd74a':'#ffc16749')
  crew(3+who,right,335+Math.sin(elapsed*4)*2,210,true)
  for(let i=0;i<14;i++)rect(466+Math.sin(i*11+now)*29,320-((now*30+17*i)%155),3,3,'#ffde9878')
 }else sprite('cast',3,480,368+Math.sin(now*2)*5,275,315)
 box(44,348,872,167)
 let x=film?208:76
 if(film){box(56,360,142,142);portrait(who,59,363,136)}
 label(actorName,x,381,19,gold,'left')
 let linesOut=['']
 for(let word of phrase.split(' ')){
  if(linesOut.at(-1).length+word.length>54)linesOut.push('')
  linesOut[linesOut.length-1]+=word+' '
 }
 linesOut.forEach((l,i)=>label(l,x,419+i*26,20,white,'left'))
 if(leader()){
  button('Skip',852,73,92,36,()=>nextScene(true))
  label('Continue  ›',821,487,16,mint)
 }else label('Listening',830,487,15,mint)
 rect(x,504,Math.round((884-x)*clamp(elapsed*1000/(after-beatStart),0,1)),2,'#caa567')
}
function chronicle(page=0){
 let list=s.seen.slice(page*6,page*6+6).map(i=>[episodes[i][0],()=>episode(i,true)])
 if(s.seen.length>6)list.push(['More memories  ›',()=>chronicle((page+1)%Math.ceil(s.seen.length/6))])
 panel('Memories','Scenes from the night shift',list,archive)
}
function archive(){
 panel('The green apron','Recovered stories and accounts from the coffee roads.',[
 ['Memories  ·  '+s.seen.length,()=>chronicle()],
 ['Salt Ledger  ·  '+s.books.length+'/12',()=>books()],
 ['Coffee road journals  ·  '+s.journal.length+'/'+leaves.length,()=>roadJournal()],
 ['Quest journal',journal],
 ],pause)
}
const questTitles=['The overturned cart','Thin ice','A scent on the wind','The lost patrol','Loose leaves']
const tasks=['Recover both coffee sacks','Close both leaking valves','Defeat the three hounds','Find the three brass badges','Gather three torn pages']
const goods=['Sack','Valve','Hound','Badge','Page']
const needed=[2,2,3,3,3]
const stars=()=>s.quests.filter(n=>n===9).length
function strangers(){sidePage(false)}
function objective(i){
 let count=s.quests[i]-1
 return count>=needed[i]?'Return to '+castNames[i]:tasks[i]+'  '+count+'/'+needed[i]
}
function encounter(i){
 let n=s.quests[i]
 if(n===9)return episode(17+2*i,true)
 if(!s.discovered.includes(i))s.discovered.push(i)
 if(!n){
  panel(questTitles[i],scriptLines[i][2]+' '+questClue(i),[['Help '+castNames[i],()=>{
   s.quests[i]=1;episode(16+2*i);buildEncounters()
  }],['Keep walking',closeMenu]])
 }else if(n>needed[i]){
  s.quests[i]=9;s.g+=55;s.bag[0]+=2
  if(opt.pin==='q'+i)opt.pin=null
  s.pendingReward='+1 apron star  •  55 G  •  2 lattes'
  if(stars()===5){s.blade+=2;s.pendingReward+='  •  Blade +2'}
  episode(17+2*i);buildEncounters()
 }else{toast(objective(i));save()}
}
function meetJoel(){
 if(s.blessed)return episode(15,true)
 if(stars()<4){s.pendingReward='Recover four apron stars on the coffee roads';episode(14);return}
 s.blessed=true;s.track=null;s.pendingReward='Joel’s star • One rescue on each expedition'
 if(!s.seen.includes(14)){
  s.seen.push(15);episode(14)
 }else episode(15)
}
function buildEncounters(){
 nodes=nodes.filter(n=>n.event==null)
 foes=foes.filter(f=>f.event==null)
 for(let i=0;i<5;i++){
  let {x,y}=encounters[i]
  nodes.push({x,y,event:i,kind:castNames[i]})
  if(!s.quests[i]||s.quests[i]===9)continue
  for(let j=0;j<needed[i];j++){
   if(s.markers.includes(i*10+j))continue
   let {x:px,y:py}=searchSites[i][j][0]
   if(i===2){
    mob(px,py,1,2);Object.assign(foes.at(-1),{beast:0,event:i,piece:j,home:{x:px,y:py}})
   }else nodes.push({x:px,y:py,event:i,piece:j,kind:goods[i]})
  }
 }
}
function progressEvent(n){
 let i=n.event,k=i*10+n.piece
 if(s.markers.includes(k))return
 s.markers.push(k);s.quests[i]++;toast(objective(i));save()
}
