import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Numbering restarts do not collide", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.equal(r.alignment.at(-1).printOrder, 5);
  assert.deepEqual(
    r.exceptions.filter((x) => x.issue === "Missing label").map((x) => x.label),
    ["12"],
  );
  assert.equal(r.exceptions.filter((x) => x.issue === "Repeated label").length, 1);
  assert.equal(r.exceptions.filter((x) => x.issue === "Shared target").length, 2);
});

test("Adjacent transposition requires one order review", () => {
  const input = structuredClone(example);
  input.anchors[3] = { target: "body#twelve", label: "12", section: "Body" };
  const r = analyze(input);
  assert.deepEqual(
    r.exceptions.map((e) => e.issue),
    ["Check order"],
  );
});

test("Missing navigation leaves all pages outstanding", () => {
  const input = structuredClone(example);
  input.anchors = [];
  assert.equal(analyze(input).exceptions.length, 5);
});

test("A print label is unique inside its run", () => {
  const input = structuredClone(example);
  input.pages.push(input.pages[2]);
  assert.throws(() => analyze(input), /Duplicate/);
});

test("A near match warns on both exceptions without realigning either label", () => {
  const x = structuredClone(example);
  x.anchors[0].label += " ";
  const result = analyze(x);
  const rows = result.exceptions.filter((r) => r.section === "Preface");
  assert.deepEqual(
    rows.map((r) => r.issue),
    ["Missing label", "Unexpected label"],
  );
  assert.ok(rows.every((r) => r.hint.includes("edge spaces")));
  assert.equal(result.alignment[0].printOrder, "");
  assert.equal(result.exceptions.find((r) => r.label === "12").hint, "");
});

test("Both copies of Body 13 can occupy the same position", () => {
  const e = analyze(example).orderEvidence;
  assert.deepEqual(
    e.map((x) => x.membership),
    [
      "Every longest order",
      "Every longest order",
      "Some longest orders",
      "Some longest orders",
      "Every longest order",
    ],
  );
  assert.equal(e[2].sharedTarget, true);
  assert.equal(e[2].possibleAtRank, 2);
});
test("A later duplicate can be mandatory and an early copy costly", () => {
  const pages = ["a", "b", "c"].map((label) => ({ section: "Text", label }));
  const anchors = [1, 0, 1, 2].map((x, i) => ({ ...pages[x], target: "t" + i }));
  const r = analyze({ pages, anchors }).orderEvidence;
  assert.deepEqual(
    r.map((x) => x.lostMatches),
    [1, 0, 0, 0],
  );
  assert.equal(r[2].membership, "Every longest order");
  const y = analyze({ pages, anchors: [{ ...anchors[0], label: "z" }] });
  assert.equal(y.orderEvidence[0].membership, "Unknown print label");
  assert.equal(y.orderEvidence[0].lostMatches, "");
});
test("Membership agrees with all maximum subsequences of small repeated lists", () => {
  const pages = [0, 1, 2].map((n) => ({ label: String(n), section: "T" }));
  for (let k = 0; k < 243; k++) {
    const ids = Array.from({ length: 5 }, (_, i) => Math.floor(k / 3 ** i) % 3);
    const r = analyze({
      pages,
      anchors: ids.map((n, i) => ({ ...pages[n], target: String(i) })),
    }).orderEvidence;
    const subsets = [];
    for (let mask = 0; mask < 32; mask++) {
      const seq = ids.filter((_, i) => mask & (1 << i));
      if (seq.every((v, i) => !i || seq[i - 1] < v)) subsets.push({ mask, size: seq.length });
    }
    const longest = Math.max(...subsets.map((s) => s.size)),
      wins = subsets.filter((s) => s.size === longest);
    for (const [i, t] of r.entries()) {
      const count = wins.filter((s) => s.mask & (1 << i)).length;
      assert.equal(
        t.membership,
        count === wins.length ? "Every longest order" : count ? "Some longest orders" : "No longest order",
      );
      assert.equal(
        t.lostMatches,
        longest - Math.max(...subsets.filter((s) => s.mask & (1 << i)).map((s) => s.size)),
      );
    }
  }
});

test("The sample takes a later duplicate and every other anchor has a traceable best route", () => {
  const pages = ["1", "2", "3", "4"].map((label) => ({ section: "A", label }));
  const anchors = [2, 1, 2, 4, 3, 4].map((p, i) => ({ ...pages[p - 1], target: "T" + i }));
  const { sampleOrder, orderEvidence } = analyze({ pages, anchors });
  assert.deepEqual(
    sampleOrder.map((r) => r.anchor),
    [2, 3, 5, 6],
  );
  assert.equal(sampleOrder.find((r) => r.pinned).anchor, 3);
  for (const pin of orderEvidence) {
    const seq = [pin];
    for (let r = pin; r.previousAnchor; ) {
      r = orderEvidence[r.previousAnchor - 1];
      seq.unshift(r);
    }
    for (let r = pin; r.nextAnchor; ) {
      r = orderEvidence[r.nextAnchor - 1];
      seq.push(r);
    }
    assert.equal(seq.length, pin.through);
    assert.ok(
      seq.every((r, i) => !i || (r.anchor > seq[i - 1].anchor && r.printOrder > seq[i - 1].printOrder)),
    );
  }
  assert.deepEqual(analyze({ pages, anchors: [] }).sampleOrder, []);
});
