"""Regression tests for native backgrounds, off-road routes and self-paced dialogue."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 960, 'height': 540})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:3000")
    page.wait_for_function("ready")
    for _ in range(3):
        page.keyboard.press("Enter")
    page.wait_for_function("mixer.speech")
    page.keyboard.press("Enter")
    page.wait_for_function("mixer.speech")
    page.wait_for_function("!mixer.speech", timeout=15000)
    page.wait_for_timeout(1300)
    assert page.evaluate("film.at === 1")
    page.keyboard.press("r")
    page.wait_for_function("mixer.speech")
    page.reload()
    page.wait_for_function("ready")
    page.keyboard.press("Escape")  # Visiting settings should preserve the current line.
    page.keyboard.press("Escape")
    page.keyboard.press("Enter")
    assert page.evaluate("film.at === 1 && cue().who === 6 && JSON.parse(localStorage.caldora5).reading.at === 1")
    page.keyboard.press("Escape")
    assert page.evaluate("!JSON.parse(localStorage.caldora5).reading")
    assert page.evaluate("""()=>{
      if(canvas.width!==1920||canvas.height!==1080)return false
      return [...maps,...houses].every(img=>img.width>=1600&&img.height>=900)
        && halls.every(img=>img.width>=820&&img.height>=460)
        && voiceCounts.every((n,i)=>n===clips['lead'+i].length)
    }""")
    assert page.evaluate("""async()=>{
      for(const [track,segments] of Object.entries(clips)){
        const audio=await decodeTrack(track)
        if(!audio || segments.some(([start,len])=>start<0 || len<=0 || start+len>audio.duration+.02))return false
      }
      return mixer.music.length===3 && ['0','1','2'].every(key=>mixer.buffers[key]?.duration>0)
    }""")
    print("Held dialogue, replay, reload, audio cue bounds and art resolution verified.")
    fail=page.evaluate("""()=>{
      const fail=[]
      function check(z,x,y,free){
       if(!free?!blocked(x,y):blocked(x,y)||!clickRoute(self(),{x,y}))fail.push({z,x,y,free})
      }
      const grass=[[382,725],[1240,772],[845,752],[741,660],[797,667],[1136,571],[761,607]]
      for(let z=0;z<7;z++){
       enter(z)
       check(z,...grass[z],true)
       for(const [i,[x,y]] of (roads[z].doors??[]).entries()){
        enter(z,null,i+1)
        check(z,70,500,true)
        check(z,887,502,true)
        check(z,480,142,false)
        enter(z)
        check(z,x,y,true)
       }
       for(const step of trail.filter(n=>n.zone===z&&crossings[n.name])){
        for(const [,x,y] of crossings[step.name].points)check(z,x,y,true)
       }
      }
      enter(0);check(0,1156,610,true);check(0,1156,454,false)
      enter(1);check(1,545,550,true);check(1,545,628,false)
      enter(3);check(3,536,330,false);check(3,352,421,false)
      for(let z=7;z<19;z++){
       enter(z)
       check(z,480,490,true)
       check(z,480,91,false)
      }
      return fail
    }""")
    assert not fail,fail
    print('Open ground, interior margins, crossings, dungeon floors and solid obstacles verified.')
    page.evaluate("opt.touch=true; episode('The last warm stone',true)")
    page.wait_for_function("buttons.length>=2")
    page.mouse.click(460,205)
    assert page.evaluate("film.at===0")
    page.mouse.click(463,420)
    assert page.evaluate("film.at===1 && !JSON.parse(localStorage.caldora5).reading")
    assert not errors,errors
    browser.close()
