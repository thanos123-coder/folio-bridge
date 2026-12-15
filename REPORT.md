# Folio Bridge

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Align a print edition’s page labels with ebook navigation anchors and isolate missing, duplicated or misplaced page targets.**

## Who would open it

As an ebook production editor, you have a print proof with roman front matter and a supplement that restarts at 1. The ebook page list skips page 12 and duplicates page 13. Compare both exports before requesting repairs to the navigation targets.

## Separate fixed and competing anchors

A production editor deciding which ebook anchor to move can mistake the one chosen ordering for the only valid ordering. Folio Bridge keeps the first matching occurrence of each print label and selects one longest increasing subsequence. A later duplicate can fit the print sequence better, and a simple swap can admit two equally good corrections.

Two ordering passes classify every anchor, including later duplicates, across all longest print-label alignments.

Select `orderEvidence` in **Results**. Find anchors that occur in every longest order and use them as provisional neighbors. Compare competing rows by the number of matches each would cost. Inspect shared destinations separately.

**Worked example** — Both Body 13 rows fit the same rank in an alignment of four labels. They share a destination and neither is mandatory.

## Research and comparison

* [DAISY on page navigation](https://kb.daisy.org/publishing/docs/navigation/pagenav.html) — A page list links to page breaks, and identifying the print source helps readers coordinate locations across editions. Keep numbering restarts distinct while checking order.

* [W3C EPUB accessibility techniques](https://www.w3.org/TR/2025/NOTE-epub-a11y-tech-111-20250502/) — A list of links to static page locations supports direct navigation. When there are competing candidate links, the destination deserves inspection independently of its displayed number.

The publishing guidance describes the finished navigation structure. A single longest sequence diagnoses possible movement but can overstate certainty. Comparing all maximum-length sequences can identify reliable neighbors for a repair.

## Design and verification for version 0.2

Add order evidence for every matching anchor, including later duplicates. Distinguish anchors in every longest alignment, those in some alignments and those in none. Show how many matches would be lost by insisting on a particular candidate, keeping shared-target warnings visible.

Compute strictly increasing sequence lengths ending and starting at each row with two binary-search passes. Their sum minus one is the longest sequence through that row. Among rows attaining the global optimum, the sole candidate at a given prefix length is mandatory. Exclude unknown labels. Time grows as n log n.

**Check this case** — Both Body 13 rows in the example are alternatives for one position, and both share the same target. In print-position order 2, 1, 2, 3 the early 2 loses one match while the later 2 is mandatory. Empty navigation supplies no evidence.

Even a mandatory ordered match can land at the wrong sentence. Verify the destination against the identified print edition.

**Implementation limits** — The comparison uses exact section and label pairs and allows any repeated occurrence. An ordered target may still land at the wrong sentence.

## Follow-up review

A sample longest order favors a later duplicate that fits. Every matching anchor also has links to its best neighboring sequence.

Inspect the pinned row in sampleOrder. To compare a different candidate, trace previousAnchor backward and nextAnchor forward in orderEvidence.

**Regression case** — For labels 2, 1, 2, 4, 3, 4 the sample keeps anchors 2, 3, 5 and 6, pinning the second copy of label 2.

One sample represents a longest order. A candidate with lostMatches leads to a shorter constrained route.

## Alternate example · The first duplicate becomes page twelve

Change the first Body 13 entry to Body 12 and point it to body#twelve. All five anchors now align in order with separate destinations.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `alignment` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Look for a spacing hint on both a missing and an unexpected label. Correct the source export before adding another anchor for the same page.

## Why build a separate tool

Compare two ordered inventories with front matter and numbering restarts to reveal drift against a selected print edition.

Try that task with [w3c/epubcheck](https://github.com/w3c/epubcheck) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`epub pagination stars:>=1000`](https://github.com/search?type=repositories&q=epub+pagination+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`epub pagination in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=epub+pagination+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`pages`** — List print pages in physical order. Use section for the numbering run and label for the literal printed label. Each section and label pair must be unique.

* **`anchors`** — In ebook reading order enter each target destination, its section and label. Repeated destinations and labels are allowed for diagnosis.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Match exact section and label pairs. Keep the first occurrence of each expected label as a candidate. Compute the longest strictly increasing subsequence of print positions in candidate order. Flag candidates outside that sequence, repeated labels and shared targets. Report print pages with no candidate separately. Limit each inventory to 20,000 rows.

## What to do with the result

The ebook editor compares alignment with the print proof and uses exceptions to find missing labels, unexpected anchors and order breaks. Remove the duplicate target and rerun before moving the neighboring page.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`pages`** — `section` (string), `label` (string)

* **`anchors`** — `target` (string), `section` (string), `label` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`alignment`** · 5 → 5 rows. `anchor`, `target`, `section`, `label`, `printOrder`, `occurrence`, `status`.

* **`exceptions`** · 4 → 0 rows. `anchor`, `target`, `section`, `label`, `printOrder`, `occurrence`, `issue`, `hint`.

* **`orderEvidence`** · 5 → 5 rows. `anchor`, `section`, `label`, `target`, `printOrder`, `longest`, `previousAnchor`, `nextAnchor`, `through`, `lostMatches`, `rank`, `possibleAtRank`, `sharedTarget`, `membership`.

* **`sampleOrder`** · 4 → 5 rows. `position`, `anchor`, `section`, `label`, `target`, `printOrder`, `occurrence`, `pinned`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Several equally long sequences may exist. An order warning identifies a possible repair, and matching labels cannot confirm that an anchor points to the right sentence.

## Acceptance cases

Two runs of page 1 remain distinct. A repeated anchor leaves one first candidate. Swapping adjacent labels creates one order warning without inventing a missing page.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Numbering restarts do not collide
* Adjacent transposition requires one order review
* Missing navigation leaves all pages outstanding
* A print label is unique inside its run
* A near match warns on both exceptions without realigning either label
* Both copies of Body 13 can occupy the same position
* A later duplicate can be mandatory and an early copy costly
* Membership agrees with all maximum subsequences of small repeated lists
* The sample takes a later duplicate and every other anchor has a traceable best route

## Pilot before broader release

Check one illustrated edition against a manual page audit. Measure missed targets and needless changes to correctly placed neighbors.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
