const entrance=()=>roads[s.zone].doors[s.inside-1]
const services=['Bean Vault','Supplies','Roaster','Archivist','Chapel','Rest']
function node(x,y,kind,name,extra={}){nodes.push({x,y,name,kind,...extra})}
function spawn(x,y,id,boss,key){
 if(s.fallen[key])return
 const big=boss!=null,lv=1+(objective()?.act??4)*3
 const max=Math.round((big?[440,660,790,1560][boss]:([8,10].includes(id)?20:33)*(1+lv*.18))*(1+.7*(ids.length-1)))
 foes.push({x,y,idArt:id,lv,big,boss,name:big?bossNames[boss]:'',key,max,hp:max,cd:t+1.4,phase:1,hit:0,home:{x,y}})
}
function enter(zone,pos,house=0){
 const prior=actors
 s.zone=zone;s.inside=house
 if(!s.visited.includes(zone))s.visited.push(zone)
 buttons=[];goal=null;menu=null;until=0;shots=[];fx=[];nodes=[];foes=[]
 const [x,y]=pos?footing(...pos):(house?[480,401]:dungeon()?[480,441]:roads[zone].start)
 actors=ids.map((id,i)=>{
  const old=prior.find(p=>p.id===id)
  const a=hero(id,x,y)
  a.job=old?.job??opt.job??0
  a.hp=old?.hp||hp();a.buff=old?.buff||0;a.immune=t+1
  if(i)displace(a,i%2?-32:32,i===3?24:0)
  return a
 })
 if(!house){
  if(wild()){
   const road=roads[zone]
   road.doors?.forEach(([x,y,type,name],i)=>node(x,y,'door',name,{door:i+1}))
   road.fruit?.forEach(([x,y],i)=>{let key=zone+'-'+i;if(!s.picked[key])node(x,y,'fruit','Coffee cherries',{key})})
   road.pack?.forEach(([id,x,y],i)=>spawn(x,y,id,null,zone+'-'+i))
   if(zone===2){
    node(835,604,'spring','Coffee fountain')
    ;[[3,394,489],[4,995,526],[6,722,392]].forEach(([id,x,y],i)=>node(x,y,'local',['Picker','Brewer','Guard'][i],{id,i}))
   }
   if(zone===5)node(842,616,'spring','Court fountain')
   if(zone===1)node(705,568,'local','Picker',{id:3,i:0})

   if(zone===3&&s.items.includes('Highland beans'))node(1339,510,'vendor','Joel',{id:21})
  }else{
   stagePacks[zone]?.forEach((id,i)=>spawn(...[[184,295],[574,358],[771,284]][i],id,null,zone+'-'+i))
  }
 }
 refresh()
 save()
}
function refresh(){
 const n=objective(),here=n?.zone===s.zone
 nodes=nodes.filter(b=>!['story','leave','service','book','return','relief','switch'].includes(b.kind))
 if(s.inside){
  const type=entrance()[2],story=here&&s.inside===n.door
  node(480,349,'service',story?n.name:services[type],{id:story?n.art:[19,4,5,portraits[7],22,3][type],story})
  node(480,478,'leave','Outside')
  return
 }
 bookSites.forEach(([z,x,y],i)=>{
  if(z!==s.zone||s.books.includes(i))return
  if(i>=1&&i<=3&&!s.fallen['boss'+(i-1)])return
  if(i===4&&!s.items.includes('Council keys'))return
  node(x,y,'book','Read book',{book:i})
 })
 if(!n)return
 if(!here){node(...(wild()?roads[s.zone].end:[480,243]),'return','To '+areas[n.zone]);return}
 if(s.field)return showField()
 if(n.door)return
 if(n.boss!=null){
  if(!foes.some(f=>f.big))spawn(n.x,n.y,n.art,n.boss,'boss'+n.boss)
  if(!s.seen.includes(n.intro))episode(n.intro)
 }else{
  if(n.choice)nodes=nodes.filter(b=>b.kind!=='spring')
  node(n.x,n.y,'story',n.name,{id:n.art,story:true})
 }
}
function mission(){
 const n=objective(),find=k=>nodes.find(b=>b.kind===k)
 if(s.inside){
  const service=find('service')
  return service.story?['Speak to '+n.name,service]:['Return outside',find('leave')]
 }
 if(!n)return ['Dawn restored',null]
 if(n.zone!==s.zone)return ['Return to '+areas[n.zone],find('return')]
 if(s.field){
  const {at,trial,left}=s.field,c=crossings[trial]
  const next=nodes.find(n=>n.kind==='switch'&&n.index===c.order[at])
  return [(c.relay?'Carry fire':'J • Read clue')+'  '+at+'/'+c.order.length+(left>0?'  '+Math.ceil(left)+'s':''),c.relay?next:null]
 }
 if(n.door)return [n.name+' • '+roads[s.zone].doors[n.door-1][3],nodes.find(b=>b.door===n.door)]
 if(find('relief'))return ['Open the relief rune',find('relief')]
 if(n.boss!=null)return ['Defeat '+n.name,foes.find(f=>f.big)]
 if(n.to!=null&&foes.length)return ['Secure the road • '+foes.length,foes.slice().sort((a,b)=>dist(self(),a)-dist(self(),b))[0]]
 return [n.name,find('story')]
}
function progress(){
 const n=objective()
 menu=null;goal=null
 s.at=n.join?join:s.at+1
 s.work=null
 if(n.prize){
  s.items.push(n.prize)
  if(n.prize==='Twin-Drum Coil')s.items.push('Oath-tag')
  if(n.prize==='Pressurized Silk Seal')s.items.push('Seal ledger')
  if(n.prize==='Highland beans')s.beans+=4
  let tier=sets.indexOf(n.prize)
  if(tier>0){
   s.gear=[tier,tier,tier]
   actors.forEach(a=>a.hp=hp())
  }
 }
 if(n.work){
  s.g+=6;s.beans+=1
  actors.forEach(a=>a.hp=Math.min(hp(),a.hp+hp()*.12))
 }
 if(n.to!=null){
  if(n.to===2){actors.forEach(a=>a.hp=hp());s.bag[0]+=2}
  enter(n.to)
 }else if(!objective())enter(0,[345,420])
 else refresh()
 soundAt(21,self())
 if(n.scene)episode(n.scene)
 else if(n.prize)toast(n.prize+' received')
 else if(n.work)toast('6 G • 1 bean • Health restored')
 if(!n.scene&&objective()&&n.act!==objective().act)toast('Act '+(objective().act+1)+' • '+acts[objective().act])
 save()
}
function pursue(){
 const n=objective()
 if(n.choice){
  const choose=index=>{s.at=index;enter(2,[836,622])}
  return panel('The flooded stacks','The seal opens only once. Descend for the original ledger and Sirenmail, or recover the imprint upstairs. Both paths reveal the truth.',[
   ['Descend • The Velvet Siren',()=>choose(wet)],['Stay • Reconstruct the ledger',()=>choose(dry)]])
 }
 if(n.to!=null&&foes.length)return toast(mission()[0])
 if(crossings[n.name])return startField()
 if(n.work)return workbench()
 progress()
}
function service(){
 const type=entrance()[2]
 if(type===0)return vault()
 if(type===1)return shop()
 if(type===2)return brew()
 if(type===3)return books()
 panel(entrance()[3],type===4?'Draw slow. Never let the last drop boil dry.':'A warm kettle stands by the hearth.',[['Rest and recover',restore],['Read field notes',()=>books()]])
}
function restore(){actors.forEach(a=>a.hp=hp());closeMenu();toast('Health restored')}
function collect(n){
 if(!nodes.includes(n))return
 if(n.story)return pursue()
 switch(n.kind){
 case 'switch':return operateField(n)
 case 'return':return enter(objective().zone)
 case 'door':return enter(s.zone,null,n.door)
 case 'leave':return enter(s.zone,entrance())
 case 'service':return service()
 case 'vendor':return panel('Joel’s cart','Unburned highland beans. A bargain while the bells are quiet.',[['Three beans • 2 G',()=>{if(s.g<2)return toast('Need 2 G');s.g-=2;s.beans+=3;closeMenu()}]])
 case 'local':return panel(n.name,villageLines[n.i][objective()?.act??4],[])
 case 'fruit':s.picked[n.key]=true;s.beans+=3;s.milk++;nodes.splice(nodes.indexOf(n),1);toast('+3 beans   +1 milk');break
 case 'spring':return restore()
 case 'book':s.books.push(n.book);refresh();readBook(n.book);break
 case 'relief':{
  const boss=foes.find(f=>f.big)
  if(boss){boss.vented=true;boss.frozen=t+4;shots=[];toast('Pressure released • Strike!')}
  nodes.splice(nodes.indexOf(n),1);break
 }
 }
 save()
}
function inReach(a,n){
 // Allow talking across a counter even when standing against its front edge.
 if(n.kind==='service'&&a.y<n.y)return Math.abs(a.x-n.x)<86
 return dist(a,n)<86
}
function interact(a){
 const n=nodes.filter(n=>inReach(a,n)&&clearPath(a,n)&&n.kind!=='sign').sort((b,d)=>dist(a,b)-dist(a,d))[0]
 if(n)collect(n);else toast('Move closer to interact')
}
function clockText(seconds){
 const minutes=Math.floor(seconds/60)
 return Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m '+String(Math.floor(seconds%60)).padStart(2,'0')+'s'
}
function playTimes(){
 const total=s.played.reduce((a,b)=>a+b,0)
 const rows=acts.slice(0,1+(objective()?.act??4)).map((a,i)=>[a+'   '+clockText(s.played[i]),()=>panel(a,synopsis[i],[],playTimes)])
 panel('Time in Caldora',clockText(total)+' • Includes story scenes and puzzles. Pauses in menus and hidden tabs.',rows,journal)
}
function journal(){
 const n=objective()
 if(s.field&&s.zone===n.zone&&!s.inside){
  const trial=crossings[s.field.trial]
  return panel('Caldora',trial.title+' • '+trial.note,[['Return to the crossing',closeMenu]])
 }
 panel('Caldora',n?'Act '+(n.act+1)+' • '+acts[n.act]+' / '+mission()[0]+'   '+synopsis[n.act]:'The Second Pour • Dawn has returned to Briarwell.',leader()?[
 ['Memories',()=>chronicle()],['Field books   '+s.books.length+'/5',()=>books()],['Time by act',playTimes],['Key items',()=>panel('Key items',s.items.join(' • ')||'Your satchel is empty.',[],journal)],['Chapter map',mapMenu]]:[])
}
function mapMenu(page=0){
 if(!leader())return
 const current=objective()?.zone
 const order=[...new Set([current,...s.visited].filter(z=>z!=null))]
 const rows=order.slice(page*6,page*6+6).map(z=>[(z===current?'◆  ':'')+areas[z],()=>enter(z)])
 if(order.length>6)rows.push(['More places',()=>mapMenu((page+1)%Math.ceil(order.length/6))])
 panel('Chapter map','◆  Main story. Revisit any place you have reached.',rows)
}
