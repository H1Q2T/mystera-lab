# Private map library

Use **Start Lab.cmd** from the repository root on Windows or **npm start** on other platforms. Open **World maps**. The Project badge confirms that new snapshots go straight into this directory. The page has no GitHub credentials.

- Opening an import or creating a grid saves a snapshot. Excel imports preserve the selected sheet's interpreted layout. Keep the original workbook separately.
- After painting, use **Save to project**. The name field labels the current scene. Every save makes a separate JSON file, so an earlier layout remains available. The selector shows the filename.
- **Set startup** stores the selected snapshot's filename in STARTUP. **Clear startup** restores normal startup behavior. If you save a newer copy, select that copy and set startup again.
- Commit the JSON files and STARTUP together, then push to the private repository. A fresh checkout builds them into the standalone HTML and project mode. Deleting a tracked JSON file takes that copy out of future builds. Clear or change its startup selection first.
- To migrate from an older HTML file, use Export JSON there. Open that JSON through Map transfer in project mode. The local browser and the standalone page can have different storage.

The build reads Lab v2 snapshots, ml-map/1 captures and lab-terrain/1 maps from JSON files directly in this directory. Raw captures use the lab's starting roster. For stable player loadouts, save a Lab snapshot. Custom PNG replacements remain separate. The seeds directory contains the built-in Crossroads capture and Galebrook plan. Practice scenes and animation examples live in src/.

## Included maps

The 32 captures from Maps.zip keep their original filenames and contents. Arbitrary names and custom snapshots still work in this directory. The In-game selector sorts by name and shows capture coverage. The shaded cells inside a partially recorded zone stay blocked until you add observations or paint them. Players start on recorded, walkable cells near the mapped area’s center. No connections between zones are assumed.

To update one capture, replace its JSON with a more complete capture of that same zone and depth. To keep observations from both files, open them together in **Map transfer** with the newer one last, then save the merged snapshot. Commit the new or changed file. **Set startup** also works on the included project maps.

**Galebrook** and **Wellington** use compact terrain descriptions. Each pair in `groundBands` gives the first row after a band and its terrain. Coordinates start at zero.

| Zone | Rows | Terrain |
| --- | --- | --- |
| Galebrook | 0–99 | Snow |
| Galebrook | 100–399 | Grass |
| Galebrook | 400–499 | Sand |
| Wellington | 0–499 | Grass |

The sprite variants come from the supplied terrain sheet and depend on the tile position. Their exact distribution is simulated. Floor and structure edits sit above this terrain. Erasing a floor reveals the original ground. JSON saves and layered CSVs retain the bands. The separate Galebrook spreadsheet plan remains under **Excel maps**.

## Crossroads

To fill missed tiles, drop a new Crossroads capture JSON onto **Complete Crossroads.cmd**. The tool checks the zone, depth and dimensions, keeps existing observations and adds new coordinates. Commit seeds/crossroads.json after the merge. For other platforms run the following from the repository root, then rebuild.

    node tools/merge-crossroads.cjs path/to/capture.json

Use Map transfer to combine overlapping files when later captures should replace earlier observations. Snapshots can include player names, loadouts and detailed base coordinates. Keep them private.
