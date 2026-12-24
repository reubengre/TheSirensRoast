from pathlib import Path
Path("samples").mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 errors=[]
 def page(touch=False):
  a=b.new_page(viewport={'width':960,'height':540},has_touch=touch,is_mobile=touch)
  a.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e)))
  a.goto('http://localhost:3000')
  a.wait_for_function('ready',timeout=12000)
  return a
 a=page()
 a.keyboard.press('Enter')
 a.wait_for_timeout(200)
 a.screenshot(path='samples/class.png')
 a.keyboard.press('Enter')
 a.wait_for_timeout(150)
 a.screenshot(path='samples/skills.png')
 a.keyboard.press('Enter')
 a.wait_for_function("wild() && !menu && cut<0 && mixer.ctx.state==='running' && Object.keys(mixer.buffers).length===11")
 assert a.evaluate("self().x===startRoad.x && s.journey===0 && !s.waypoints.length")
 a.wait_for_timeout(350)
 a.screenshot(path='samples/road.png')
 a.keyboard.press('m')
 a.wait_for_timeout(200)
 a.screenshot(path='samples/map.png')
 a.mouse.click(271,210)
 a.wait_for_function('menu?.zoom===3')
 a.mouse.click(480,260)
 a.wait_for_function('menu?.zoom===12')
 a.keyboard.press('Escape')
 # Check real audio samples reaching the master bus before and after toggles.
 a.evaluate('''()=>{
  const m=mixer.ctx.createAnalyser()
  mixer.master.connect(m)
  window.peak=async(trigger)=>{
    if(trigger)trigger()
    const samples=new Float32Array(m.fftSize)
    let top=0
    for(let i=0;i<15;i++){
     await new Promise(r=>setTimeout(r,25))
     m.getFloatTimeDomainData(samples)
     top=Math.max(top,...samples)
    }
    return top
  }
 }''')
 def peak(trigger=''):
  return a.evaluate('peak(()=>{'+trigger+'})')
 bgm=peak()
 a.evaluate('opt.music=false;mixAudio()')
 a.wait_for_timeout(500)
 muted=peak()
 attack=peak('ability(self(),0)')
 a.wait_for_timeout(1250)
 hound=peak('creatureSound({...self(),beast:0})')
 print('Audio peaks',bgm,muted,attack,hound)
 assert min(bgm,attack,hound)>.001 and muted<.0001
 a.evaluate('opt.audio=false;mixAudio()')
 a.wait_for_timeout(280)
 assert peak('soundAt(2,self())')<.0001
 a.evaluate('opt.audio=true;mixAudio()')
 # Start the story using the normal click-to-walk path.
 a.mouse.click(664,220)
 a.wait_for_function("film?.id===26 && mixer.speech!=null")
 assert peak()>.001
 a.screenshot(path='samples/event.png')
 a.keyboard.press('Escape')
 a.evaluate('opt.music=true;mixAudio()')
 print('World',a.evaluate('''()=>{
  const ensure=(cond,msg)=>{if(!cond)throw Error(msg)}
  const near=p=>{self().x=p.x;self().y=p.y;frontier()}
  const at=p=>{near(p);interact(self())}
  const skip=()=>{while(cut>=0)nextScene(true)}
  const story=()=>{at(storyStops.find(n=>n.stage===s.journey&&!(n.valve&s.valves)));skip()}
  ensure(s.journey===1,'Gwen')
  fastTravel(1);ensure(!s.waypoints.length&&wild()&&self().x<10000,'Undiscovered travel')
  for(let p of [...sites,...nodes,...guardians,...searchSites.flat().map(n=>n[0])])ensure(!blocked(p.x,p.y),JSON.stringify(p))
  for(let p of bridges){
   let a={x:p.x-150,y:p.y}
   displace(a,300,0)
   ensure(Math.abs(a.x-p.x-150)<1,'Bridge '+p.i+'/'+p.r)
   const y=p.y+400,x=waterX(p.i,y)
   a={x:x-115,y};displace(a,320,0)
   ensure(a.x<x-95,'River crossing')
  }
  for(let p of towns){
   ensure(blocked(...Object.values(townPoint(p,...p.fountain))),'Fountain collision')
   for(let d of p.entries)ensure(clickRoute(p.arrival,d),'Locked out of '+d.kind)
  }
  for(let [i,legs] of searchSites.entries())for(let [p] of legs)ensure(dist(p,encounters[i])>900,'Short fetch')
  story();ensure(s.journey===1,'Cup without defeating enemies')
  for(let f of foes.filter(f=>f.courier))strike(self(),f,100)
  foes=foes.filter(f=>f.hp>0)
  story();ensure(s.journey===2,'Cup')
  near({x:towns[0].left+10,y:9250})
  ensure(wild()&&s.journey===3&&s.waypoints.join()==='0','Walk into Pike')
  at(towns[0].entries[1]);ensure(s.building===1&&s.place===0,'Pike Supplies')
  self().y=serviceY()+10;interact(self());skip();ensure(s.journey===4,'Talk to Shon')
  interact(self());ensure(menu.title.includes('Supplies'),'Supply merchant');closeMenu()
  leaveTown()
  for(let [town,index] of [[0,0],[0,2],[0,4]]){
   const d=towns[town].entries[index]
   at(d);ensure(s.building===index&&insideBuilding(),'Door '+index)
   self().y=serviceY()+10;interact(self());ensure(menu,'Service '+index)
   closeMenu();leaveTown();ensure(wild()&&dist(d,self())<40,'Return outside')
  }
  story();ensure(s.journey===5,'Duy')
  story();ensure(s.valves===1,'Valve 1')
  story();ensure(s.journey===6,'Valve 2')
  story();ensure(s.journey===7,'Pipe')
  story();ensure(s.journey===8&&wild()&&s.waypoints.includes(1),'Damien')
  at(towns[1].entries[3]);self().y=serviceY()+10;interact(self());skip()
  ensure(s.journey===9&&s.place===1,'Guild')
  fastTravel(0);ensure(wild()&&townAt(self().x,self().y)?.id===0,'Travel to Pike')
  for(let i=2;i<6;i++)near(destinations[i])
  ensure(s.waypoints.length===6,'Waypoints')
  return [bridges.length,walls.length,s.journey,s.waypoints,sites.length]
 }'''))
 a.evaluate('fastTravel(0);until=0')
 a.wait_for_timeout(200)
 a.screenshot(path='samples/pike-end.png')
 a.keyboard.press('m')
 a.wait_for_timeout(200)
 a.mouse.click(714,490)
 a.wait_for_function('menu?.zoom===3')
 a.mouse.click(714,490)
 a.wait_for_function('menu?.zoom===12')
 a.screenshot(path='samples/streets.png')
 a.keyboard.press('Escape')
 a.evaluate('fastTravel(1);until=0')
 a.wait_for_timeout(200)
 a.screenshot(path='samples/starfall.png')
 a.evaluate('enterDoor(towns[1].entries[0]);until=0')
 a.wait_for_timeout(200)
 a.screenshot(path='samples/bank.png')
 a.mouse.click(480,180)
 a.wait_for_function("menu?.title==='Bean Vault'")
 a.keyboard.press('Enter')
 assert a.evaluate('s.bank>0 && s.g===0')
 a.keyboard.press('ArrowDown')
 a.keyboard.press('Enter')
 assert a.evaluate('s.bank===0 && s.g>0')
 a.keyboard.press('Escape')
 a.mouse.click(480,463)
 a.wait_for_function('wild()')
 # Visit two strangers, then pin, swap, unpin and restore via Journal.
 a.evaluate('''()=>{
  s.discovered=[]
  for(let i of [0,1]){
   self().x=encounters[i].x;self().y=encounters[i].y;frontier();interact(self())
   menu.rows[0][1]();nextScene(true)
  }
 }''')
 def pin(i):
  a.keyboard.press('j')
  a.keyboard.press('ArrowDown')
  a.keyboard.press('Enter')
  for _ in range(i):a.keyboard.press('ArrowDown')
  a.keyboard.press('Enter')
  a.keyboard.press('Enter')
 pin(0)
 assert a.evaluate("pinned().id==='q0'&&mainTask().includes('Guild')")
 pin(1)
 assert a.evaluate("pinned().id==='q1'&&sideList().filter(q=>!q.done).length===2")
 pin(1)
 assert a.evaluate('!pinned()')
 pin(0)
 a.reload()
 a.wait_for_function('ready')
 a.keyboard.press('Enter')
 assert a.evaluate("pinned().id==='q0'")
 a.evaluate('self().x-=123;self().y+=35')
 a.wait_for_timeout(250)
 a.screenshot(path='samples/tracked.png')
 a.keyboard.press('j')
 a.wait_for_timeout(150)
 a.screenshot(path='samples/journal.png')
 a.keyboard.press('Escape')
 print('test quests',a.evaluate('''()=>{
  for(let i=0;i<5;i++){
   s.wx=encounters[i].x;s.wy=encounters[i].y;travel(3)
   if(i>1){interact(self());menu.rows[0][1]();nextScene(true)}
   if(i===2){for(let f of foes.filter(f=>f.event===i))strike(self(),f,100)}
   else for(let n of nodes.filter(n=>n.event===i&&n.piece!=null))collect(n)
   if(s.quests[i]!==needed[i]+1)throw Error('quest '+i+' '+s.quests)
   encounter(i);nextScene(true)
  }
  if(pinned()||sideList().filter(q=>q.done).length!==5)throw Error('Journal completion')
  self().x=shrine.x;self().y=shrine.y;frontier();interact(self());nextScene(true);actors[0].hp=0;step(.02,{})
  return [s.quests,s.blessed,s.rescued,self().hp,s.seen]
 }'''))
 a.reload()
 a.wait_for_function('ready')
 a.keyboard.press('Enter')
 assert a.evaluate('stars()===5&&s.blessed')
 print('Roadside incidents',a.evaluate('''()=>{
  const results=[]
  for(const i of [0,1]){
   const n=nodes.find(n=>n.incident!=null&&n.incident%2===i)
   self().x=n.x;self().y=n.y
   frontier();roadside(self())
   setPin('r'+n.incident)
   if(!pinned())throw Error('Missing incident')
   interact(self());menu.rows[0][1]()
   if(pinned()||!sideList().some(q=>q.id==='r'+n.incident&&q.done))throw Error('Incident completion')
   results.push(s.outcomes[n.incident])
  }
  return results
 }'''))
 print('skills',a.evaluate('''()=>{
  travel(2)
  let used=[]
  for(let job=0;job<3;job++)for(let i=0;i<4;i++){
   let a=self();a.job=job;a.cool=[0,0,0,0];a.energy=100
   foes=[];mob(a.x+58,a.y,1,2)
   ability(a,i)
   if(a.cool[i]<=t)throw Error(job+' '+i)
   used.push(classes[job].moves[i][0])
  }
  return used
 }'''))
 print('Story scenes',a.evaluate('''()=>{
  const story=[]
  for(let i=0;i<11;i++){
   s.room=depth-1;foes=[];advance()
   if(film?.id!==2+i)throw Error('Story order '+i)
   story.push(film.id);nextScene(true);travel(2)
  }
  return story
 }'''))
 a.evaluate('s.seal=11;s.room=179;travel(2);nextScene();foes[0].hp*=.2;step(.016,{})')
 assert a.evaluate('foes[0].phase===3')
 a.evaluate('foes=[];advance()')
 assert a.evaluate('s.seal===12 && cut===5')
 a.evaluate('nextScene()')
 assert a.evaluate('film.id===13')
 a.evaluate('nextScene(true);travel(3);connect("roasttest")')
 a.wait_for_function('room!==""')
 others=[]
 for j in range(3):
  z=page()
  z.evaluate("location.hash='roasttest';opt.job="+str(j)+";begin()")
  z.wait_for_function('actors.length==='+str(j+2),timeout=5000)
  others.append(z)
 a.wait_for_timeout(900)
 assert a.evaluate('ids.length===4')
 print('co-op',a.evaluate('[ids.length,actors.map(p=>p.job),foes.find(f=>f.big).max]'))
 z.keyboard.press('4')
 z.wait_for_timeout(400)
 a.evaluate('episode(15)')
 z.wait_for_timeout(400)
 assert z.evaluate('film?.id===15')
 print('synced',z.evaluate('[film?.id,cut]'))
 a.close()
 others[0].wait_for_function('leader()')
 others[0].wait_for_timeout(400)
 assert others[0].evaluate('actors.length===3')
 print('handoff',others[0].evaluate('[actors.length,film?.id,foes.find(f=>f.big).max]'))
 for z in others:z.close()
 a=page(True)
 a.touchscreen.tap(480,491)
 a.wait_for_timeout(160)
 a.keyboard.press('Enter')
 a.keyboard.press('Enter')
 a.wait_for_timeout(600)
 print('mobile',a.evaluate('[mode,opt.touch,cut]'))
 cdp=a.context.new_cdp_session(a)
 def touch(kind,x=0,y=0):
  cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y}] if kind!='touchEnd' else []})
 touch('touchStart',112,419)
 touch('touchMove',159,407)
 a.wait_for_timeout(550)
 a.screenshot(path='samples/stick.png')
 touch('touchEnd')
 x=a.evaluate('self().x')
 print('Moved',x)
 assert x>9630
 a.touchscreen.tap(881,321)
 a.wait_for_timeout(300)
 assert a.evaluate('self().haste>t')
 assert not errors
