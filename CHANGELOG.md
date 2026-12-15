# Changes

## 0.2.0 · 15 December 2026

Two ordering passes classify every anchor, including later duplicates, across all longest print-label alignments.

Both Body 13 rows fit the same rank in an alignment of four labels. They share a destination and neither is mandatory.

A sample longest order favors a later duplicate that fits. Every matching anchor also has links to its best neighboring sequence.

For labels 2, 1, 2, 4, 3, 4 the sample keeps anchors 2, 3, 5 and 6, pinning the second copy of label 2.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Align a print edition’s page labels with ebook navigation anchors and isolate missing, duplicated or misplaced page targets. Includes offline editing, example inputs, CLI, result exports and automated checks.
