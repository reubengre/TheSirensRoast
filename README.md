# The Siren’s Roast • The First Pour

The bells have stopped. Black fog is sliding down the ridge toward Briarwell. Coax a last flame from the Elder’s lantern, take a cracked coffee filter to Ironward, and follow the pipes to the Grand Cathedral.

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
| Chapter map | M | Select | Tap Map |
| Quest journal | J | Pack → Journal | Tap the objective |
| Fullscreen | F or Settings | Settings | Title screen or Settings |

Use the left stick and A to select menu entries. Press B to go back. Scenes wait on each line. Tap the text or press E, Enter, Space or controller A to advance. Replay the voice with R, controller Y or the replay button. Esc, B or Skip ends the current scene. Touch controls and their transparency are adjustable in Settings. Fullscreen availability depends on the browser.

## The five acts

The gold marker tracks the main story. Turquoise markers indicate open buildings. Follow the dirt trail, use bridges to cross the water, and walk to an unlocked exit or interact with it. The chapter map offers only reached places, with the current objective first. There are no side quests.

1. **Cold Hearth**. Repair the lantern beside the cottage. Follow Shon through Willow Mill and Ash-Pine Ridge to the Ironward market. Talk to Gwen at the gate. Duy works in the Roaster. Find Damien in the Bean Vault.
2. **The Belfry Cistern**. Bring both halves of the bell-tender’s record to the Ledger Hall above the square. Recover the Copper-Flange Core and forge Sootplate. Meet Kieran in the Tavern.
3. **Twin Drums & Cold Archive**. Take the foundry key to the Warden’s shift. At the fountain, choose between descending to the Velvet Siren for the original record and Sirenmail or reconstructing the evidence in the Ledger Hall. The choice persists. The fourth field book is exclusive to the descent.
4. **The Living Pour**. Match the pipe chart to the records in the Vault. Take Kieran’s keys across Cold Brew Pass and the High Court to the Cathedral Vestibule.
5. **Sanctum Overpressure**. Meet Joel at the double valves. Watch for the relief rune halfway through the last battle. Use it before attacking again.

Damien fits each recovered armor set during the story. The Vault also protects deposited gold. A rescue costs 10% of carried gold. Pick cherries along the road for supplies. Brew tonics and improve your weapon at the Roaster. The fountain restores your party’s health. The Memories section in the journal replays the scenes you have seen.

## Puzzles and fieldwork

The 90 stops across both paths include conversations, rooms, crossings, bosses and returns to town. There are 46 tabletop mechanisms and 11 field challenges across the two routes. Monsters belong to specific rooms and stay defeated. There are no timed waves or respawn quotas.

- For the pipes, rotate the pieces until the entire network lights up. For the red valves, an action affects the selected valve and its orthogonal neighbours.
- On soot prints, fill the runs of squares shown at the edges. Leave at least one gap between runs. Crosses help mark empty squares.
- For pouring, choose a source and then a destination. A hint selects the source and highlights the destination.
- For ciphers, enter distinct numbers. Gold counts exact matches and blue counts misplaced matches. Tap an entered digit again to remove it.
- Move the cursor with arrows or the left stick. E or A selects. H or Y gives a hint. Backspace or LB undoes a move. R or RB resets the mechanism. Use Esc or B to leave. You can also tap the controls.
- For live field challenges, use J or the top objective to reread a clue. Operate the bells, hatches and lamps directly. Carry sparks between lanterns before they expire. Steam grates change colour before a blast.

## Drop-in online play

Choose Pack → Online party → Host online and copy the invite link. Friends open it, press Start and pick their classes. They can also join by code from the same server. Each player controls their own hero. The party shares supplies, gear, level and story progress. The leader controls travel and dialogue. Stand beside a fallen ally to revive them. Players can work on the same mechanism together. The leader manages hints and closes the board. Online play continues during ordinary menus. Keep the leader’s tab active.

The original leader saves progress to that browser’s local storage. On departure the next connected player takes over the live session. Visiting players keep their own solo saves separate. After leadership changes, the party’s further progress stays in memory. Empty rooms expire. The relay is for trusted friends and has no accounts or public matchmaking.

## Saves, audio and timing

The game saves to this browser under caldora5. This campaign starts separately from the older open-world save. Inventory, completed story stops, defeated monsters, found books, puzzles, party equipment and position persist. In-progress combat resets on reload. Reloading during a story scene returns to the same line. Open Memories to replay a whole scene.

The renderer uses a 1920 × 1080 canvas. All seven outdoor maps and six building interiors use full 1672 × 941 backgrounds. Dungeon rooms use the original 830 × 462 crops from the three illustrated sheets. Free movement extends onto open grass and floors. Solid scenery, rivers and the edges of cliffs still restrict travel.

All 114 lines in the story scenes have recorded synthetic performances, including narration, town characters and bosses. Three fantasy tracks crossfade between exploration, dungeons and bosses, with quieter music during dialogue. All art, voices, effects and music ship with the game. Voice tracks are decoded as needed to conserve memory. The audio engine unlocks on your first interaction. Use Settings on the title screen to adjust it.

The design target is about five hours across five acts. A timed playtest is still needed to verify the length. Time varies with puzzle solving, hints, scene skipping and the Archive route. Journal → Time by act records foreground play including puzzles and story scenes, excluding ordinary menus and memory replays.

## Browser checks

With the game server running, Python Playwright installed and Chromium available at /usr/bin/chromium, run these from the repository root.

    python tests/presentation.py
    python tests/playthrough.py
    python tests/fullscreen.py

Presentation checks cover source sizes, walkable areas and obstacles, dialogue replay and save continuity. The integration suite walks to outdoor points, verifies board saves and runs both story routes using accelerated combat, direct interactions and hints. It also checks all twelve skills, online scaling, synchronized scenes, host handoff, guest puzzle input, touch movement and fullscreen controls.
