// Coordinates refer to the paintings. Walkable outlines follow each trail,
// including the narrow bridge decks. Houses and the arena use screen space.
const W=1672,H=941
const roads=[
 {name:'Briarwell Meadow',image:'meadow',start:[217,424],end:[1606,432],
  ground:[
   [5,207,78,194,74,152,113,146,124,170,163,163,213,161,275,108,313,114,341,102,366,104,371,41,441,31,474,54,487,68,544,84,547,149,552,167,554,237,546,260,550,320,546,363,510,392,442,390,392,404,300,421,192,413,123,369,54,333,10,291],
   [543,297,614,297,614,314,543,314],
   [608,284,608,192,626,172,628,119,661,72,739,67,799,110,816,152,830,159,830,263,779,291,725,355,681,371,646,396,604,377,610,318]],
  walls:[[76,153,146,154,147,191,77,183],[707,151,758,166,801,164,796,190,754,191,708,170]],
  holes:[[20,193,28,16],[115,282,20,12],[159,278,21,11],[237,354,17,12],[283,371,21,14],[303,109,15,10],[317,248,18,9],[373,98,74,8],[470,205,23,13],[542,130,15,9],[499,374,23,14],[663,246,16,11],[700,251,16,9],[765,178,18,10],[699,332,19,10],[779,334,18,16],[533,291,6,5],[626,291,7,5]],
  doors:[[342,346,5,'Picker’s cottage']],fruit:[[567,489],[924,605],[1346,609]],
  pack:[[8,574,555],[10,789,462],[9,967,632],[11,1355,595]]},
 {name:'Willow Mill',image:'mill',start:[101,654],end:[1530,319],
  ground:[
   [6,281,53,260,49,192,152,189,200,184,220,193,222,245,216,268,219,330,255,384,217,401,129,369,5,356],
   [208,266,348,266,348,286,208,286],
   [331,252,349,183,378,151,377,110,431,82,501,94,589,64,646,98,693,141,744,147,802,146,820,182,812,245,807,336,765,399,656,431,541,414,464,384,387,383,331,324]],
  walls:[[51,194,134,193,151,223,74,235],[213,259,231,258,231,265,213,265],[665,288,697,296,697,268,726,255,774,269,784,317,733,327,722,324,716,314,666,322],[555,360,585,324,613,305,673,321,684,355,640,379,637,372,610,372,610,387,555,387],[424,211,589,211,589,220,424,220],[425,346,561,346,561,355,425,355],[721,339,798,326,798,337,721,348]],
  holes:[[70,298,19,12],[25,242,19,18],[193,377,24,20],[363,207,14,12],[406,187,14,10],[402,340,16,10],[574,98,16,8],[615,160,17,10],[656,157,16,10],[670,277,18,12],[752,240,20,11],[202,265,7,5],[365,265,7,5]],
  doors:[[287,390,2,'Watermill']],fruit:[[369,489],[921,484],[1171,485]],
  pack:[[10,331,574],[8,749,546],[9,910,485],[11,1116,490],[11,1329,401]]},
 {name:'Ironward',image:'market',start:[101,490],end:[1600,491],
  ground:[
   [6,220,67,193,96,148,173,97,293,98,349,75,427,79,513,72,591,106,754,154,830,214,830,268,744,288,713,394,643,428,485,424,426,394,366,427,192,428,112,402,79,295,6,277]],
  walls:[[91,159,131,112,280,99,311,135,294,196,220,196,188,209,93,202],[357,60,482,60,466,139,432,143,391,143,355,131],[549,123,708,81,737,189,712,205,632,203,637,196,545,195],[151,341,179,310,187,292,258,264,328,313,358,321,362,389,329,408,194,405,152,379],[463,348,516,283,660,289,675,354,650,398,481,399]],
  holes:[[418,250,59,37],[152,245,6,7],[678,245,6,7],[348,299,7,5],[486,299,7,6],[320,175,12,10],[527,163,12,9],[744,158,14,9],[744,328,14,10]],
  doors:[[479,413,1,'Supplies'],[833,315,3,'Ledger Hall'],[1196,415,2,'Roaster'],[508,820,0,'Bean Vault'],[1155,822,5,'Tavern']]},
 {name:'Ash-Pine Ridge',image:'ridge',start:[82,526],end:[1614,520],
  ground:[[7,218,54,211,90,192,106,172,259,194,401,187,502,195,529,164,591,169,637,149,722,150,770,165,827,208,828,296,757,335,676,331,564,382,449,388,354,365,262,395,192,349,120,324,64,290,8,305]],
  walls:[[122,193,210,190,210,233,122,233],[430,183,488,184,480,199,438,200]],
  holes:[[45,219,14,10],[212,334,17,11],[453,350,16,10],[676,219,12,9],[662,325,18,11],[812,208,13,9]],
  doors:[[531,420,2,'Pump house']],fruit:[[606,499],[1051,631]],
  pack:[[9,341,548],[8,717,515],[15,981,556],[11,1146,529],[9,1393,463]]},
 {name:'Cold Brew Pass',image:'snow',start:[92,515],end:[1462,482],
  ground:[[6,223,146,211,169,171,360,159,370,183,506,175,529,158,610,185,687,211,824,265,773,316,658,328,626,377,461,387,391,412,303,380,278,346,149,333,72,313,10,271]],
  holes:[[489,204,18,9],[527,226,16,10],[714,315,19,10],[747,285,15,11],[251,329,17,9],[602,355,18,9]],
  fruit:[[577,410],[848,645]],pack:[[10,393,493],[15,571,473],[11,764,609],[9,956,509],[11,1192,510]]},
 {name:'High Court',image:'court',start:[835,860],end:[1400,509],
  ground:[[10,234,80,223,165,197,231,163,356,181,378,152,456,152,463,178,598,165,701,226,831,237,831,290,746,306,660,315,643,355,510,371,460,382,461,466,373,466,371,374,220,361,184,319,29,301,8,285]],
  holes:[[419,259,81,35],[257,193,6,7],[578,193,6,7],[267,339,11,7],[569,338,11,7]],
  doors:[[840,337,4,'Chapel'],[99,512,1,'Supplies'],[1538,532,2,'Roaster']]},
 {name:'Moonmilk Path',image:'moon',start:[90,480],end:[1402,329],
  ground:[[7,226,75,204,143,172,259,131,432,133,540,147,608,121,690,145,730,145,807,157,829,219,810,277,731,300,650,339,508,354,402,332,329,342,211,307,170,319,74,284,7,270]],
  holes:[[368,279,17,9],[566,296,16,13],[226,184,13,7],[500,213,14,7],[698,301,13,7]],
  fruit:[[447,405],[1081,503]],pack:[[15,300,489],[10,575,404],[11,693,386],[9,931,496],[15,1032,463],[9,1250,414]]}
]
const wild=()=>s.zone<7&&!s.inside,dungeon=()=>s.zone>=7
const inTown=()=>s.zone===2||s.zone===5||!!s.inside
const masks=[]
function buildPaths(){
 for(const road of roads){
  let map=document.createElement('canvas')
  map.width=W;map.height=H
  let g=map.getContext('2d')
  g.scale(2,2)
  for(const p of [...road.ground,...(road.walls||[])]){
   g.globalCompositeOperation=road.ground.includes(p)?'source-over':'destination-out'
   g.beginPath()
   for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.closePath();g.fill()
  }
  g.globalCompositeOperation='destination-out'
  for(const [x,y,w,h] of road.holes||[]){
   g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()
  }
  const pixels=g.getImageData(0,0,W,H).data,mask=new Uint8Array(W*H)
  for(let i=0;i<mask.length;i++)mask[i]=pixels[i*4+3]>127
  masks.push(mask)
 }
}
function blocked(x,y){
 if(s.inside){
  const type=entrance()[2]
  if(x<23||x>937||y>520)return true
  const dx=Math.abs(x-480)
  if(type===0)return y<(dx<189?319:dx>400?283:250)
  if(type===1)return y<(dx<184||dx>354?266:244)
  if(type===2)return y<(dx>267?310:287)
  if(type===3)return y<(dx>269?297:239)
  if(type===4)return y<(dx>240?304:263)||y<443&&dx>323
  return y<292
 }
 if(dungeon()){
  const margin=[67,57,52,72,51,96,59,58,62,59,81,61][s.zone-7]
  return x<margin||x>960-margin||y<196||y>508
 }
 if(x<0||x>=W||y<0||y>=H)return true
 return !masks[s.zone][Math.round(y)*W+Math.round(x)]
}
// Old saves can land inside newly drawn obstacles. Find the nearest valid footing.
function footing(x,y){
 if(!blocked(x,y))return [x,y]
 for(let r=2;r<420;r+=2)for(let i=0;i<40;i++){
  const nx=Math.round(x+r*Math.cos(i*Math.PI/20)),ny=Math.round(y+r*Math.sin(i*Math.PI/20))
  if(!blocked(nx,ny))return [nx,ny]
 }
 return s.inside||dungeon()?[480,411]:roads[s.zone].start
}
function clearPath(a,b){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/2)
 for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false
 return true
}
function displace(a,dx,dy){
 const n=Math.ceil(Math.hypot(dx,dy)/4)
 for(let i=0;i<n;i++){
  if(!blocked(a.x+dx/n,a.y+dy/n)){a.x+=dx/n;a.y+=dy/n;continue}
  if(!blocked(a.x+dx/n,a.y))a.x+=dx/n
  if(!blocked(a.x,a.y+dy/n))a.y+=dy/n
 }
}
// Leave a little clearance when straightening routes around corners.
function openLine(a,b){
 if(!clearPath(a,b))return false
 const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/3)
 for(let i=1;i<n;i++){
  const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n
  if(blocked(x-2,y)||blocked(x+2,y)||blocked(x,y+2)||blocked(x,y-2))return false
 }
 return true
}
function clickRoute(a,b){
 if(blocked(b.x,b.y))return null
 if(openLine(a,b))return []
 const queue=[{x:a.x,y:a.y}],seen=new Set()
 for(let i=0;i<queue.length;i++){
  const p=queue[i]
  if(Math.abs(p.x-b.x)<20&&Math.abs(p.y-b.y)<20&&clearPath(p,b)){
   const route=[]
   for(let q=p;q.prev;q=q.prev)route.push({x:q.x,y:q.y})
   route.reverse();route.push(b)
   const result=[]
   for(let start=a,j=0;j<route.length;){
    let k=route.length-1
    while(k>j&&!openLine(start,route[k]))k--
    if(k===route.length-1)break
    start=route[k];result.push(start);j=k+1
   }
   return result
  }
  for(let [dx,dy] of [[12,0],[-12,0],[0,12],[0,-12]]){
   const q={x:p.x+dx,y:p.y+dy,prev:p},id=Math.round(q.y)*W+Math.round(q.x)
   if(!seen.has(id)&&clearPath(p,q)){seen.add(id);queue.push(q)}
  }
 }
 return null
}
