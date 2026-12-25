// Mechanisms are seeded by stop. Backing out, reloading and returning to
// the shrine preserve the exact board. Alternative valid solutions count.
const instructions={
 P:'Turn each fitting until every pipe glows. Feed the whole grid from the upper left with no loose ends.',
 N:'Recover the ink. Numbers give the lengths of solid runs in order, separated by gaps. Tap to ink, cross out or clear.',
 D:'Select a vessel, then a destination. Pour until the source empties or the other fills. Split the batch as shown.',
 L:'Quench all the red valves. Turning one reverses it and its four immediate neighbours.',
 C:'Find the seal. Use distinct digits. Gold counts exact places. Blue counts correct digits in the wrong place.'
}
const mechanisms={P:'Steam pipes',N:'Soot print',D:'Measure',L:'Pressure grid',C:'Council cipher'}
const offsets=[[0,-1],[1,0],[0,1],[-1,0]]
const turn=v=>(v<<1&15)|(v>>3)
function adjacent(i,n){
 const row=Math.floor(i/n),col=i%n
 return offsets.map(([x,y])=>col+x<0||col+x>=n||row+y<0||row+y>=n?-1:i+x+y*n)
}
function flipGrid(board,i,n){
 for(let k of [i,...adjacent(i,n)])if(k>=0)board[k]^=1
}
function flow(board,n){
 const on=new Set([0])
 for(let i of on)adjacent(i,n).forEach((j,k)=>{
  if(j>=0&&(board[i]&(1<<k))&&(board[j]&(1<<((k+2)%4))))on.add(j)
 })
 return on
}
function runs(row){return row.map(v=>v===1?1:0).join('').split(/0+/).filter(Boolean).map(a=>a.length).join(' ')||'0'}
function clues(board,n){
 return Array.from({length:2*n},(_,i)=>runs(Array.from({length:n},(_,j)=>board[i<n?i*n+j:j*n+i-n])))
}
function transfer(a,cap,i,j){
 const out=a.slice(),amt=Math.min(out[i],cap[j]-out[j])
 out[i]-=amt;out[j]+=amt
 return out
}
function pours(start,cap,target){
 const q=[{a:start,steps:[]}],seen=new Set([start.join()])
 for(const {a,steps} of q){
  if(target&&a.join()===target.join())return steps
  for(let i=0;i<a.length;i++)for(let j=0;j<a.length;j++){
   let b=transfer(a,cap,i,j),key=b.join()
   if(!seen.has(key)){q.push({a:b,steps:steps.concat([[i,j]])});seen.add(key)}
  }
 }
 return q.at(-1)
}
function mechanism(code,index){
 let seed=4211+index*75293
 function rand(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*m)}
 const type=code[0],n=Number(code.slice(1)),w={type,n,moves:0,selected:-1,history:[],at:0}
 const tiles=()=>Array(n*n).fill(0)
 if(type==='P'){
  const a=w.answer=tiles(),seen=new Set([0]),stack=[0]
  while(stack.length){
   const i=stack.at(-1),edges=adjacent(i,n),choices=edges.filter(j=>j>=0&&!seen.has(j))
   if(!choices.length){stack.pop();continue}
   const j=choices[rand(choices.length)],k=edges.indexOf(j)
   a[i]|=1<<k;a[j]|=1<<((k+2)%4);seen.add(j);stack.push(j)
  }
  w.a=a.map(x=>{for(let j=rand(4);j>0;j--)x=turn(x);return x})
 }else if(type==='N'){
  w.a=tiles()
  w.answer=tiles().map(()=>+(rand(100)<61))
  // Give the sheet a few anchored ink runs that can be solved first.
  for(let i=0;i<n;i++){w.answer[i*n+Math.floor(n/2)]=1;if(i>0)w.answer[n+i]=1}
  w.clues=clues(w.answer,n)
 }else if(type==='L'){
  w.a=tiles();w.answer=tiles().map(()=>rand(2))
  w.answer[0]=1
  w.answer.forEach((on,i)=>{if(on)flipGrid(w.a,i,n)})
 }else if(type==='D'){
  w.cap=[[5,3,2],[8,5,3],[10,7,3],[12,7,5],[14,9,5],[16,9,7],[18,11,7],[17,12,5],[19,13,6],[20,13,7],[22,15,7],[24,17,7],[26,17,9]][n]
  w.a=[w.cap[0],0,0]
  const path=pours(w.a,w.cap)
  w.answer=path.steps.slice(0,Math.min(path.steps.length,4+n)).reduce((a,[i,j])=>transfer(a,w.cap,i,j),w.a)
 }else{
  w.a=[];w.answer=[]
  const digits=Array.from({length:n+2},(_,i)=>i+1)
  while(w.answer.length<n)w.answer.push(digits.splice(rand(digits.length),1)[0])
 }
 return w
}
function solved(w){
 const {type,a,n,answer}=w
 if(type==='P')return flow(a,n).size===a.length
 if(type==='L')return a.every(x=>!x)
 if(type==='N')return clues(a,n).join('/')===w.clues.join('/')
 return a.join()===answer.join()
}
function workbench(){
 const obj=objective()
 s.work??=mechanism(obj.work,s.at)
 panel(obj.name,'',[])
 menu.work=true
}
function checkWork(){
 const w=s.work
 if(solved(w))return progress()
 if(w.type==='C'&&w.a.length===w.n){
  const exact=w.a.filter((d,i)=>d===w.answer[i]).length
  w.history.push([w.a.join(' '),exact,w.a.filter(d=>w.answer.includes(d)).length-exact])
  w.a=[]
 }
 soundAt(5,self(),.23)
}
function operate(i){
 if(!leader()){
  menu.cursor=i
  if(socket?.readyState===1)socket.send(JSON.stringify({board:{tile:i,stop:s.at}}))
  return
 }
 const w=s.work,{type,n,a}=w
 w.at=i
 if(type==='D'){
  if(w.selected<0){w.selected=i;return}
  const b=transfer(a,w.cap,w.selected,i)
  w.selected=-1
  if(b.join()===a.join())return
  w.history.push(a);w.a=b
 }else if(type==='C'){
  const at=a.indexOf(i+1)
  if(at!==-1)a.splice(at,1)
  else a.push(i+1)
 }else{
  w.history.push(i)
  if(type==='N')a[i]=(a[i]+1)%3
  if(type==='P')a[i]=turn(a[i])
  if(type==='L'){flipGrid(a,i,n);w.answer[i]^=1}
 }
 w.moves++;checkWork()
}
function undoWork(){
 const w=s.work
 if(w.type==='C'){w.a.pop();return}
 w.selected=-1
 if(!w.history.length)return
 const i=w.history.pop()
 if(w.type==='D')w.a=i
 if(w.type==='N')w.a[i]=(w.a[i]+2)%3
 if(w.type==='P')w.a[i]=turn(turn(turn(w.a[i])))
 if(w.type==='L'){flipGrid(w.a,i,w.n);w.answer[i]^=1}
}
function hintWork(){
 const w=s.work,{answer,a,type,n}=w
 if(type==='D'){
  let next=pours(a,w.cap,answer)
  if(!Array.isArray(next)){s.work=mechanism(objective().work,s.at);return}
  const [i,j]=next[0]
  w.selected=i;w.at=j;return
 }
 if(type==='C'){
  const i=answer.findIndex((d,i)=>d!==a[i])
  w.a=answer.slice(0,i+1)
 }else{
  const i=type==='L'?answer.indexOf(1):answer.findIndex((d,i)=>d!==(type==='N'?+(a[i]===1):a[i]))
  if(i<0)return checkWork()
  w.at=i
  if(type==='L')return operate(i)
  a[i]=answer[i];w.history=[]
 }
 checkWork()
}
function workKey(k){
 const w=s.work,cols=w.type==='D'?3:w.type==='C'?w.n+2:w.n
 const len=['D','C'].includes(w.type)?cols:cols*cols
 if(menu.shared&&['escape','h','q','backspace','2','r','3'].includes(k))return toast('The party leader manages the board')
 if(k==='escape')return closeMenu()
 if(k==='h'||k==='q')return hintWork()
 if(k==='backspace'||k==='2')return undoWork()
 if(k==='r'||k==='3'){s.work=mechanism(objective().work,s.at);return}
 if(['e',' ','enter'].includes(k))return operate(w.at)
 const dir={a:-1,d:1,w:-cols,s:cols,arrowleft:-1,arrowright:1,arrowup:-cols,arrowdown:cols}
 if(dir[k])w.at=menu.cursor=(w.at+dir[k]+len)%len
}
function drawWork(){
 const w=s.work,{type,n,a}=w
 rect(0,0,960,540,'#090911df');box(30,20,900,498)
 label(menu.title,220,60,23,gold)
 label(mechanisms[type],220,99,17,mint)
 const nTask=objective(),note=nTask.door?workshopNotes[(nTask.act+1)+type]:notes[nTask.name]
 paragraph(note||'Study the brass marks on the plate.',220,143,36,15,'#e7bd87')
 paragraph(instructions[type],220,239,35,15,white)
 if(menu.shared){
  label('Shared board',220,380,18,gold)
  label('Choose tiles together',220,412,16)
 }else{
 button('Hint  H',148,369,132,42,hintWork)
 button('Undo',293,369,132,42,undoWork)
 button('Reset',148,425,132,42,()=>{s.work=mechanism(objective().work,s.at)})
 button('‹ Back',293,425,132,42,closeMenu)
 }
 if(type==='D'){
  label('Target pour',655,64,19,gold)
  a.forEach((v,i)=>{
   const x=500+i*154
   label(w.answer[i]+' oz',x,101,21,mint)
   button('',x,272,112,277,()=>operate(i),w.at===i)
   const h=227*v/w.cap[i]
   rect(x-46,399-h,92,h,w.selected===i?'#dc9235':'#93441d')
   for(let j=1;j<=w.cap[i];j++)rect(x-46,399-j*227/w.cap[i],14,2,gold)
   label(v+' / '+w.cap[i],x,281,19)
   label(w.selected===i?'Pour from':String.fromCharCode(65+i),x,449,16,w.selected===i?mint:white)
  })
  return
 }
 if(type==='C'){
  label('Seal               Gold   Blue',651,68,19,gold)
  w.history.slice(-9).forEach(([str,g,b],i)=>{
   label(str,540,101+i*27,19);label(String(g),753,101+i*27,19,gold);label(String(b),832,101+i*27,19,mint)
  })
  label(a.concat(Array(n-a.length).fill('_')).join('  '),653,380,25,gold)
  for(let i=0;i<n+2;i++)button(String(i+1),656+(i-(n+1)/2)*67,449,54,54,()=>operate(i),w.at===i||a.includes(i+1),21)
  return
 }
 const on=type==='P'?flow(a,n):null,sz=Math.floor((type==='N'?354:424)/n)
 const left=(type==='N'?699:657)-n*sz/2,top=(type==='N'?307:270)-n*sz/2
 if(type==='N'){
  const current=clues(a,n)
  w.clues.forEach((str,i)=>{
   const color=str===current[i]?mint:gold
   if(i<n)label(str,left-8,top+i*sz+sz/2,14,color,'right')
   else str.split(' ').reverse().forEach((d,j)=>label(d,left+(i-n+.5)*sz,top-12-15*j,14,color))
  })
 }
 a.forEach((v,i)=>{
  const x=left+(i%n+.5)*sz,y=top+(Math.floor(i/n)+.5)*sz
  const b={x:x-sz/2,y:y-sz/2,w:sz,h:sz,fn:()=>operate(i)}
  buttons.push(b)
  rect(b.x,b.y,sz-1,sz-1,w.at===i||inside(mouse,b)?white:'#55372a')
  rect(b.x+2,b.y+2,sz-5,sz-5,'#16202a')
  if(type==='P'){
   const color=on.has(i)?mint:'#b88451'
   offsets.forEach(([dx,dy],k)=>{
    if(v&(1<<k))rect(x+Math.min(0,dx*sz/2)-4,y+Math.min(0,dy*sz/2)-4,Math.abs(dx)*sz/2+8,Math.abs(dy)*sz/2+8,color)
   })
   circle(x,y,7,ink,color,3)
  }else if(type==='N'){
   if(v===1)rect(b.x+4,b.y+4,sz-9,sz-9,'#e5a653')
   if(v===2)label('×',x,y,18)
  }else{circle(x,y,sz*.31,v?'#af3032':'#163b38',v?'#ff9062':mint);label(v?'＋':'–',x,y,22)}
 })
}
