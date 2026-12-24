# Mystera Lab

A local simulator for testing movement, combat and map layouts using supplied client material. The page has no game server connection. Keep this project private unless you have permission to redistribute the source and artwork.

## Windows quick start

Install Node.js 22 or later once. Open your local checkout. Double-click **Start Lab.cmd**. It builds the standalone page, starts a local project session and opens your browser. Keep its window open while working. To produce just the standalone HTML, double-click **Build Lab.cmd**. It opens the dist folder when finished.

**World maps → Save to project** writes the current layout to maps/. **Set startup** makes a selected snapshot open by default. In GitHub Desktop, commit the map files and maps/STARTUP, then push. If you're working from the source ZIP, extract it first. To push to the private repo, use a checkout with the private remote configured.

## Build and test

On other platforms run the following from the repository root and open the local address it prints.

    npm start

For a standalone build, use npm run build or ./build.sh. Open dist/Mystera-Client-Lab.html directly in a browser. Building and serving require only Node. The standalone file embeds the maps as they were at build time. For tests, install the canvas dependency.

    npm install --ignore-scripts
    npm test

The tests use a mock DOM and native canvas. They exercise game logic and rendering. Check native dialogs and pointer events separately in a browser. Generated PNGs are in test-output. The GitHub Actions workflow runs the same suite.

## Using the lab

- Press V to switch between Lab and Game. Both views share the same fight. Press P for playback. Use Menu → Fullscreen or the link below the game. The Lab toolbar stays in Lab. The recorder, frame exporter and clip review have been removed. Combat traces, map exports and the map capture tool still work.
- Press I for Character, M for Menu and B for the recipe catalog. Click the myst total for Upgrades. Character also opens Skills, Reincarnation, Commands, Quests and Appearance. Use the Creeper option in a target’s player settings to test Skilled Hunter.
- Press Enter to chat and C to cycle channels. Try /who, /commands, /pvp, /mystcost, /t Ember hello or /swap 1 7. Global chat follows the player name color, with purple as the default. Tribe chat uses the named tribe or team. Set the same Party in Player settings to share party chat. Players start solo. Whispers, ignores and friend lists are local to the fighters. Reports and purchases are disabled. The volume sliders store preferences only.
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

## Walking between maps

Start in **World maps → In-game**. Walk past an open boundary or step onto a linked tile. Hold a movement key or the D-pad while running. At the Crossroads east edge, walk east again at (49, 25) for Market Square. Step on (32, 18) for Snake Pit. Step off and back onto a two-way stair to return. Standing still after arrival never sends you back.

- **World maps → Map exits & links** shows the routes for the current map. To add a two-way link, stand on the source tile, select a destination, enter its X and Y and choose **Link current tile**. A custom endpoint overrides a built-in tile until removed. Use unique map names.
- Links save in this browser. Use **Export links** and **Import links** when moving between locations. Import adds nonconflicting links. Built-in routes live in src/travel.js.
- From an in-game map, type **/travel Catacombs** or **/travel South Sands Desert** in chat to jump to a map without a confirmed entrance. The command works in either view and stays local.
- The roster travels together. Arrival requires distinct connected walkable tiles. Health, inventory, cooldowns and elapsed time continue. Pending attacks, targets and temporary effects clear. Reset uses the arrival checkpoint. Terrain edits and dropped items survive the return trip in the same session. Opening a map manually starts a new trip. Save terrain edits explicitly to keep them across sessions.
- Destinations use [Crossroads](https://mysteralegacy.fandom.com/wiki/Crossroads) and [Snake Pit](https://mysteralegacy.fandom.com/wiki/Snake_Pit) as references. Exact edge alignment, the well landing and several outer connections are provisional. The southwestern stair is on the captured tile (6, 43). The map exports contain no server transition table.

## Transferring a map

1. After entering a map in the supplied web client, open Chrome DevTools → Sources → Snippets. Create a snippet, paste the contents of tools/Mystera-Map-Capture.js and run it with Ctrl+Enter. Review the short script before running it.
2. Walk normally. The coverage panel counts unique cells in the loaded map window. Green marks walkable cells, ochre marks blocked cells, and dark areas are unknown. Revisited cells update in place. Save JSON before leaving or reloading. The collector pauses on a zone or depth change. Close and run it again to begin another zone.
3. In the lab open World maps → Map transfer. Select JSON files or paste a capture and click Read paste. Review the dimensions and coverage before choosing Open map. When combining captures use the same server, map and instance. Later files win on overlap. Server identity is not collected. Unknown cells remain blocked.
4. Save the result with Export lab JSON. This preserves floors, object artwork, collision, gate ownership, lab players and their loadouts. Export layered CSV writes spreadsheet-friendly coordinates, brush codes, floor sprite IDs and collision. It omits custom sprite stacks, player data and gate metadata.

The capture is local and passive. It reads the current client map window and never sends game commands. It records numeric floor and object artwork, offsets and blocking state. It does not collect accounts, chat, players or credentials. Capture depends on the map globals in the supplied client. Animated object layers are flattened, and tints, transparency and ownership are not recoverable from the numeric format. Test a small area first. Maps must be 17–500 columns and 9–500 rows.

## Planners

Select an unencrypted .xlsx workbook in Map transfer, then choose a worksheet. CSV, TSV and pasted tab-separated grids are also accepted. Include coordinate headers and the legend below the grid. A bare grid uses Gale codes. Blank cells default to grass. The Gale 500×500 layout starts at B2. Floor categories are read by label, including the values at AI507–AI509. The 100×100 UW legend is detected using L106 and L107. Unlabeled code 9 is a placeholder, and “hole” uses the stairs marker. Some icons are estimates, identified in the preview. The importer reads cached cell values and does not evaluate formulas or macros.

Paint floors and structures in either order. The first erase reveals the floor, the second clears it. Erase floor only keeps the structure. Stone uses terrain 1 and wood uses terrain 526. Vertical wall seams use provisional item sprites 931 and 916.

## Player builds and combat

Fresh practice fighters start at level 200 with 50,000,000 myst, all 12 traits, 37 skills set to 100 and all eight spells at the highest supported tiers. The default weapon is a +3 Steel Sword, or a +3 Short Bow for the first Crossroads player. Two-handed weapons suppress the shield. The HUD shows up to six slots. Use /swap 1 7 or /swap 1 8 to put Frostbite or Firewall on Q. The Lab bar can also trigger all eight spells.

Use **Players → Edit → Equipment, upgrades & combat** to compare gear, ranks, skill levels, enchantments and individual rune stacks. **Max fighter** applies the new defaults to an old roster. **Bare fighter** sets a level 60 baseline. Click **Apply** to keep changes. Saved setups and the original packet examples retain their own values. Use **Save setup** to make an in-fight change such as an upgrade purchase part of the reset state.

Ten upgrades have documented caps. Three have no confirmed limit, so the editable starting ranks are Pack Rat 20, Vitality 30 and Ascension 28. Known prices take priority. For experimentation the lab extrapolates Pack Rat ×1.5, Vitality ×1.35 and Ascension with a 72,000 increase in successive price differences, stopping at the wallet limit. These are estimates. Equip-level requirements are advisory in the lab. Five items lack a confirmed sprite and still contribute stats. Inventory weight counts known items only.

The default fighter has 25 Glowing stacks. In this model that bypasses all armor. Reduce Glowing when testing armor and keep in mind that shield blocks are independent. Reset restarts the seeded damage rolls. Check the combat trace for misses, penetration, blocks and criticals. **Fight assumptions** affects the whole session. Damage order, hit bounds, timing, terrain modifiers and status behavior still need direct measurements. Tier 3 Dash and Whirlwind use the observed 2 and 5 second timers, overriding the 3 seconds listed for each in the reference.

A lethal attack or damaging spell triggers the supplied death and myst return effects once. The capture gives a final myst balance, so the model leaves reward amounts unset. Shield blocks log the shake and shield cues, health in thousandths, floating damage, blood and skill status as separate packets. The block motion is estimated. The sound names appear in traces only. The client images include the map font atlas but no descriptor, so the counter and map title use measured glyph bounds and approximate spacing.

The source tables, uncertainties and citations are in config/players.json and the editor's **Data JSON** download. They include reference data beyond the combat model. There is no live progression service, crafting economy or complete food simulation. The UI uses a local Canvas adapter and approximate glyph spacing for the myst counter.

### Armor and skills in 0.14

The supplied **Armor**, **Character** and **Skills** wiki snapshots provide the following values. Current player observations take precedence for starting attack (1), the display-only speed cap (1750), skill count (37 including Logic and Whip), dagger behavior, and shield delays (500 ms for regular shields, 400 ms for Wooden Buckler, zero for Steel Targe).

| Armor | Dodge modifier | Speed during combat | Mitigation per DEF at skill 100 | DEF cap at skill 100 |
| --- | ---: | ---: | ---: | ---: |
| Unarmored, including Feather Cape | +20 pp | 0 | 1.85% | 54 |
| Light | +10 pp | 0 | 1.85% | 54 |
| Medium | 0 | −50 | 2.25% | 44 |
| Heavy | −20 pp | −100 | 3% | 34 |

At skill 100, the stated defense thresholds take precedence over the rounded percentages. Intermediate skill scaling is still linear from 1.333% per DEF. Damage traces split normal and piercing damage before blocking. For example, 150 damage with 50% penetration against capped armor leaves 1 normal plus 75 piercing. A shield can reduce both components. The simulator then applies Shell and the PvP limit. Exact rounding and order still need measurements.

The Skills snapshot gives all weapon skills +0.5 percentage points of precision per level, including clubs and hammers. Shield blocks log 10 base XP. Armor records 3 base XP per damage for the first 30 qualifying mob hits per fighter per reset. Training estimates combine character and gear XP bonuses additively and apply Serenity afterwards. These trace entries leave skill levels fixed. Enable **Logic myst buff** in Level & upgrades to preview the maze reward for the first 24 simulated hours.

Stone Road and Gravel Road brushes and kits now paint a floor beneath structures. The model uses +150 for stone roads, +100 for gravel, +50 for floors and −200 for shallow water. Road terrain sprites 2 and 254 are inferred from the map captures and artwork. Movement traces include step time and food. The slow column measures speed points, while the other buff columns measure milliseconds.

A hit puts both actors in combat for an estimated three seconds and interrupts Aloe. **Fight assumptions** has optional rates for regeneration, food consumption and starvation on successful steps, attacks and casts. All three default to zero because the wiki only bounds regeneration at 1% per action and starvation at 25% of max HP. Idle time, turns, and rejected actions do not trigger these changes.

### Combat calibration in 0.13

The historical reference in config/players.json is overlaid by src/balance.js for gameplay and the Data JSON export. Base attack is 1, bare fighter myst is 25 and base critical chance is zero. Critical damage defaults to double. Per-hit PvP damage is capped at a quarter of target max HP, rounded down with a 1 HP minimum. NPC targets are exempt. Shield delays are additive before Quick (-100 ms). Bare fists retain the provisional 750 ms interval.

Character speed displays up to 1750. Internal movement retains excess speed against penalties, with a 100 ms minimum step for simulation stability. The existing speed conversion gives 500 ms at 1500 speed. The actual conversion needs measurements. Frostbite applies 600 points per hit across all ranks. Recovery defaults to 10 per successful step. Raw Caraway subtracts 100 slow and gives 100 temporary speed, losing 10 per step. Recovery and Caraway interaction are estimates. Recalibrate old Frostbite presets that used a multiplier.

Use Fight assumptions to set poison duration and fixed blade HP per second or creature damage as a percentage per second. Zero disables application. Extract dosage is unknown. Healing potions use an estimated min(400, 100 + Healing + 20% max HP), halved when poisoned. Serenity adjusts the projected XP bonus in Wellington. No passive XP or progression server runs. Fountains use captured terrain sprites 309 and 310, healing 80 in Market Square and Newbie Village or to full on Underworld or UW maps.

## Implementation notes

The builder joins the files listed in src/order.json in order, preserving shared scope and the client closure. Edit the sources, then rebuild. Avoid editing generated HTML. The manifest lists the 237 supplied PNG files. The two WebP assets are embedded separately.

- src/hud.js, src/input.js, src/chat.js, src/panels.js and src/views.js handle controls and presentation.
- src/structures.js defines models, ownership, interactions and draw layers. Positions outside the map use terrain 16. Unobserved cells within partial maps retain their own shading.
- src/map-editor.js, src/profiles.js and src/worlds.js handle maps and persistence.
- src/combat.js and src/effects.js handle the combat model and particle effects.

The bed uses items 958, 974 and 990. The dummy uses terrain 258 and 274. Only the anchor tile blocks movement. Sprite stacking, gate frames, opening axis, closing timing and furnace linkage are inferred and need comparison with in-game captures. Exact screenshot parity has not been established.

## Version control

The archive includes a working Git repository on main. If an extractor hides its .git directory, the included Git bundle also contains the commit history. To recover it from the extracted archive root, run

    git clone Mystera-Lab.bundle restored-lab

No upstream remote is configured.
