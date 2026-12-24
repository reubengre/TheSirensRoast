# The Siren’s Roast

A landscape dark-fantasy action RPG set along the coffee roads of Starfall. Every sixth name has vanished from the ledger, but Shon still pours six cups.

## Start a game

Use Python 3.10 or later in the directory containing server.py.

    python -m pip install -r requirements.txt
    python server.py

Open http://localhost:3000 in a recent browser. The server includes all art, music and speech and relays online parties over WebSockets. For friends outside your computer, host the server on a shared HTTPS address with WebSocket upgrades enabled for /party/. A private workspace preview is accessible only to its owner.

## Classes and controls

Select a class at the start. In either town, open the pack to change class. The first skill is your basic attack. The other three spend stamina, which refills over time. Roll, interact and the single active consumable slot are shared controls.

| Class | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Espresso Blade | Crema Cut | Ristretto | Double Shot | Red Eye |
| Iron Roaster | Tamp | Steam Vent | Brass Jacket | French Press |
| Cold Brew Mystic | Drip | Flash Chill | Sweet Cream | Nitro Bloom |

| Action | Desktop | Controller | Touch |
| --- | --- | --- | --- |
| Move | WASD, arrows or click ground | Left stick | Drag the lower left joystick |
| Skills | 1–4 or skill bar | A, LB, RB, RT | Four illustrated buttons |
| Hold attack | Space or mouse on foe | Hold A | Hold 1 |
| Roll | Shift | B | Roll |
| Interact | E or click | X | Use |
| Consumable | Q | Y | Tap active cup |
| Pack | Esc or I | Start | Top right menu |
| World map | M | Select | Tap Map or the minimap |
| Quest journal | J | Pack → Journal | Tap Journal or the objective |
| Fullscreen | F or Settings | Settings | Title screen or Settings |

Use the left stick and A to select menu entries. Press B to go back. During scenes press Enter, Space or A to advance. Esc, B or Skip ends the current scene. Touch controls and their transparency are adjustable in Settings. Fullscreen availability depends on the browser.

## The coffee roads

Begin on the delivery road west of Pike End. Talk to Gwen at the wrecked cart. Cross the timber bridge, fight the cherry hounds and recover Nell’s cup. Follow the path to the village and look for Shon behind the counter at Supplies, southwest of the coffee fountain. His clue will lead you east to Duy. Close the two red valves, listen at the speaking pipe and meet Damien on the western approach to Starfall. Kieran runs the Guild in the castle on the north side of the square.

Pike End and Starfall share the same overworld as the four biomes. Walk up to a door and use E, X or Use, or click the door marker. Talk to the person inside to buy supplies, bank your gold, craft at the roaster or visit the church. The fountain restores health and sets a rescue point. You can also rest at the inn in Starfall and read at its library. Choose Exit to return to the same street.

The 64 crossroads span the Arabica Wilds, Cold Brew Glacier, Dark Roast Caldera and Moonmilk Marsh. Seven rivers have 56 bridge crossings. The 17 enclosed sites have gates onto the roads. Look for cart yards, fenced crops, fortified pump stations, vaults and ruined shrines. Harvest beans and milk, upgrade equipment, and bank gold to protect it from the 10% rescue fee. Three matching armor pieces grant extra health. Equip one consumable at a time.

### Maps and quests

The corner map and the full parchment map show the main objective in gold and the optional pin in mint. Zoom from the regional map to street level to identify doors and yards. Tapping bare parchment zooms toward that point. Towns and four wayside inns unlock individually on arrival. Select an unlit waypoint to mark it for travel on foot. Only lit waypoints offer fast travel. Inn menus are also where you can mark a nearby guardian.

The main story stays on the HUD. In Journal → Side quests, choose an entry and select Pin to HUD. Changing the pin keeps the previous quest in the Journal. Select the pinned entry again to remove it. Completed tasks have a separate list. Five named strangers, Joel’s shrine, runaway carts and boiler rescues have entries. A stranger’s clues lead to landmarks along the coffee roads, and the objective updates as you find each piece. Earn four apron stars to seek Joel’s blessing.

Books & memories contains replayable conversations, the 12 dungeon ledger leaves and 16 wilderness journals. The Guild opens the campaign’s twelve roasteries in sequence. Each has 180 procedural chambers. Clear the waves, shut the valves where present and take the north gate. Every fifteenth gate has a three-phase warden. Each seal returns you to Kieran's castle, and the final seal brings you to Mara.

### Sound

Press Start, tap the canvas or press a key to enable browser audio. Settings → Music controls the soundtrack independently of Settings → All audio. A shared Web Audio mixer crossfades three recordings as you approach a boss and lowers the music during dialogue. The illustrated skills have individual attack or casting sounds. Creatures call, hit and fall with distance-sensitive effects. The game stores audio and control preferences in your browser.

## Drop-in online play

Choose Pack → Online party → Host online and copy the invite link. Friends open it, press Start and pick their classes. They can also join by code from the same server. Each player controls their own hero. The party shares supplies, gear, level and story progress. The leader controls travel and dialogue. Stand beside a fallen ally to revive them. The world continues during online menus. Keep the leader’s tab active.

The original leader saves progress to that browser’s local storage. On departure the next connected player takes over the live session. Visiting players keep their own solo saves separate. After leadership changes, the party’s further progress stays in memory. Empty rooms expire. The relay is for trusted friends and has no accounts or public matchmaking.

## Saves and scope

Saves resume in the world, the last interior or the current chamber. Existing inventory, side quests and campaign progress carry over. Saves without campaign progress start on the road. Established campaigns continue past the prologue. The active quest pin belongs to the player’s browser.

The 20-hour target is unverified. Rooms and encounters reuse layouts, enemies and boss families. The named characters and Mara have recorded dialogue. Ambient calls, books, merchant menus and incidental roadside choices use text.

## Browser checks

With the game server running, Python Playwright installed and Chromium available at /usr/bin/chromium, run the following from the repository root.

    node tests/routes.js
    python tests/fullscreen.py
    python tests/playthrough.py

The Node movement test walks through every gate, bridge and town entrance. The fullscreen checks cover mouse, touch and keyboard input. The playthrough test uses temporary browser profiles and writes sample screenshots. It uses accelerated fixtures for combat, quest and ending checks.
