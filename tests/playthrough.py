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
 for _ in range(2):a.keyboard.press('Enter')
 a.wait_for_timeout(350)
 print('Intro',a.evaluate('[cut,voice.currentTime]'))
 a.keyboard.press('Escape')
 a.wait_for_timeout(100)
 a.mouse.click(480,457)
 a.wait_for_function('s.place===3')
 a.wait_for_timeout(500)
 a.screenshot(path='samples/road.png')
 a.keyboard.press('m')
 a.wait_for_timeout(200)
 a.screenshot(path='samples/map.png')
 a.keyboard.press('Escape')
 print('sites',a.evaluate('[sites.length, new Set(sites.filter(p=>p.kind==="Journal").map(p=>p.leaf)).size,nodes.filter(n=>n.incident!=null).length]'))
 a.evaluate('encounter(0);menu.rows[0][1]()')
 a.wait_for_timeout(1350)
 print('voice',a.evaluate('[cut,film,speaking.currentTime]'))
 a.screenshot(path='samples/event.png')
 a.keyboard.press('Escape')
 a.wait_for_timeout(100)
 print('test quests',a.evaluate('''()=>{
  for(let i=0;i<5;i++){
   s.wx=encounters[i].x;s.wy=encounters[i].y;travel(3)
   if(i){interact(self());menu.rows[0][1]();nextScene(true)}
   if(i===2){for(let f of foes.filter(f=>f.event===i))strike(self(),f,100)}
   else for(let n of nodes.filter(n=>n.event===i&&n.piece!=null))collect(n)
   if(s.quests[i]!==needed[i]+1)throw Error('quest '+i+' '+s.quests)
   encounter(i);nextScene(true)
  }
  meetJoel();nextScene(true);actors[0].hp=0;step(.02,{})
  return [s.quests,s.blessed,s.rescued,self().hp,s.seen]
 }'''))
 a.reload()
 a.wait_for_function('ready')
 a.keyboard.press('Enter')
 assert a.evaluate('stars()===5&&s.blessed')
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
 print('co-op',a.evaluate('[ids.length,actors.map(p=>p.job),foes.find(f=>f.big).max]'))
 z.keyboard.press('4')
 z.wait_for_timeout(400)
 a.evaluate('episode(15)')
 z.wait_for_timeout(400)
 print('synced',z.evaluate('[film?.id,cut]'))
 a.close()
 others[0].wait_for_function('leader()')
 others[0].wait_for_timeout(400)
 print('handoff',others[0].evaluate('[actors.length,film?.id,foes.find(f=>f.big).max]'))
 for z in others:z.close()
 a=page(True)
 a.touchscreen.tap(480,491)
 a.wait_for_timeout(160)
 a.keyboard.press('Enter')
 a.keyboard.press('Enter')
 a.keyboard.press('Escape')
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
 assert x>490
 a.touchscreen.tap(881,321)
 a.wait_for_timeout(300)
 assert a.evaluate('self().haste>t')
 assert not errors
