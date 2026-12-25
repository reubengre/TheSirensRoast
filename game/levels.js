// Coordinates refer to the paintings. Walkable outlines follow each trail,
// including the narrow bridge decks. Houses and the arena use screen space.
const W=1672,H=941
const roads=[
 {name:'Briarwell Meadow',image:'meadow',start:[217,424],end:[1606,432],
  ground:[
   [30,436,134,384,307,392,323,324,367,324,391,348,481,353,578,259,727,272,838,226,865,298,798,362,872,425,1004,435,1081,411,1094,568,1110,595,1110,641,1083,675,951,676,913,755,685,720,571,633,420,614,338,475,196,456,34,502],
   [1083,595,1232,595,1232,626,1083,626],
   [1210,584,1283,520,1377,558,1450,516,1501,386,1640,395,1640,489,1534,518,1484,624,1417,676,1261,696,1210,643]],
  holes:[[631,485,56,29],[900,564,34,19],[530,456,30,14]],
  doors:[[342,346,5,'Picker’s cottage']],fruit:[[567,489],[924,605],[1346,609]],
  pack:[[8,574,555],[10,789,462],[9,967,632],[11,1355,595]]},
 {name:'Willow Mill',image:'mill',start:[101,654],end:[1530,319],
  ground:[
   [32,625,156,608,248,568,321,489,299,423,259,375,309,372,362,423,402,504,441,528,444,597,374,616,285,698,62,708],
   [410,532,710,532,710,573,410,573],
   [684,499,752,467,837,454,1172,449,1205,334,1354,327,1462,319,1491,296,1577,296,1549,404,1444,434,1364,473,1299,531,1200,606,1189,534,847,517,747,608,685,612]],
  doors:[[287,390,2,'Watermill']],fruit:[[369,489],[921,484],[1171,485]],
  pack:[[10,331,574],[8,749,546],[9,910,485],[11,1116,481],[11,1329,401]]},
 {name:'Ironward',image:'market',start:[101,490],end:[1600,491],
  ground:[
   [20,452,420,452,438,397,515,397,544,442,615,441,718,336,808,318,809,291,858,291,866,319,961,350,1061,445,1146,445,1161,392,1226,392,1240,449,1650,449,1650,534,1051,530,959,643,885,680,800,680,700,631,618,538,20,538],
   [435,504,326,575,242,689,236,779,389,869,558,868,735,814,802,654,704,585,661,629,669,777,552,808,471,803,325,759,310,714,367,635,533,517],
   [860,620,928,605,948,655,909,757,1098,808,1247,797,1341,746,1341,681,1244,555,1126,498,1301,505,1408,649,1420,777,1269,864,1083,855,859,798]],
  holes:[[834,499,117,73]],
  doors:[[479,413,1,'Supplies'],[833,315,3,'Ledger Hall'],[1196,415,2,'Roaster'],[508,816,0,'Bean Vault'],[1155,822,5,'Tavern']]},
 {name:'Ash-Pine Ridge',tile:0,start:[82,526],end:[1614,520],
  ground:[[25,491,325,494,444,428,511,420,600,458,851,404,1034,390,1200,364,1431,372,1646,392,1646,613,1306,597,1129,762,879,712,740,599,556,539,331,617,29,603]],
  doors:[[478,448,2,'Pump house']],fruit:[[606,499],[1051,631]],
  pack:[[9,341,548],[8,717,515],[15,981,556],[11,1146,529],[9,1393,463]]},
 {name:'Cold Brew Pass',tile:1,start:[92,515],end:[1462,482],
  ground:[[32,462,278,455,412,379,599,332,868,388,1060,439,1252,401,1432,433,1516,493,1386,593,1096,644,979,746,742,713,482,639,309,664,172,566,31,556]],
  fruit:[[577,410],[848,645]],pack:[[10,393,493],[15,571,473],[11,764,609],[9,956,509],[11,1192,510]]},
 {name:'High Court',tile:2,start:[835,860],end:[1400,494],
  ground:[[804,921,793,743,366,697,349,590,35,566,45,476,408,440,528,380,751,356,783,308,899,308,935,356,1114,361,1259,430,1600,481,1651,541,1303,605,1286,699,944,713,916,917]],
  holes:[[842,521,146,63]],doors:[[840,337,4,'Chapel'],[99,512,1,'Supplies'],[1538,532,2,'Roaster']]},
 {name:'Moonmilk Path',tile:3,start:[90,480],end:[1402,329],
  ground:[[44,412,189,406,407,319,611,292,772,343,998,372,1156,365,1376,281,1453,288,1538,414,1330,593,1154,630,947,585,668,475,541,513,336,608,93,541,34,509]],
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
  for(const p of road.ground){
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
 if(s.inside)return x<155||x>805||y<338||y>483
 if(dungeon())return x<107||x>853||y<231||y>460
 return !masks[s.zone][Math.round(y)*W+Math.round(x)]
}
function clearPath(a,b){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/5)
 for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false
 return true
}
function displace(a,dx,dy){
 const n=Math.ceil(Math.hypot(dx,dy)/4)
 for(let i=0;i<n;i++){
  if(!blocked(a.x+dx/n,a.y))a.x+=dx/n
  if(!blocked(a.x,a.y+dy/n))a.y+=dy/n
 }
}
function clickRoute(a,b){
 if(blocked(b.x,b.y))return null
 if(clearPath(a,b))return []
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
    while(k>j&&!clearPath(start,route[k]))k--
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
