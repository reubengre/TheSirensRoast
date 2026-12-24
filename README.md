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
| Skills | 1–4 or skill bar | A, LB, RB, RT | Four numbered buttons |
| Hold attack | Space or mouse on foe | Hold A | Hold 1 |
| Roll | Shift | B | Roll |
| Interact | E or click | X | Use |
| Consumable | Q | Y | Tap active cup |
| Pack | Esc or I | Start | Top right menu |
| Wilderness map | M | Select | Map |
| Fullscreen | F or Settings | Settings | Title screen or Settings |

Use the left stick and A to select menu entries. Press B to go back. During scenes press Enter, Space or A to advance. Esc, B or Skip ends the current scene. Touch controls and their transparency are adjustable in Settings. Fullscreen availability depends on the browser.

## The coffee roads

From Pike End, head to Starfall and visit the Guild for the main campaign. Each of twelve roasteries has 180 procedural chambers. A three-phase warden guards every fifteenth gate. In some rooms you must also shut the steam valves. The northern gate appears when the room is clear. The last seal brings you to Mara.

Choose Wilds in either town to enter a single continuous landscape. Paths link 64 crossroads across the Arabica Wilds, Cold Brew Glacier, Dark Roast Caldera and Moonmilk Marsh. Travel between inns by map or walk across the borders. Watch for amber journal markers and for strangers calling from the road. You can pass them by and find them again in Stories & journals → Strangers. Follow four apron stars to Joel’s shrine. His blessing can bring a fallen party back once per expedition.

The five named encounters have their own scenes and objectives. Other roads have runaway carts and sealed boilers. These optional events offer different choices and rewards. You can replay discovered scenes from the pack. The Salt Ledger holds twelve dungeon books, and sixteen loose journal pages tell stories from the wilderness.

Harvest coffee cherries, craft at a roaster and use the vault to protect gold from the 10% rescue fee. Equipment upgrades apply automatically. Three pieces of matching tier grant extra health. Equip one consumable at a time.

## Drop-in online play

Choose Pack → Online party → Host online and copy the invite link. Friends open it, press Start and pick their classes. They can also join by code from the same server. Each player controls their own hero. The party shares supplies, gear, level and story progress. The leader controls travel and dialogue. Stand beside a fallen ally to revive them. The world continues during online menus. Keep the leader’s tab active.

The original leader saves progress to that browser’s local storage. On departure the next connected player takes over the live session. Visiting players keep their own solo saves separate. After leadership changes, the party’s further progress stays in memory. Empty rooms expire. The relay is for trusted friends and has no accounts or public matchmaking.

## Saves and scope

New sessions resume at the beginning of the current chamber. Saves from the smaller world retain inventory and campaign progress. The new world places returning travelers near the first inn because its map coordinates changed.

The 20-hour target is unverified. Rooms and encounters reuse layouts, enemies and boss families. The named characters and Mara have recorded dialogue. Ambient calls, books, merchant menus and incidental roadside choices use text. The soundtrack crossfades between three movements.

## Browser checks

With the game server running, Python Playwright installed and Chromium available at /usr/bin/chromium, run the following from the repository root.

    python tests/fullscreen.py
    python tests/playthrough.py

The fullscreen checks cover mouse, touch and keyboard input. The playthrough test uses temporary browser profiles and writes sample screenshots. It uses accelerated fixtures for combat, quest and ending checks.
