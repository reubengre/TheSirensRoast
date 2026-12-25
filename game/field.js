// Physical, in-world puzzles. Clues describe the actual order of the stops.
// A wrong move costs a beat, never a reload. No spawning while crossing.
const crossings={
 'Bridge sluice':{
  title:'Black water',note:'Shon chalked the order on the mill rail. Shut the bank by the cottage, then the willows, then the bridge.',
  points:[['Willows',832,492],['Bridge',1063,610],['Cottage',453,419]],order:[2,0,1]},
 'Ash-Pine Shrine':{
  title:'Follow the warmth',note:'Carry the spark from the mill lamp to the ash shrine. The lantern gutters in the fog. Touch each flame before the spark dies.',
  points:[['Mill lamp',423,535],['Boundary',771,529],['Shrine',523,466]],order:[0,1,2],relay:9},
 'Prime the cistern':{
  title:'Under the east wall',note:'The pressure builds from the cellar up. Fill the sump before the tank. The chimney must open last. Avoid the orange steam jets.',
  points:[['Tank',754,309],['Chimney',252,262],['Sump',211,415]],order:[2,0,1],vents:[340,600]},
 'Choir register':{
  title:'The service bell',note:'The bells were used to pass warnings through the stone. Ring the old distress call. Low, high, middle, low, middle.',
  points:[['Middle',454,288],['Low',202,383],['High',762,356]],order:[1,2,0,1,0],bells:true},
 'Counterweight':{
  title:'Clear the throat',note:'Pressure flows in reverse. Release the throat, then the neck, then the basin. Once the pressure drops, sound the throat again.',
  points:[['Neck',692,324],['Basin',443,399],['Throat',248,293]],order:[2,0,1,2],vents:[338,570]},
 'Drum B':{
  title:'One night shift',note:'The Warden’s tag reads left, right, right, both. Start on Brass One and pull the central lever last.',
  points:[['Brass Two',710,360],['Both',475,289],['Brass One',194,392]],order:[2,0,0,1],vents:[282,490,640]},
 'Evacuation order':{
  title:'The fourth bolt',note:'Damien sealed the hatches clockwise starting in the north. Take the bolts off in exactly the opposite order.',
  points:[['South',482,427],['North',482,248],['East',769,332],['West',174,319]],order:[3,0,2,1],vents:[328,617]},
 'Drain the stacks':{
  title:'A light under ice',note:'Run a flame from the scriptorium to the sunken stacks before the cold puts it out. A lit lantern marks your next stop.',
  points:[['Scriptorium',164,292],['Stacks',813,280],['Index',690,413],['Scrolls',287,413]],order:[0,2,3,1],relay:8,vents:[473]},
 'Ridge beacon':{
  title:'The watchfires',note:'Carry the scout’s light from the southern watchfire to the gate. A chain of hearths once kept this whole pass free of fog.',
  points:[['South',733,635],['East',1308,496],['North',869,449],['Ridge',1060,573]],order:[0,2,3,1],relay:7},
 'Vesper gate':{
  title:'The last bell',note:'Repeat the warning from the Choir Walk, then signal all clear with a high note. The full call is low, high, middle, low, middle, high.',
  points:[['High',691,308],['Low',263,292],['Middle',481,398]],order:[1,0,2,1,2,0],bells:true,vents:[344,592]},
 'Drain the flues':{
  title:'The last clean flame',note:'Light all four pilot burners before they cool. Begin at the west burner and follow the spark. Roll through steam just as the grates flash.',
  points:[['West',171,357],['North',484,252],['East',785,337],['South',460,424]],order:[0,1,3,2],relay:6,vents:[307,623]}
}
function startField(){
 const trial=crossings[objective().name]
 panel(trial.title,trial.note,[['Begin',()=>{
  s.field={at:0,trial:objective().name}
  refresh();closeMenu()
 }]])
}
function showField(){
 const f=s.field,trial=crossings[f.trial]
 trial.points.forEach(([name,x,y],i)=>node(x,y,'switch',name,{id:trial.relay?28:trial.bells?31:29,index:i}))
}
function operateField(n){
 const f=s.field,trial=crossings[f.trial]
 if(trial.order[f.at]!==n.index){
  toast('Wrong order • J for the clue')
  return
 }
 if(trial.bells)playSample('effects',21,.6,[.8,1,1.28][['Low','Middle','High'].indexOf(n.name)])
 else soundAt(5,n)
 if(++f.at===trial.order.length){
  s.field=null;nodes=nodes.filter(n=>n.kind!=='switch')
  progress();return
 }
 if(trial.relay)f.left=trial.relay
 save()
}
function ventTime(i){return (t+i*1.73)%4.6}
function fieldTick(dt){
 const f=s.field
 if(!f||s.zone!==objective().zone||s.inside)return
 const trial=crossings[f.trial]
 if(f.left>0&&(f.left-=dt)<=0){f.at=0;toast('Spark lost • Relight the first lamp')}
 trial.vents?.forEach((x,i)=>{
  if(ventTime(i)>3.7)for(const a of actors)if(Math.abs(x-a.x)<29)hurt(a,12)
 })
}
function fieldArt(){
 if(!s.field||s.zone!==objective()?.zone||s.inside)return
 const trial=crossings[s.field.trial]
 trial.vents?.forEach((x,i)=>{
  const q=ventTime(i)
  for(let y=234;y<=459;y+=18){
   rect(x-25,y,50,12,'#1c1621bd')
   for(let k=-2;k<=2;k++)rect(x+k*10-2,y+2,4,8,q>2.9?'#f99838':'#786752')
   if(q>3.7)light(x,y-12,34,'#ff7a21b3')
  }
  if(q>3.7)for(let k=0;k<55;k++){
   const h=(t*82+7*k)%53
   rect(x+(k*113%53)-26,237+k*47%221-h,7,8,'#f9e9c983')
  }
 })
}
