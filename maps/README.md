# Private map library

Use **Start Lab.cmd** from the repository root on Windows or **npm start** on other platforms. Open **World maps**. The Project badge confirms that new snapshots go straight into this directory. The page has no GitHub credentials.

- Opening an import or creating a grid saves a snapshot. Excel imports preserve the selected sheet's interpreted layout. Keep the original workbook separately.
- After painting, use **Save to project**. The name field labels the current scene. Every save makes a separate JSON file, so an earlier layout remains available. The selector shows the filename.
- **Set startup** stores the selected snapshot's filename in STARTUP. **Clear startup** restores normal startup behavior. If you save a newer copy, select that copy and set startup again.
- Commit the JSON files and STARTUP together, then push to the private repository. A fresh checkout builds them into the standalone HTML and project mode. Deleting a tracked JSON file takes that copy out of future builds. Clear or change its startup selection first.
- To migrate from an older HTML file, use Export JSON there. Open that JSON through Map transfer in project mode. The local browser and the standalone page can have different storage.

The build reads Lab v2 snapshots and ml-map/1 captures from JSON files directly in this directory. Raw captures use the lab's starting roster. For stable player loadouts, save a Lab snapshot. Custom PNG replacements remain separate. The seeds directory contains the built-in Crossroads capture and Galebrook plan. Practice scenes and animation examples live in src/.

## Crossroads

To fill missed tiles, drop a new Crossroads capture JSON onto **Complete Crossroads.cmd**. The tool checks the zone, depth and dimensions, keeps existing observations and adds new coordinates. Commit seeds/crossroads.json after the merge. For other platforms run the following from the repository root, then rebuild.

    node tools/merge-crossroads.cjs path/to/capture.json

Use Map transfer to combine overlapping files when later captures should replace earlier observations. Snapshots can include player names, loadouts and detailed base coordinates. Keep them private.
