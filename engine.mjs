export const example = {
  pages: [
    {
      section: "Preface",
      label: "iv",
    },
    {
      section: "Body",
      label: "1",
    },
    {
      section: "Body",
      label: "12",
    },
    {
      section: "Body",
      label: "13",
    },
    {
      section: "Supplement",
      label: "1",
    },
  ],
  anchors: [
    {
      target: "intro#iv",
      section: "Preface",
      label: "iv",
    },
    {
      target: "body#one",
      section: "Body",
      label: "1",
    },
    {
      target: "body#thirteen",
      section: "Body",
      label: "13",
    },
    {
      target: "body#thirteen",
      section: "Body",
      label: "13",
    },
    {
      target: "extra#one",
      section: "Supplement",
      label: "1",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

function indexed(...parts) {
  return JSON.stringify(parts);
}

function rising(values) {
  // Track the smallest possible last position at each attainable length.
  const tails = [],
    back = [];
  for (let i = 0; i < values.length; i++) {
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (values[tails[mid]] < values[i]) lo = mid + 1;
      else hi = mid;
    }
    back[i] = tails[lo - 1] ?? -1;
    tails[lo] = i;
  }
  const chosen = new Set();
  for (let i = tails.at(-1); i >= 0; i = back[i]) chosen.add(i);
  return chosen;
}

export function analyze(input) {
  const { pages, anchors } = input;
  check(pages.length <= 20000 && anchors.length <= 20000, "Limit each inventory to 20,000 rows");
  const print = new Map(),
    counts = new Map(),
    destinations = new Map();
  const key = (row) => indexed(row.section, row.label);
  for (const [i, p] of pages.entries()) {
    fields(p, "section label");
    check(!print.has(key(p)), "Duplicate print label " + p.label + " in " + p.section);
    print.set(key(p), i + 1);
  }
  const candidates = [],
    rows = [];
  for (const [i, a] of anchors.entries()) {
    fields(a, "target section label");
    const k = key(a),
      occurrence = (counts.get(k) ?? 0) + 1;
    counts.set(k, occurrence);
    destinations.set(a.target, (destinations.get(a.target) ?? 0) + 1);
    const printOrder = print.get(k) ?? "";
    const candidate = printOrder && occurrence === 1 ? candidates.length : -1;
    if (candidate >= 0) candidates.push(printOrder);
    rows.push({ anchor: i + 1, ...a, printOrder, occurrence, candidate });
  }
  const matched = rising(candidates),
    exceptions = [];
  const alignment = rows.map(({ candidate, ...row }) => {
    const issues = [];
    if (!row.printOrder) issues.push("Unexpected label");
    if (row.occurrence > 1) issues.push("Repeated label");
    if (destinations.get(row.target) > 1) issues.push("Shared target");
    if (candidate >= 0 && !matched.has(candidate)) issues.push("Check order");
    for (const issue of issues) exceptions.push({ ...row, issue });
    return { ...row, status: issues.join(" | ") || "Aligned" };
  });
  for (const [i, p] of pages.entries())
    if (!counts.has(key(p)))
      exceptions.push({
        anchor: "",
        target: "",
        ...p,
        printOrder: i + 1,
        occurrence: 0,
        issue: "Missing label",
      });
  // Pair unmatched labels only for diagnosis. Alignment remains literal.
  const trimmed = (r) => indexed(r.section.trim(), r.label.trim());
  const missing = new Set(),
    unexpected = new Set();
  for (const row of exceptions) {
    if (row.issue === "Missing label") missing.add(trimmed(row));
    if (row.issue === "Unexpected label") unexpected.add(trimmed(row));
  }
  for (const row of exceptions) {
    const paired =
      row.issue === "Missing label"
        ? unexpected.has(trimmed(row))
        : row.issue === "Unexpected label" && missing.has(trimmed(row));
    row.hint = paired ? "Check edge spaces in section or label" : "";
  }
  exceptions.sort((a, b) => (a.printOrder || Infinity) - (b.printOrder || Infinity) || a.anchor - b.anchor);
  const orderEvidence = compareOrders(alignment);
  // Prefer a later copy on a longest route. All other candidates keep links
  // in both directions so an editor can trace their best constrained route.
  const pin =
    orderEvidence.find((r, i) => r.rank && alignment[i].occurrence > 1) ?? orderEvidence.find((r) => r.rank);
  const sampleOrder = [];
  if (pin) {
    const chain = [pin];
    for (let row = pin; row.previousAnchor; ) {
      row = orderEvidence[row.previousAnchor - 1];
      chain.push(row);
    }
    chain.reverse();
    for (let row = pin; row.nextAnchor; ) {
      row = orderEvidence[row.nextAnchor - 1];
      chain.push(row);
    }
    for (const row of chain)
      sampleOrder.push({
        position: sampleOrder.length + 1,
        anchor: row.anchor,
        section: row.section,
        label: row.label,
        target: row.target,
        printOrder: row.printOrder,
        occurrence: alignment[row.anchor - 1].occurrence,
        pinned: row === pin,
      });
  }
  return { alignment, exceptions, orderEvidence, sampleOrder };
}

function compareOrders(alignment) {
  // Lower bound on equal values prevents repeated labels from extending a sequence.
  function lengths(reverse) {
    const tails = [],
      out = new Uint32Array(alignment.length),
      links = new Uint32Array(alignment.length),
      indices = [];
    for (let j = 0; j < alignment.length; j++) {
      const i = reverse ? alignment.length - 1 - j : j,
        pos = alignment[i].printOrder;
      if (!pos) continue;
      const x = reverse ? -pos : pos;
      let lo = 0,
        hi = tails.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (tails[mid] < x) lo = mid + 1;
        else hi = mid;
      }
      links[i] = indices[lo - 1] ?? 0;
      indices[lo] = i + 1;
      tails[lo] = x;
      out[i] = lo + 1;
    }
    return { out, links, length: tails.length };
  }
  const { out: left, length: longest, links: previous } = lengths(false),
    { out: right, links: next } = lengths(true);
  const through = alignment.map((x, i) => (x.printOrder ? left[i] + right[i] - 1 : 0));
  // Every maximum-length alignment must use exactly one candidate at every rank.
  const ranks = new Uint32Array(longest + 1);
  through.forEach((v, i) => {
    if (v && v === longest) ranks[left[i]]++;
  });
  return alignment.map(({ anchor, section, label, target, printOrder, status }, i) => {
    const possible = !!printOrder && through[i] === longest;
    return {
      anchor,
      section,
      label,
      target,
      printOrder,
      longest,
      previousAnchor: previous[i] || "",
      nextAnchor: next[i] || "",
      through: printOrder ? through[i] : "",
      lostMatches: printOrder ? longest - through[i] : "",
      rank: possible ? left[i] : "",
      possibleAtRank: possible ? ranks[left[i]] : "",
      sharedTarget: status.includes("Shared target"),
      membership: !printOrder
        ? "Unknown print label"
        : !possible
          ? "No longest order"
          : ranks[left[i]] === 1
            ? "Every longest order"
            : "Some longest orders",
    };
  });
}
