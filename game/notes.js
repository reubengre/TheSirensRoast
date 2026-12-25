// Field notes are tied to the task rather than the building. No later act
// can spoil what a speaker still believes at an earlier stop.
const notes={
 'Hearth lantern':'Elder • Copper carries heat. Mend the wick before the last coal dies.',
 'Survey the fog':'Shon • Trace the soot. An unbroken line means a house is still warm.',
 'Mill race':'Shon • Divert the water through the wheel. There’s a book wedged in the blades.',
 'Freight book':'A tally carved into the millstone unlocks the dispatch drawer.',
 'Split the roast':'The miller saved a sample. Separate out the dregs and keep them for the scout.',
 'Ridge heater':'Shon • Bleed the old stove. The pines above us are dry as tinder.',
 'Joel':'Joel • Can you split a batch without spilling a drop? There’s a pouch in it for you.',
 'Intake wheel':'Gwen • Feed the dry risers first. We need the sump clear to get at the book.',
 'First torn page':'The first half is black with soot. Lift the letters a stroke at a time.',
 'Mute the choir':'Gwen • Close the reeds. I can hear a patrol whistle under all that racket.',
 'Second torn page':'Shon’s second mark. Restore the shift record from the stains.',
 'Steam bypass':'Gwen • The tower has no breath. Give the pressure somewhere to go.',
 'Twin feed':'Duy • These pipes carry the same batch through two furnaces. Link them.',
 'Drum A':'Damien • Separate the ashes. I’ll know my stamp if you can get the soot off.',
 'Valve date':'Duy • Rub charcoal into the grooves. I need to see the casting date.',
 'Hearth vents':'The foundry doors are red hot. Find a path for fresh air.',
 'Thaw the stair':'The Archivist’s stamp fits. Warm the brass to free the frozen bolt.',
 'Mirror shelf':'The pages are reflected in black water. Copy the marks before it ripples.',
 'Heat trace':'Duy • Mix the soot with cold brew. If it’s still warm, the fat will rise.',
 'Safe crossings':'Shon • Map the warm rocks under the snow. Walk where the fog can’t settle.',
 'Snowmelt pipe':'A blocked culvert feeds the ice beneath the bridge. Lead the thaw away.',
 'Open the postern':'The council keys are numbered. Only one sequence fits the locks.',
 'Clear the fog':'Gwen • Push fresh air through the undergrowth. We need to see the steps.',
 'Watch log':'The night guard counted every hiss. His last entry is a diagram of the gate.',
 'Heat the steps':'The gate is frozen shut. A measure of hot water will lift the latch.',
 'Broken brass cup':'Tiny numbers circle the rim. There’s a scrap of paper behind the false bottom.',
 'Double valves':'Joel • Join the two feeds. I’ll hold the vial until the pressure evens out.',
 'Relief rune':'Duy • Copy the relief mark. You’ll need to recognise it when the brass cracks.',
 'Test the outlet':'Joel • Count the drops. If the outlet backs up, we’ll have a second flood.',
 'Unlock the throne':'Each councillor held one number. Kieran left the order scrambled.',
 'Seat the filter':'Joel • Make a clean channel between the cracked copper and the waiting cup.',
 'Second Pour':'Joel • Draw slow. Never let the last drop boil dry.'
}
const workshopNotes={
 '1P':'Duy • Connect your filter to my gauges. I want to listen to the east pipes.',
 '1C':'Damien • Show me that gate-mark. Let’s see if the old tumblers still take it.',
 '2N':'Archivist • Recover the watermarks so I can match a page to its owner.',
 '2L':'Damien • Quench the flange evenly. The hot spots will buckle your plate.',
 '2D':'Duy • Wash the soot off the bell. Keep the first rinse for my gauge.',
 '2C':'Kieran • I’ll lend you the key if you can still open a steward’s lock.',
 '3D':'Damien • Temper the coil in stages. The steel will remember the heat.',
 '3P':'Damien • Thread the silk under each joint. Leave room for air.',
 '3C':'Archivist • The registrar used a different key for each missing name.',
 '3N':'Archivist • Recover the writing impressed on the empty page beneath.',
 '4P':'Duy • Reconnect the foundry chart. Don’t overlook the little branches.',
 '4N':'Duy • Align the samples with the time of death. Tell me what you see.',
 '4C':'Kieran • Undo the old council lock. I’ll tell you why we put it there.'
}
function paragraph(str,x,y,width,size,color){
 let row=''
 for(let word of str.split(' ')){
  if(row.length+word.length>width){label(row.trim(),x,y,size,color);row='';y+=size+5}
  row+=word+' '
 }
 label(row.trim(),x,y,size,color)
}
const villageLines=[
 ['I’m picking the last cherries before the frost. Coffee for the watch costs a little less if you pick it yourself.','Gwen wants cherries for the night watch. Cut a bean open and you can hear the choir through the shell.','My brother tended the old drums. Send up a little smoke if you see his name on the wall.','If the hearth goes out tonight, we’ll all sleep in the mill. The sacks stay warm for hours.','Smell that? Fresh cedar on the wind.'],
 ['I brewed the last of the winter stock. Have a cup at the fountain. We keep it hot for travellers.','The whistle that sent us to bed every night is down there somewhere. Please bring back its voice.','The Warden used to start his shift with a scalding cup. I still set it out.','We all signed the petition for more heat. I’d like to take my name off it.','I’ll lay out cups for the whole square.'],
 ['Your filter carries the old gate-mark. The Vault is down the south lane. Follow the copper roof.','The lower patrol carved their numbers under their shields so the smoke couldn’t take them.','The Steward ordered us to clear the foundry. Nobody ever called us back.','Take the pass in single file. When the ice whistles, roll.','I can see Briarwell from the ridge again.']
]
