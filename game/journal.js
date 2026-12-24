function mainTask(){
 if(s.seal===12)return 'Dawn restored • Story complete'
 if(dungeon()){
  if(!foes.length)return nodes.some(n=>n.kind==='Valve')?'Shut the steam valves':'Take the north gate'
  if(boss())return s.seal===11&&s.room===depth-1?'Break Mara’s crown':'Defeat the warden'
  return 'Clear '+areas[s.seal]+'  '+(s.room+1)+'/'+depth
 }
 if(s.journey===3&&s.place===0)return s.building===1?'Speak to Shon at the counter':'Find Shon in Supplies'
 if(s.journey===8&&s.place===1)return s.building===3?'Speak to Kieran':'Enter the Guild castle'
 if(s.place===0&&s.journey===4)return 'Leave by the east road'
 if(s.journey>=9&&s.place===1)return 'Guild • '+areas[s.seal]+'  '+s.seal+'/12'
 return wild()?storyDestination()?.title||chapters[s.journey]:chapters[s.journey]
}
function sideList(){
 const list=s.discovered.map(i=>{
  const done=s.quests[i]===9, active=s.quests[i]&&!done
  const pick=active&&searchSites[i].map(([p],piece)=>({...p,piece}))
   .filter(n=>!s.markers.includes(i*10+n.piece)).sort((a,b)=>dist(playerOnMap(),a)-dist(playerOnMap(),b))[0]
  const live=pick&&foes.find(f=>f.event===i&&f.piece===pick.piece)
  const hint=pick?searchSites[i][pick.piece][1]:''
  return {id:'q'+i,name:questTitles[i],point:live||pick||encounters[i],done,
   status:done?'Completed':active?'Active':'Discovered',
   task:done?'Apron star earned':!active?'Talk to '+castNames[i]:objective(i),
   detail:done?scriptLines[i][3]:questClue(i)+(hint?' Next stop • '+hint:'')}
 })
 if(stars()||s.seen.includes(14))list.push({id:'joel',name:'The last regular',point:shrine,done:!!s.blessed,
  status:s.blessed?'Completed':'Active',task:s.blessed?'Joel’s blessing':stars()<4?'Apron stars '+stars()+'/4':'Visit Joel’s shrine',
  detail:'Help the five strangers along the roads. Bring four apron stars to Joel at the southern shrine.'})
 for(let [id,state] of Object.entries(s.incidents||{})){
  const point=nodes.find(n=>n.incident===+id)||s.roadSites?.[id]
  const name=id%2?'Runaway cart':'Sealed boiler'
  list.push({id:'r'+id,name:name+' #'+(+id+1),done:state===2,status:state===2?'Completed':'Active',point,
   task:state===2?'Resolved':id%2?'Catch the cart':'Free the mechanic',
   detail:s.outcomes?.[id]||(id%2?'Catch the cart on the road and pull the brake.':'Listen for knocking inside the copper tank.')})
 }
 return list
}
function pinned(){
 if(!opt.pin)return null
 return sideList().find(q=>q.id===opt.pin&&!q.done)
}
function journal(){
 const list=sideList()
 panel('Journal',mainTask(),[
  ['Main quest  /  The stolen dreams',mainEntry],
  ['Side quests  /  '+list.filter(q=>!q.done).length+' open',()=>sidePage(false)],
  ['Completed  /  '+list.filter(q=>q.done).length,()=>sidePage(true)],
  ...(pinned()?[['Unpin  /  '+pinned().name,()=>setPin(null)]]:[]),
  ...(leader()?[['Books & memories',archive],['World map',mapMenu]]:[])
 ])
}
function mainEntry(){
 const detail=[
 'Gwen survived an attack on the delivery wagon. Find her on the road.',
 'Fight the two cherry hounds beyond the bridge and recover Nell’s silver cup.',
 'The cup belonged to the last missing courier. Follow the road east to Pike End.',
 'Show the cup to Shon inside the supply shop southwest of the coffee fountain.',
 'Leave Pike End by the east road. Find Duy by the boiler and ask about the number on the cup.',
 'Close both red valves along the road. Leave the speaking pipe open.',
 'Cross the bridge and listen to the voice inside the copper pipe.',
 'Carry the cup east to the city gate. Damien can get you inside.',
 'Find Kieran in the Guild castle north of Starfall’s coffee fountain.',
 'Return to the Guild after each seal. Free the sleeping couriers and break the Siren’s crown.'
 ]
 panel('The stolen dreams',s.seal===12?'The mill is silent. Nell has come home.':detail[s.journey]+'   '+mainTask(),leader()?[['Show the main route',()=>{s.track=null;closeMenu()}]]:[],journal)
}
function sidePage(completed,page=0){
 const list=sideList().filter(q=>q.done===completed)
 const rows=list.slice(page*6,page*6+6).map(q=>[(q.id===opt.pin?'◆ ':'')+q.name+'  /  '+q.status,()=>{
  panel(q.name,[q.task,q.detail,wild()&&q.point&&!q.done?bearing(q.point):''].join('  '),q.done?[]:[
   [opt.pin===q.id?'Unpin':'Pin to HUD',()=>setPin(opt.pin===q.id?null:q.id)]
  ],()=>sidePage(completed,page))
 }])
 if(list.length>6)rows.push(['Next page',()=>sidePage(completed,(page+1)%Math.ceil(list.length/6))])
 panel(completed?'Completed quests':'Side quests',list.length?'Select an entry to read it.':'No entries yet. Explore the roads.',rows,journal)
}
function setPin(id){
 opt.pin=id
 closeMenu()
 toast(id?'Side quest pinned':'Pin cleared')
}
function tracked(){
 if(s.track?.startsWith('w')){const n=destinations[+s.track.slice(1)];if(n)return {...n,title:n.name}}
 if(s.track?.startsWith('p')){const n=sites[+s.track.slice(1)];if(n)return {...n,title:n.kind}}
 if(s.track?.startsWith('b')){const i=+s.track.slice(1);if(!s.hunts.includes(i))return {...guardians[i],title:lords[i]}}
 return storyDestination()
}
function questHUD(){
 const target=wild()&&storyDestination(),side=pinned()
 const main=mainTask()+(target?'  '+bearing(target):'')
 const extra=side?side.task+(wild()&&side.point?'  '+bearing(side.point):''):''
 const x=191,w=447
 rect(x,10,w,extra?58:33,'#0e0a11d9')
 rect(x,10,3,extra?58:33,gold)
 label('◆  '+main,x+12,27,main.length>39?14:16,gold,'left')
 if(extra)label('◇  '+extra,x+12,52,extra.length>41?14:15,mint,'left')
 buttons.push({x,y:10,w,h:extra?58:33,fn:journal})
}
