"""Integration checks against a running local server. Requires Chromium and Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright
Path('samples').mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    errors=[]
    def page(touch=False):
        a=browser.new_page(viewport={'width':960,'height':540},has_touch=touch,is_mobile=touch)
        a.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e.stack)))
        a.goto('http://localhost:3000')
        a.set_default_timeout(9000)
        a.wait_for_function('ready')
        return a
    a=page()
    for _ in range(3):a.keyboard.press('Enter')
    a.wait_for_function("film && mixer.ctx.state==='running' && mixer.speech && mixer.music.length===3")
    a.keyboard.press('Enter')
    a.keyboard.press('Enter')
    a.wait_for_function('mixer.speech')
    a.keyboard.press('Escape')
    assert a.evaluate("s.at===0&&blocked(1155,540)&&!blocked(1155,610)")
    a.keyboard.press('j')
    assert a.evaluate("s.played[0]>0 && menu.rows.some(([title])=>title==='Time by act')")
    a.keyboard.press('Escape')
    a.keyboard.press('m')
    assert a.evaluate("menu.rows.length===1")
    a.keyboard.press('Escape')
    a.wait_for_function('buttons.some(b=>b.fn===journal)')
    x,y=a.evaluate("[(402-cx)*viewScale,(397-cy)*viewScale]")
    a.mouse.click(x,y)
    a.wait_for_function("menu?.work")
    a.keyboard.press('ArrowRight')
    a.keyboard.press('Enter')
    a.keyboard.press('Escape')
    state=a.evaluate("s.work.a")
    a.reload()
    a.wait_for_function('ready')
    a.keyboard.press('Enter')
    a.keyboard.press('e')
    assert a.evaluate('s.work.a')==state
    a.evaluate('while(menu?.work)hintWork()')
    assert a.evaluate("s.at===1&&s.items.includes('Copper filter')")
    a.keyboard.press('Escape')
    print('Opening • input • audio • gated travel • saved board')
    routes=a.evaluate("""()=>{
     const fail=[]
     for(let i=0;i<trail.length;i++){
      s.at=i
      const q=objective()
      enter(q.zone)
      if(film)nextScene(true)
      const all=[...nodes,...foes]
      foes=[]
      if(q.boss!=null)continue
      for(let b of all){
       if(s.zone>=7)continue
       ;[self().x,self().y]=roads[s.zone].start
       goal={x:b.x,y:b.y}
       for(let j=0;j<840&&goal;j++)step(1/45,{})
       if(goal||dist(self(),b)>12)fail.push([q.zone,b.name,b.x,b.y,Math.round(self().x),Math.round(self().y)])
      }
     }
     return [...new Set(fail.map(a=>JSON.stringify(a)))]
    }""")
    print('Route failures',routes)
    assert not routes
    a.close()
    for optional in (True,False):
        a=page()
        result=a.evaluate("""optional=>{
          opt.job=0;begin()
          let turns=0,bosses=0,steps=0
          function skip(){while(film)nextScene(true)}
          function check(ok,msg){if(!ok)throw Error(s.at+' '+objective()?.name+' '+msg)}
          function visit(b){
           check(b&&clickRoute(self(),b),'missing or unreachable '+b?.name)
           self().x=b.x;self().y=b.y
           interact(self())
          }
          skip()
          while(objective()&&steps++<100){
           const i=s.at,n=objective()
           check(s.zone===n.zone,'wrong zone')
           if(s.inside&&s.inside!==n.door)visit(nodes.find(b=>b.kind==='leave'))
           if(!s.inside&&n.door)visit(nodes.find(b=>b.door===n.door))
           if(foes.length&&n.to!=null){
            const old=s.zone
            collect(nodes.find(b=>b.story))
            check(s.zone===old,'unprotected exit')
           }
           for(const f of foes){
            if(f.big){
             bosses++
             check(s.seen.includes(n.intro),'intro')
             strike(self(),f,f.max*.58/(10+s.level*1.6));fight(f,.01)
             check(f.phase===2,'phase two')
             if(f.boss===3){
              check(film?.name==='Overpressure'&&f.hp===f.max/2,'half health')
              skip()
              strike(self(),f,999);check(f.hp>0,'no shield')
              visit(nodes.find(b=>b.kind==='relief'))
              check(f.vented,'rune')
             }else{
              f.hp=f.max*.25;fight(f,.01);check(f.phase===3,'phase three')
             }
            }
            strike(self(),f,999)
           }
           foes=foes.filter(f=>f.hp>0)
           for(const b of nodes.filter(n=>n.kind==='book')){visit(b);closeMenu()}
           if(n.boss!=null)step(.01,{})
           else {
            visit(mission()[1])
            if(n.choice)menu.rows[optional?0:1][1]()
            if(crossings[n.name]){
             menu.rows[0][1]()
             const c=crossings[n.name]
             for(const index of c.order)visit(nodes.find(b=>b.kind==='switch'&&b.index===index))
            }else if(n.work){
             check(menu?.work,'expected board')
             while(menu?.work&&turns++<4000){
              hintWork()
              if(menu?.work&&s.work.type==='D')operate(s.work.at)
             }
            }
           }
           check(s.at!==i,'no progress')
           if(n.scene)check(s.seen.includes(n.scene),'missing scene')
           skip()
          }
          check(!objective()&&s.seen.includes('The Second Pour'),'ending')
          check(s.books.length===(optional?5:4),'field books '+s.books)
          check(bosses===(optional?4:3)&&s.gear[0]===(optional?3:2),'forging')
          return {steps,bosses,turns,books:s.books,memories:s.seen.length}
        }""",optional)
        print('Campaign',result)
        a.close()
    a=page()
    a.evaluate("""()=>{
     opt.job=0;s.started=true;begin()
     for(let job=0;job<3;job++)for(let i=0;i<4;i++){
      let a=self();a.job=job;a.cool=[0,0,0,0];a.energy=100
      foes=[];spawn(a.x+58,a.y,8,null,'test'+job+i)
      ability(a,i)
      if(a.cool[i]<=t)throw Error(job+' '+i)
     }
     s.at=trail.findIndex(n=>n.boss===0);enter(11)
     connect('roasttest')
    }""")
    a.wait_for_function("room!==''")
    others=[]
    for j in range(3):
        z=page()
        z.evaluate("location.hash='roasttest';opt.job="+str(j)+";begin()")
        z.wait_for_function('actors.length==='+str(j+2))
        others.append(z)
    a.wait_for_function('ids.length===4')
    z.wait_for_function("film?.name==='Vespers'")
    assert abs(a.evaluate("foes.find(f=>f.big).max")-1364)<.1
    a.close()
    others[0].wait_for_function('leader()&&actors.length===3')
    assert abs(others[0].evaluate("foes.find(f=>f.big).max")-1056)<.1
    host=others[0]
    host.evaluate("nextScene(true);s.at=0;enter(0);workbench()")
    z.wait_for_function('menu?.shared')
    before=host.evaluate("s.work.a[0]")
    z.keyboard.press('Enter')
    host.wait_for_function('before=>s.work.a[0]!==before',arg=before)
    print('12 skills • four players • scene sync • leader handoff • shared mechanism')
    for z in others:z.close()
    a=page(True)
    a.touchscreen.tap(480,491)
    a.wait_for_function("menu?.title==='Choose a class'")
    a.keyboard.press('Enter')
    a.keyboard.press('Enter')
    a.keyboard.press('Escape')
    a.wait_for_function('cut<0 &&!menu&&opt.touch')
    cdp=a.context.new_cdp_session(a)
    def touch(kind,x=0,y=0):
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y}] if kind!='touchEnd' else []})
    touch('touchStart',112,419)
    touch('touchMove',159,419)
    a.wait_for_timeout(550)
    touch('touchEnd')
    assert a.evaluate('self().x>234')
    a.touchscreen.tap(881,321)
    a.wait_for_function('self().haste>t')
    print('Touch joystick and skill')
    assert not errors,errors
    browser.close()
