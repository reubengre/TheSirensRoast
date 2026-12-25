const castNames=['Shon','Duy','Gwen','Damien','Kieran','Joel','Hamlet Elder','Guild Archivist','The Clogged Kettle','Furnace Warden','The Velvet Siren','Abyssal Barista','Caldora']
const titles=['Fog scout','Rune engineer','Hearth-Knight','Smith & Vault Warden','Former Steward','Highland merchant','Briarwell','Ironward','Bell-tender','Brass Two','Cold-Press Sentinel','The boiler throne','']
const portraits=[16,5,18,19,20,21,22,4,24,25,14,27,31]
const acts=['Cold Hearth','The Belfry Cistern','Twin Drums & Cold Archive','The Living Pour','Sanctum Overpressure']
const booksData=[
 ['Ledger of the Hearth-Bell','Ash-Pine Shrine','In the first winter of the Cathedral, no one spoke of a king. We spoke of the kettle. When the great bronze tap opened at vespers, the street stones turned warm enough for children to sleep without boots. The fog stopped at the boundary stones like a dog that knew its whip. The Arch-Taster wrote one rule above the valve. Draw slow. Never let the last drop boil dry.'],
 ['Bell-Tender’s Margin Notes','Behind the chime rope','The choir pipes stopped singing in D-minor on Tuesday. By Friday the brass had begun to sweat oil black as ink. I rang the service bell to warn the Steward, and the boiler answered before the echo died. It did not ring like metal. It sighed like a drowned man taking a breath of steam.'],
 ['Damien’s Unfiled Oath','The drum-grate','Steward Kieran signed the bulkhead order at midnight. Four bolts per hatch, cold lead over every seam. I asked what happens to the tenders still turning the lower drums. Kieran tapped the glass over the master gauge and said, “If the iron cools, thirty thousand freeze before Sunday. Hold the door, smith.” I turned the wrench until my knuckles bled.'],
 ['Cold-Press Autopsy','The flooded shelf','Master Roaster Tomas never drank from the Sanctum cup. His spectacles and scorched apron were recovered beside the outer shut-off lever, fingers curled inward as if he died pulling it shut. Whatever climbed out of the sump basin three minutes later left no footprints. Only boiled gold that cooled black within six heartbeats.'],
 ['Apprentice Taster’s Last Slip','A broken brass cup','The First Pour remembered every winter we begged it to burn brighter. When it finally woke inside the boiler frame, it had no mouth to scream except the pressure whistles. I stole one vial of raw, unburned beans and ran down the rain-steps. Forgive me. You cannot cool a roast that has been burning for three hundred years. You have to spill it on the stone and start again.']
]
const scenes={
 'The last warm stone':[[12,'For three hundred years the First Pour warmed every hearth in Caldora. Tonight the bells fell silent. Even the cobbles are cold.'],[6,'Listen to that kettle on the stove. Just dry coughing. The Grand Cathedral’s warmth has stopped reaching the valley.'],0,1,[6,'There’s a lantern by my door. Can you coax one last light out of it?']],
 'Cracked copper':[[6,'I was your height when I first heard the bells. I felt them in my toes. That little flame will have to do.'],[6,'Take my cracked copper filter to Ironward. Show Gwen the gate-mark and keep your hood up if the wind smells bitter.'],2],
 'The empty mill':[[0,'The stream still turns the wheel. Something’s drinking all the heat before it reaches the flour bins. Prime the mill and check the delivery book.']],
 'Missing freight':[[12,'Thirty sacks of green coffee left the ridge. Thirty sacks of ash arrived. A pencilled note says the Master Roaster has taken the boiler throne.'],3],
 'The boundary stone':[4,[0,'Folk call him the Abyssal Barista. The Steward says Tomas could never bear to lose a winter.']],
 'A good vintage':[500,501,[5,'Take a whiff. Clean cedar. A whole winter in one little sack. I’ll meet you inside the gate.']],
 'A broken strainer':[502,503,200,201,100,101,504,[5,'Bring me something louder than a chimney whistle from the Belfry. I might even let you peek inside my brass vial.']],
 'The stubborn needle':[102,103,[1,'Fit your filter to the gauge. If we can get a steady reading, Damien might let you below the wall.']],
 'Four bolts':[300,301,[3,'I locked the lower hatches on the council’s word. That was fifty years ago. I can still count the hammer blows.']],
 'The scout’s marks':[5,[7,'Two halves of a shift record. Bring both to this desk. I can give you an official stamp for the Lower Archive.']],
 'The east wall':[202,203,[2,'I scratched his name under my shield strap. If you see an old patrol lamp down there, bring it back into the light.']],
 'The first half':[[0,'This hand belongs to the bell-tender. He marked the pressure hourly until someone ordered him to stop.']],
 'The second half':[[0,'The ink runs all the way to the edge. “Tomas went down alone.” The rest is torn away.']],
 'Vespers':[[8,'Riiiing… hssshh… No more vespers. Valve stuck. Throat full of black grit. CLEAR IT OR BURN.'],204],
 'Cold air':[[8,'Ah… air. Cold bell. Thank you. Don’t wake what’s lower…'],[2,'That was my lieutenant’s whistle. He kept the choir shut to keep the grit out of our lungs.'],[12,'The last note shakes a Copper-Flange Core loose.']],
 'Sootplate':[302,[3,'He punched his patrol number into the rim. Leave that bit bare, will you?']],
 'Official business':[[7,'The torn margins fit. The council sealed the outer vaults before anyone reported a theft. I’ll stamp your filter. The Archive lock reads the impression.']],
 'Hotter than steam':[104,[5,'You found your bell. Here. One look.'],[12,'A brass vial swings on a string beneath Joel’s collar. The wax bears the Grand Cathedral’s mark.']],
 'The spare key':[400,401,402,403],
 'Batch 409':[[1,'The drums feed each other. Cool one alone and its twin takes all the heat. We’ll have to balance them.']],
 'Valve date':[105,[1,'Midnight on the last day of harvest. Joel, that’s the date on your vial.'],[12,'For once Joel has no answer. He presses a thumb over the wax.']],
 'Night shift':[[9,'Batch four hundred and nine. Three degrees over. Do not step away from the hearth.'],303,304],
 'Shift change':[[9,'Finished. Ring the shift bell…'],305,[12,'Damien takes the Twin-Drum Coil. A lead tag hangs from it. Four indentations, worn smooth by a thumb.']],
 'Hearthguard':[[3,'I’ll sew my oath-tag under the lining. The next time one of us holds a door, it’ll be to let somebody out.']],
 'Two records':[[7,'The original ledger lies under the flooded stacks. My seal will open the stair. You can risk the cold press, or stay here and reconstruct the missing lines from the duty rolls.']],
 'The cold press':[[10,'Sleep, tired hearth. Bitter water cools quietest in the dark. Why pull another drop when the glass is already cracked?'],6],
 'Cold wax':[[10,'If you insist on heat, carry the cold wax with you. Read what happened to Tomas before you judge the monster upstairs.'],[12,'The ledger floats free. A Pressurized Silk Seal holds it shut.']],
 'Sirenmail':[[3,'The silk holds an air pocket even under a ton of water. A smith could spend his life trying to make a seam like that.']],
 'The duplicate':[[7,'One trace in the duty roll. One in the mortuary register. Hold them to the lamp together and you can read the impression of the autopsy.']],
 'A pulse':[[1,'Lay the foundry chart over that record. Every pressure spike lands exactly one heartbeat after the last.'],106,107,205,108,109,110,306,7,8,206],
 'The iron debt':[404,405,307,406,407,408,207,[12,'Kieran turns his ring of keys once, then lays it on Damien’s anvil.']],
 'A clear road':[[0,'I’ve marked the warm stones. The pressure under the snow comes and goes like breath. Cross between breaths.']],
 'The last patrol':[[2,'I’ll take the shield. You take the filter. By dawn every street in Ironward will know whether we guessed right.']],
 'Cedar and ash':[[12,'There’s a scrap of paper tucked inside a broken cup. The hand matches the price tags on Joel’s cart.']],
 'The Apprentice Taster':[505,9,506,507,508,111,509,[12,'Joel breaks the wax. Cedar and hazelnut cut through the fog. The brass key-vial turns in the lock. Inside is a handful of unburned First Harvest beans.'],510],
 'Bitter Reign':[[11,'You smell of green husks and cold mercy. Do you know how long a fire must burn before gold turns to ash?'],[11,'I warmed your grandfathers’ hands. I stood between your walls and the dark. Still you cried, “More. Hotter. Never stop pouring.”']],
 'Overpressure':[[11,'OVERPRESSURE! The basin cracks! Taste the dregs you starved me for. Every sleepless winter, every scalded prayer. DRINK!'],208],
 'The last whistle':[[11,'Quiet… the grate is cool. No more whistles. Let it drain… clean… this time.'],[1,'There’s nothing left in the basin. Seat the copper filter, measure the water and let Joel pour.']],
 'The Second Pour':[[12,'A single golden drop falls through the crack in the Elder’s filter. A second follows. Clear steam curls over the Cathedral.'],10,209,308,409,511,[12,'At dawn in Briarwell, a child steps barefoot onto the street. The stone is warm.']]
}
let film=null,cut=-1,beatStart=0
// Dialogue tracks contain all of a character's cues in scene order.
const voiceCounts=castNames.map(()=>0)
const performances=Object.fromEntries(Object.entries(scenes).map(([name,lines])=>[
 name,lines.map(line=>{
  const [who,text]=typeof line==='number'
   ? [Math.floor(line/100),scriptLines[Math.floor(line/100)][line%100]]:line
  return {who,text,index:voiceCounts[who]++}
 })
]))
function cue(){return performances[film.name][film.at]}
function episode(name,replay=false){
 buttons=[];menu=null;goal=null;until=0
 film={name,at:0,replay};cut=Object.keys(scenes).indexOf(name)*100
 if(!replay)s.reading=film
 if(!s.seen.includes(name))s.seen.push(name)
 playVoice();save()
}
function nextScene(skip=false){
 if(!leader()||!film)return
 if(!skip&&++film.at<scenes[film.name].length){cut++;playVoice();save();return}
 const replay=film.replay
 if(!replay)s.reading=null
 buttons=[];film=null;cut=-1;stopSpeech();save()
 if(replay)chronicle()
 else if(s.at&&objective()&&trail[s.at-1].act!==objective().act)toast('Act '+(objective().act+1)+' • '+acts[objective().act])
 else if(s.at&&trail[s.at-1].scene&&s.items.includes(trail[s.at-1].prize))toast(trail[s.at-1].prize+' received')
}
function chronicle(page=0){
 const rows=s.seen.slice(page*6,page*6+6).map(i=>[i,()=>episode(i,true)])
 if(s.seen.length>6)rows.push(['More memories',()=>chronicle((page+1)%Math.ceil(s.seen.length/6))])
 panel('Memories','Scenes from Caldora',rows,journal)
}
