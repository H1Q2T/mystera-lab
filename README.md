# Mystera Lab

A local simulator for testing movement, combat and map layouts using supplied client material. The page has no game server connection. Captures are labeled simulations. Keep this project private unless you have permission to redistribute the source and artwork.

## Build and test

Use Node.js 22 from the project directory.

    npm run build

Open dist/Mystera-Client-Lab.html directly in a browser. Building requires only Node. For the test suite, install the canvas dependency.

    npm install --ignore-scripts
    npm test

The tests use a mock DOM and native canvas. They exercise game logic and rendering. Check native dialogs, pointer events and video recording separately in a browser. Generated PNGs are in test-output. The GitHub Actions workflow runs the same suite.

## Using the lab

- V switches between Lab and Game. F2 or Menu opens Game controls. K toggles recording in Game.
- Character opens player settings. The hammer opens recipes with existing lab item and placement actions. Click the chat icon or press C to cycle channels. Enter opens local chat. Channels are visual and do not send messages.
- Use Edit map to place a door, gate, bed, training dummy, bloomery or bellows. Leave editing before testing Action. Hold the D-pad to move during play. When paused, tap for one movement request.
- Face a gate and press Space or tap Action. Use it again to close. The team at placement represents the tribe. On maps without ownership records, the first player owns the gates. Press Save start to preserve a setup for replay, or export the map JSON to transfer it.
- Bellows check for an adjacent bloomery to the north, east, south and west in that order. Action logs the linked bloomery and displays heat feedback. No smelting rates are assumed.

## Implementation notes

The builder joins the files listed in src/order.json in order, preserving shared scope and the client closure. Edit the sources, then rebuild. Avoid editing generated HTML. The manifest lists the 237 supplied PNG files. The two WebP assets are embedded separately.

- src/hud.js, src/input.js and src/capture.js handle controls and presentation.
- src/structures.js defines models, ownership, interactions and draw layers. Positions outside the map use terrain 16. Unobserved cells within partial maps retain their own shading.
- src/map-editor.js, src/profiles.js and src/worlds.js handle maps and persistence.
- src/combat.js and src/effects.js handle the combat model and particle effects.

The bed uses items 958, 974 and 990. The dummy uses terrain 258 and 274. Only the anchor tile blocks movement. Sprite stacking, gate frames, opening axis, manual closing and furnace linkage are inferred and need comparison with in-game captures. Exact screenshot parity has not been established.

## Version control

The archive includes a working Git repository on main. If an extractor hides its .git directory, the included Git bundle also contains the commit history. To recover it from the extracted archive root, run

    git clone Mystera-Lab.bundle restored-lab

No upstream remote is configured.
