// One continuous story. Each stop binds a physical interaction to its scene,
// machinery and permanent change. The two archive routes rejoin at the anvil.
const trail=[],areas=roads.map(r=>r.name).concat(['Grind Cellar','The Choir Walk','Signal Court','Lower Archive','Belfry Cistern','Roast Foundry','The Ledger Hall','Twin Drums','Grand Sanctum','Ice Sluice','Cathedral Vestibule','Cathedral of Steam'])
let act=0,zone=0
function stop(name,x,y,art,work='',scene='',prize=''){
 const entry={act,zone,name,x,y,art,work,scene,prize}
 trail.push(entry);return entry
}
function meet(who,x,y,scene,work='',prize=''){return stop(castNames[who],x,y,portraits[who],work,scene,prize)}
function shopTask(door,who,scene,work='',prize=''){
 const task=meet(who,480,349,scene,work,prize)
 task.door=door
 return task
}
function road(to){
 const [x,y]=zone<7?roads[zone].end:[480,243]
 const gate=stop('To '+areas[to],x,y,0)
 gate.to=to;zone=to
}
function machinery(name,x,y,code,scene='',prize=''){return stop(name,x,y,29,code,scene,prize)}
function record(name,x,y,code,scene='',prize=''){return stop(name,x,y,30,code,scene,prize)}
function duel(i,intro,scene,prize){
 const n=stop(castNames[8+i],480,287,portraits[i+8],'',scene,prize)
 n.boss=i;n.intro=intro
}
stop('Hearth lantern',402,414,28,'P3','Cracked copper','Copper filter')
record('Survey the fog',747,369,'N5')
machinery('Bridge sluice',1043,615,'D0')
road(1)
meet(0,187,645,'The empty mill')
machinery('Mill race',373,476,'P4')
record('Freight book',813,483,'C3','Missing freight')
machinery('Split the roast',1214,429,'D1')
road(3)
meet(0,295,530,'The boundary stone')
record('Ash-Pine Shrine',650,483,'N6')
machinery('Ridge heater',890,480,'L3')
meet(5,1254,493,'A good vintage','D2','Highland beans')
road(2)
meet(2,264,489,'A broken strainer')
shopTask(3,1,'The stubborn needle','P5')
shopTask(4,3,'Four bolts','C4','Vault pass')
act=1
shopTask(2,0,'The scout’s marks','N7')
meet(2,1397,498,'The east wall')
road(7)
machinery('Intake wheel',213,375,'P6')
record('First torn page',720,328,'N7','The first half','Torn page I')
machinery('Prime the cistern',270,274,'D3')
road(8)
record('Choir register',710,391,'C4')
machinery('Mute the choir',237,308,'L4')
record('Second torn page',694,269,'N8','The second half','Torn page II')
road(11)
machinery('Steam bypass',201,355,'P7')
machinery('Counterweight',750,389,'D4')
duel(0,'Vespers','Cold air','Copper-Flange Core')
road(2)
shopTask(4,3,'Sootplate','L4','Sootplate')
shopTask(2,7,'Official business','N8','Archive stamp')
shopTask(3,1,'Hotter than steam','D5')
shopTask(5,4,'The spare key','C4','Foundry key')
act=2
road(14)
machinery('Twin feed',709,315,'P7','Batch 409')
machinery('Drum A',201,385,'D6')
machinery('Drum B',732,409,'L5')
record('Valve date',290,285,'N8','Valve date','Pipe chart')
road(12)
machinery('Hearth vents',746,300,'P8')
record('Evacuation order',205,394,'C5')
duel(1,'Night shift','Shift change','Twin-Drum Coil')
road(2)
shopTask(4,3,'Hearthguard','D7','Hearthguard')
shopTask(2,7,'Two records')
const fork=stop('Archive stamp',835,622,30)
fork.choice=true
const wet=trail.length
road(16)
machinery('Thaw the stair',244,295,'L5')
machinery('Drain the stacks',717,364,'D8')
road(10)
record('Mirror shelf',192,354,'N9')
duel(2,'The cold press','Cold wax','Pressurized Silk Seal')
road(2)
shopTask(4,3,'Sirenmail','P7','Sirenmail').join=true
const dry=trail.length
shopTask(2,7,'','C5')
shopTask(2,7,'The duplicate','N9','Seal ledger')
const join=trail.length
act=3
shopTask(3,1,'','P8')
record('Heat trace',657,569,'D9')
shopTask(4,1,'A pulse','N10')
shopTask(4,4,'The iron debt','C5','Council keys')
meet(0,1202,482,'A clear road')
road(4)
record('Safe crossings',387,531,'N9')
machinery('Snowmelt pipe',884,484,'P8')
machinery('Ridge beacon',1240,526,'L5')
road(5)
meet(2,840,676,'The last patrol')
machinery('Open the postern',1007,436,'C5')
road(6)
machinery('Clear the fog',506,450,'P9')
record('Watch log',906,520,'N10')
road(9)
machinery('Heat the steps',208,298,'D10')
machinery('Vesper gate',716,398,'L6')
road(17)
record('Broken brass cup',247,378,'C5','Cedar and ash')
act=4
meet(5,684,319,'The Apprentice Taster','','First Harvest')
machinery('Double valves',275,273,'P9')
road(18)
record('Relief rune',748,329,'N10')
machinery('Test the outlet',219,410,'D11')
machinery('Drain the flues',663,406,'L6')
machinery('Unlock the throne',269,315,'C5')
road(15)
duel(3,'Bitter Reign','The last whistle','Shattered housing')
machinery('Seat the filter',237,333,'P8')
stop('Second Pour',480,301,31,'D12','The Second Pour','Dawn')
const objective=()=>trail[s.at]
const bossNames=['The Clogged Kettle','Furnace Warden','The Velvet Siren','Abyssal Barista']
const relics=['Copper-Flange Core','Twin-Drum Coil','Pressurized Silk Seal']
const stagePacks={7:[8,9,8],8:[15,11],14:[11,9,11],16:[15,9],9:[10,11],18:[15,11,15]}
const bookSites=[[3,510,454],[11,163,265],[12,800,381],[10,745,272],[17,216,269]]
const synopsis=[
 'Carry the Elder’s cracked filter from Briarwell to Ironward. Shon knows the ash-pine road. Show Gwen the gate-mark.',
 'Find Shon’s two torn pages. Free the bell-tender and bring his core to Damien. Take the pages to the Archivist.',
 'Open the foundry with Kieran’s key. Learn why the smith sealed the lower drums. Return the coil to his forge.',
 'Compare the pipe chart with the Archive records. Face Kieran, then take the high road to the Cathedral.',
 'Find Joel at the double valves. Free the First Pour and give Caldora a second dawn.'
]
