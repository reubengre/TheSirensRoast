const scriptLines=
[["Six cups every night. Five of us left to drink them.","Joel took his coffee black. I still pour his first.","That cart had the last of our winter beans. Give me a hand?","I'll put the kettle on. First cup goes to the driver.","Before the boilers, we paid for coffee with copper. Then it was sleep.","I signed the order. My boy was freezing, and the mill made heat.","I kept his apron behind the counter. Look in the pocket.","Four little stars. That's how he marked a regular's cup.","Pull up a chair, old friend. Your coffee's gone cold."],["Hear that knocking? I shut the grinder off an hour ago.","Somebody's tapping back from inside the copper.","Ice in the return pipes. Open both valves before the tank cracks!","That's it. Look at the steam. It's writing names.","My father forged the crown. I held the lamp for him.","I can reverse the pump. I need the pressure off those seals.","I found a way to heat the houses with the spent grounds.","Stay clear of the red steam. I'll keep the line open.","For once, that sound is just a kettle."],["Last night I forgot my sister's face. This morning I forgot her name.","Look. It's still here on the side of her cup.","The hounds caught the scent of my coffee. Can you draw them off?","I owe you one. Take this star from my apron.","I found a pearl in the cherries. I heard her laughing inside it.","The green aprons hid the sleepers in our cellars.","Her name was Nell. She liked her latte with too much foam.","When the mill goes dark, I'll take the first watch.","She remembered me. She even remembered my terrible coffee."],["I guarded these gates for twenty years. Nobody ever came out.","The crown keeps her singing. The song keeps us awake.","My patrol's gone. Help me get their badges back.","Three names. I'll see their families get paid.","That knight in the brass shell was my first recruit.","I put him in there. The guild called it a promotion.","You take the stairs. I'll hold the loading dock.","Aim for the crown. Leave the woman under it alive.","No more night watch. I think I'll grow beans."],["They've crossed out every sixth name in the ledger.","Hold the page over your espresso. The ink comes back in steam.","The wind took my pages. Please, before the ink runs!","These aren't debts. They're directions to the missing cups.","A star meant one free refill. Now it means one hour taken.","I copied the old bargain. Every dream goes home at dawn.","There's a sixth signature, right beneath the Siren's.","The last seal is a receipt. Give it back to her.","First entry in the new book. Six coffees, paid in full."],["You kept my cup. I thought the sea had swallowed it.","I'm Joel. I served the first cup, and I owe the last.","Every time the mill took a name, I scratched it into the silver.","Find four stars on the old coffee roads. Bring them to my shrine.","Those stars belong to people who gave up sleep for strangers.","Put them in the cup. Slowly. That's a century of mornings.","Keep my star. If you fall, it'll buy you another breath.","Mara, the debt is mine. Let the rest of them go.","Black, no sugar. You remembered."]]
const castNames=['Shon','Duy','Gwen','Damien','Kieran','Joel']
const titles=['Keeper of Pike End','Boiler mechanic','Cherry picker','Gate captain','Ledger clerk','The first barista']
const performances=castNames.map((_,i)=>new Audio('npc'+i+'.mp3'))
let film=null, beatStart=0, speaking=null
const episodes=[
 ['The sixth cup','00','01'],
 ['A name in steam','20','21','40','41'],
 ['A closed mill','10','11','30','31'],
 ['The price of warmth','04','05'],
 ['Snow in a pearl','24','25'],
 ['The loyalty mark','44','45'],
 ['Under the brass','34','35'],
 ['The lamplighter','14','15'],
 ['One free refill','06','07','46'],
 ['Nell','26','27'],
 ['Spent grounds','16','36'],
 ['The receipt','47','17','37'],
 ['The name beneath the grounds','51','52','57'],
 ['Six coffees','18','28','38','48','08','58'],
 ['Echo at the shrine','50','51','52','53'],
 ['The last regular','54','55','56'],
 ['Winter stock','02'],['The first pour','03'],
 ['The return line','12'],['A message in steam','13'],
 ['A scent on the wind','22'],['An apron star','23'],
 ['The lost patrol','32'],['Next of kin','33'],
 ['Loose leaves','42'],['A map in ink','43']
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
function stopSpeech(){voice.pause();for(let a of performances)a.pause()}
function playVoice(){
 stopSpeech()
 if(cut<0)return
 beatStart=performance.now()
 after=beatStart+5980
 let speaker=Math.floor((cut-6)/9), n=cut<6?cut:(cut-6)%9
 speaking=cut<6?voice:performances[speaker]
 speaking.muted=!opt.audio
 speaking.currentTime=n*6
 speaking.play().catch(()=>{})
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
 cut=6+Number(code[0])*9+Number(code[1])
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
 if(done===3&&!s.seen.includes(0)&&!skip)episode(0)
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
 let who=Math.floor((cut-6)/9)
 let title=film?episodes[film.id][0]:'The Siren’s Roast'
 let phrase=film?scriptLines[who][(cut-6)%9]:lines[cut]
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
 rect(x,504,Math.round((884-x)*clamp(elapsed/6,0,1)),2,'#caa567')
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
 ['Strangers  ·  '+stars()+'/5',strangers],
 ],pause)
}
const questTitles=['The overturned cart','Thin ice','A scent on the wind','The lost patrol','Loose leaves']
const tasks=['Recover both coffee sacks','Close both leaking valves','Defeat the three hounds','Find the three brass badges','Gather three torn pages']
const goods=['Sack','Valve','Hound','Badge','Page']
const needed=[2,2,3,3,3]
const stars=()=>s.quests.filter(n=>n===9).length
function strangers(){
 let list=[]
 for(let i of s.discovered)list.push([castNames[i]+'  ·  '+questTitles[i]+(s.quests[i]===9?'  ✓':''),()=>{
  if(s.quests[i]===9)return episode(17+i*2,true)
  panel(questTitles[i],(s.quests[i]?objective(i):'Someone on the road needs help.')+'  '+bearing(encounters[i]),[['Track on the road',()=>{s.track='q'+i;closeMenu()}]],strangers)
 }])
 if(s.seen.includes(14)||stars()>=1)list.push(['Joel  ·  '+(s.blessed?'Star restored':Math.min(4,stars())+'/4 stars'),()=>{s.track='joel';closeMenu()}])
 panel('Strangers',list.length?'Choose a discovered encounter to follow.':'Listen for voices along the coffee roads.',list,archive)
}
function objective(i){
 let count=s.quests[i]-1
 return count>=needed[i]?'Return to '+castNames[i]:tasks[i]+'  '+count+'/'+needed[i]
}
function encounter(i){
 let n=s.quests[i]
 if(n===9)return episode(17+2*i,true)
 if(!s.discovered.includes(i))s.discovered.push(i)
 if(!n){
  panel(questTitles[i],scriptLines[i][2],[['Help '+castNames[i],()=>{
   s.quests[i]=1;s.track='q'+i;episode(16+2*i);buildEncounters()
  }],['Keep walking',closeMenu]])
 }else if(n>needed[i]){
  s.quests[i]=9;s.g+=55;s.bag[0]+=2
  s.track=stars()>=4&&!s.blessed?'joel':null
  s.pendingReward='+1 apron star  •  55 G  •  2 lattes'
  if(stars()===5){s.blade+=2;s.pendingReward+='  •  Blade +2'}
  episode(17+2*i);buildEncounters()
 }else{s.track='q'+i;toast(objective(i));save()}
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
   let px=x+[217,-265,35][j],py=y+[-66,84,176][j]
   if(i===2){
    mob(px,py,1,2);Object.assign(foes.at(-1),{beast:0,event:i,piece:j,home:{x:px,y:py}})
   }else nodes.push({x:px,y:py,event:i,piece:j,kind:goods[i]})
  }
 }
}
function progressEvent(n){
 let i=n.event,k=i*10+n.piece
 if(s.markers.includes(k))return
 s.markers.push(k);s.quests[i]++;s.track='q'+i;toast(objective(i));save()
}
