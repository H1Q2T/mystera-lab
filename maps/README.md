# Private map library

The build reads Lab v2 snapshots and ml-map/1 captures from JSON files directly in this directory. The In-game and Excel starter layouts live in seeds/. Practice scenes and animation examples use the original scenario code in src/.

Link this directory from World maps for local snapshots. Pick a category before saving. For Excel files, import the desired worksheet in Map transfer. Save the resulting Lab JSON here. Use Map transfer to combine overlapping captures before saving a combined copy.

Run npm test before committing. Commit the desired JSON files to the private repository so future builds include them. Snapshots can include player names, loadouts and detailed base coordinates. Keep them private.
