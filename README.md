# Mystera Lab

A local simulator for testing movement, combat and map layouts using supplied client material. The page has no game server connection. Captures are labeled simulations. Keep this project private unless you have permission to redistribute the source and artwork.

## Windows quick start

Install Node.js 22 or later once. Open your local checkout of the private repository. Double-click **Start Lab.cmd**. It builds the standalone page, starts a local project session and opens your browser. Keep its window open while working. To produce just the standalone HTML, double-click **Build Lab.cmd**. It opens the dist folder when finished.

**World maps → Save to project** writes the current layout to maps/. **Set startup** makes a selected snapshot open by default. In GitHub Desktop, commit the map files and maps/STARTUP, then push. If you're working from the source ZIP, extract it first. To push to the private repo, use a checkout with the private remote configured.

## Build and test

On other platforms run the following from the repository root and open the local address it prints.

    npm start

For a standalone build, use npm run build or ./build.sh. Open dist/Mystera-Client-Lab.html directly in a browser. Building and serving require only Node. The standalone file embeds the maps as they were at build time. For tests, install the canvas dependency.

    npm install --ignore-scripts
    npm test

The tests use a mock DOM and native canvas. They exercise game logic and rendering. Check native dialogs, pointer events and video recording separately in a browser. Generated PNGs are in test-output. The GitHub Actions workflow runs the same suite.

## Using the lab

- V switches between Lab and Game. F2 or Menu opens Game controls. K toggles recording in Game.
- Character opens player settings. The hammer opens recipes with existing lab item and placement actions. Click the chat icon or press C to cycle channels. Enter opens local chat. Channels are visual and do not send messages.
- Use Edit map to place a door, gate, bed, training dummy, bloomery or bellows. Leave editing before testing Action. Hold the D-pad to move during play. When paused, tap for one movement request.
- Face a gate and press Space or tap Action. The player immediately occupies the doorway. The door returns when the tile is vacated. The team at placement represents the tribe. On maps without ownership records, the first player owns the gates. Press Save start to preserve a setup for replay, or export the map JSON to transfer it.
- Bellows check for an adjacent bloomery to the north, east, south and west in that order. Action logs the linked bloomery and displays heat feedback. No smelting rates are assumed.

## Spell sprites

In **Start Lab.cmd** project mode, open **Calibrate**, select a spell and level, then choose its icon and effect. Click **Apply** and wait for the save confirmation. Commit and push `config/sprites.json`. Every subsequent build reads this file before creating the first hotbar. No map changes are required.

**Default** clears only the selected spell level's override. The file records only IDs that differ from the built-in sprites. Item icons use IDs 0–1023. Effect IDs use positive values for items, negative values for terrain and zero for no effect. Sprite IDs apply to every player with that spell level. Weapon attack animations still follow the equipped weapon.

Cooldown, damage, duration, frame count and other gameplay settings stay in the current session. Export rules to keep an entire experimental profile. Loading rules or arming a timeline alone does not write to the project. Apply each level you want to keep. In the standalone HTML, edits are session-only. Use **Load rules** in project mode to bring over an exported profile.

## Map library

**World maps → In-game** includes the 32 supplied captures, Crossroads and two 500 × 500 terrain maps. Search by map name and select **Open in lab**. Percentages show the fraction of coordinates recorded. Unknown tiles stay blocked. **Excel maps → Galebrook · Base plan** still opens the original base with both entrances.

World maps filters In-game captures, Excel plans, and Other practice maps and animation examples. Opening an import or creating a grid saves a snapshot. Use Save copy to preserve later edits or reclassify older files. Browser copies use IndexedDB with localStorage fallback. Older local saves remain readable at their original browser location.

In the standalone HTML, **Link maps folder** lets you keep local JSON backups. **Back up browser maps** exports existing saves. Reconnect after a move or browser change. In project mode the local launcher writes directly to maps/. See [the map guide](maps/README.md) for migration, startup and Crossroads updates. Committing and pushing are separate Git actions.

Healing Rain and Intimidate work through walls. Frostbite ignores ordinary walls and stops across all three lanes before the first row containing active Firewall.

## Transferring a map

1. After entering a map in the supplied web client, open Chrome DevTools → Sources → Snippets. Create a snippet, paste the contents of tools/Mystera-Map-Capture.js and run it with Ctrl+Enter. Review the short script before running it.
2. Walk normally. The coverage panel counts unique cells in the loaded map window. Green marks walkable cells, ochre marks blocked cells, and dark areas are unknown. Revisited cells update in place. Save JSON before leaving or reloading. The collector pauses on a zone or depth change. Close and run it again to begin another zone.
3. In the lab open World maps → Map transfer. Select JSON files or paste a capture and click Read paste. Review the dimensions and coverage before choosing Open map. When combining captures use the same server, map and instance. Later files win on overlap. Server identity is not collected. Unknown cells remain blocked.
4. Save the result with Export lab JSON. This preserves floors, object artwork, collision, gate ownership, lab players and their loadouts. Export layered CSV writes spreadsheet-friendly coordinates, brush codes, floor sprite IDs and collision. It omits custom sprite stacks, player data and gate metadata.

The capture is local and passive. It reads the current client map window and never sends game commands. It records numeric floor and object artwork, offsets and blocking state. It does not collect accounts, chat, players or credentials. Capture depends on the map globals in the supplied client. Animated object layers are flattened, and tints, transparency and ownership are not recoverable from the numeric format. Test a small area first. Maps must be 17–500 columns and 9–500 rows.

## Planners

Select an unencrypted .xlsx workbook in Map transfer, then choose a worksheet. CSV, TSV and pasted tab-separated grids are also accepted. Include coordinate headers and the legend below the grid. A bare grid uses Gale codes. Blank cells default to grass. The Gale 500×500 layout starts at B2. Floor categories are read by label, including the values at AI507–AI509. The 100×100 UW legend is detected using L106 and L107. Unlabeled code 9 is a placeholder, and “hole” uses the stairs marker. Some icons are estimates, identified in the preview. The importer reads cached cell values and does not evaluate formulas or macros.

Paint floors and structures in either order. The first erase reveals the floor, the second clears it. Erase floor only keeps the structure. Stone uses terrain 1 and wood uses terrain 526. Vertical wall seams use provisional item sprites 931 and 916.

## Implementation notes

The builder joins the files listed in src/order.json in order, preserving shared scope and the client closure. Edit the sources, then rebuild. Avoid editing generated HTML. The manifest lists the 237 supplied PNG files. The two WebP assets are embedded separately.

- src/hud.js, src/input.js and src/capture.js handle controls and presentation.
- src/structures.js defines models, ownership, interactions and draw layers. Positions outside the map use terrain 16. Unobserved cells within partial maps retain their own shading.
- src/map-editor.js, src/profiles.js and src/worlds.js handle maps and persistence.
- src/combat.js and src/effects.js handle the combat model and particle effects.

The bed uses items 958, 974 and 990. The dummy uses terrain 258 and 274. Only the anchor tile blocks movement. Sprite stacking, gate frames, opening axis, closing timing and furnace linkage are inferred and need comparison with in-game captures. Exact screenshot parity has not been established.

## Version control

The archive includes a working Git repository on main. If an extractor hides its .git directory, the included Git bundle also contains the commit history. To recover it from the extracted archive root, run

    git clone Mystera-Lab.bundle restored-lab

No upstream remote is configured.
