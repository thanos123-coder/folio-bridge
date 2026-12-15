# Folio Bridge

Align a print edition’s page labels with ebook navigation anchors and isolate missing, duplicated or misplaced page targets.

As an ebook production editor, you have a print proof with roman front matter and a supplement that restarts at 1. The ebook page list skips page 12 and duplicates page 13. Compare both exports before requesting repairs to the navigation targets.

## Separate fixed and competing anchors

Two ordering passes classify every anchor, including later duplicates, across all longest print-label alignments. Both Body 13 rows fit the same rank in an alignment of four labels. They share a destination and neither is mandatory.

A sample longest order favors a later duplicate that fits. Every matching anchor also has links to its best neighboring sequence.

![Folio Bridge offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `orderEvidence` in Results. Find anchors that occur in every longest order and use them as provisional neighbors. Compare competing rows by the number of matches each would cost. Inspect shared destinations separately.

Inspect the pinned row in sampleOrder. To compare a different candidate, trace previousAnchor backward and nextAnchor forward in orderEvidence.

The comparison uses exact section and label pairs and allows any repeated occurrence. An ordered target may still land at the wrong sentence. One sample represents a longest order. A candidate with lostMatches leads to a shorter constrained route.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The first duplicate becomes page twelve** — Change the first Body 13 entry to Body 12 and point it to body#twelve. All five anchors now align in order with separate destinations.

Choose **Compare examples** to load the second case and inspect `alignment`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Look for a spacing hint on both a missing and an unexpected label. Correct the source export before adding another anchor for the same page.

## Input reference

- **`pages`** · List print pages in physical order. Use section for the numbering run and label for the literal printed label. Each section and label pair must be unique.
  
  Headers — `section`, `label`
- **`anchors`** · In ebook reading order enter each target destination, its section and label. Repeated destinations and labels are allowed for diagnosis.
  
  Headers — `target`, `section`, `label`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `alignment` · 5 sample rows
- `exceptions` · 4 sample rows
- `orderEvidence` · 5 sample rows
- `sampleOrder` · 4 sample rows

First row of `orderEvidence` from the included example

```json
{
  "anchor": 1,
  "section": "Preface",
  "label": "iv",
  "target": "intro#iv",
  "printOrder": 1,
  "longest": 4,
  "previousAnchor": "",
  "nextAnchor": 2,
  "through": 4,
  "lostMatches": 0,
  "rank": 1,
  "possibleAtRank": 1,
  "sharedTarget": false,
  "membership": "Every longest order"
}
```

The ebook editor compares alignment with the print proof and uses exceptions to find missing labels, unexpected anchors and order breaks. Remove the duplicate target and rerun before moving the neighboring page.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv orderEvidence
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace pages=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `folio-bridge --demo`. Remove it with `npm uninstall --global folio-bridge`.

## Method and limits

Match exact section and label pairs. Keep the first occurrence of each expected label as a candidate. Compute the longest strictly increasing subsequence of print positions in candidate order. Flag candidates outside that sequence, repeated labels and shared targets. Report print pages with no candidate separately. Limit each inventory to 20,000 rows.

Several equally long sequences may exist. An order warning identifies a possible repair, and matching labels cannot confirm that an anchor points to the right sentence.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
