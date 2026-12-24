// Reads the chemistry checks list, docs/chemist-review.md in the app repository, into data for the
// chemistry review page. make-chemistry-review.mjs calls it, and tests/chemistry-packet.test.mjs
// tests it. The file's format:
//
//   # Chemistry checks
//   <introduction>
//   ## <group title>
//   <introduction to the group: paragraphs only, optional>
//   ### A1. <label>
//   - Priority: yes                  (only on priority items)
//   - Now: <current value>
//   - Check: <one-sentence question>
//   - Source: <citation>
//   - Set in: <code paths>
//   - Checked by: nobody yet         (or "Name, affiliation (issue #N); Name2 (issue #M)")
//   <details: paragraphs and "- " lists>
//   ## Notes                         (the last section; not a group)
//
// Every departure from that format throws an error that names the item and the line, so the
// build stops instead of showing a page with a check missing or wrong.

const FIELDS = ["Priority", "Now", "Check", "Source", "Set in", "Checked by"];
const REQUIRED = FIELDS.filter((f) => f !== "Priority");

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Renders one line of the checks list's inline markdown (code spans, links, bold, italics) as
 * HTML. Relative links point into the app repository's docs folder at the given ref.
 */
export function renderInline(text, { appBlob }) {
  const parts = text.split(/(`[^`]*`)/);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      let html = escapeHtml(part);
      html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
        const url = /^(https?:|mailto:|\/|#)/.test(href) ? href : `${appBlob}/docs/${href.replace(/^\.\//, "")}`;
        return `<a href="${url}">${label}</a>`;
      });
      html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      html = html.replace(/(^|[\s(])_([^_]+)_(?=[\s).,;:]|$)/g, "$1<em>$2</em>");
      return html;
    })
    .join("");
}

/**
 * Renders an item's details (paragraphs, "- " and "1. " lists, indented continuation lines) as
 * HTML. A heading, table, fenced block or nested list in the details throws, because the page
 * does not render them.
 */
export function renderDetails(lines, { appBlob, where }) {
  const blocks = [];
  let current = null;
  const close = () => {
    if (current) blocks.push(current);
    current = null;
  };
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    const at = `${where}, details line ${i + 1}`;
    if (line === "") return close();
    if (/^\s*(#|\||```|~~~|>)/.test(line)) throw new Error(`${at}: headings, tables, quotes and code blocks are not supported in details: "${line}"`);
    if (/^\s+([-*]|\d+\.)\s/.test(line)) throw new Error(`${at}: nested lists are not supported in details: "${line}"`);
    const bullet = /^- (.*)$/.exec(line);
    const numbered = /^\d+\. (.*)$/.exec(line);
    if (bullet || numbered) {
      const kind = bullet ? "ul" : "ol";
      if (!current || current.kind !== kind) {
        close();
        current = { kind, items: [] };
      }
      current.items.push((bullet ?? numbered)[1]);
      return;
    }
    if (current && current.kind !== "p" && /^\s+\S/.test(line)) {
      current.items[current.items.length - 1] += " " + line.trim();
      return;
    }
    if (current && current.kind !== "p") close();
    if (!current) current = { kind: "p", items: [] };
    current.items.push(line.trim());
  });
  close();
  const inline = (t) => {
    // "Update YYYY-MM-DD:" at the start of a list item is shown in bold.
    const update = /^(Update \d{4}-\d{2}-\d{2}:)\s*(.*)$/.exec(t);
    return update ? `<strong>${update[1]}</strong> ${renderInline(update[2], { appBlob })}` : renderInline(t, { appBlob });
  };
  return blocks
    .map((b) => (b.kind === "p" ? `<p>${inline(b.items.join(" "))}</p>` : `<${b.kind}>${b.items.map((t) => `<li>${inline(t)}</li>`).join("")}</${b.kind}>`))
    .join("\n");
}

/**
 * Reads "Checked by" into a list of credits. "nobody yet" is an empty list. Each credit is
 * separated by "; " and may end in "(issue #N)", which becomes a link to that issue.
 */
export function parseCheckedBy(value, { issuesUrl, where }) {
  if (value === "nobody yet") return [];
  return value.split(/;\s*/).map((entry) => {
    const m = /^(.+?)\s*\(issue #(\d+)\)$/.exec(entry.trim());
    const name = (m ? m[1] : entry).trim();
    if (!name) throw new Error(`${where}: an empty name in "Checked by: ${value}"`);
    return m ? { name, issue: Number(m[2]), url: `${issuesUrl}/${m[2]}` } : { name, issue: null, url: null };
  });
}

/**
 * Parses the whole checks list. Returns { groups: [{ title, intro, introHtml, items }] }, with an
 * empty intro for a group without an introduction, where each item has code,
 * label, priority, now, check, source, setIn, checkedBy and details, with the HTML versions in
 * nowHtml, sourceHtml, setInHtml and detailsHtml.
 */
export function parsePacket(text, { appBlob, issuesUrl }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (!/^# \S/.test(lines[0] ?? "")) throw new Error(`line 1: the checks list must start with a "# " title, not "${lines[0]}"`);
  const groups = [];
  const codes = new Set();
  let group = null;
  let item = null;
  let ended = false;

  const finishItem = () => {
    if (!item) return;
    const where = `item ${item.code} (line ${item.line})`;
    for (const f of REQUIRED) if (!(f in item.fields)) throw new Error(`${where}: no "- ${f}:" line`);
    if ("Priority" in item.fields && item.fields.Priority !== "yes") {
      throw new Error(`${where}: "- Priority:" must be "yes" when present, not "${item.fields.Priority}"`);
    }
    while (item.details.length && item.details[item.details.length - 1].trim() === "") item.details.pop();
    group.items.push({
      code: item.code,
      label: item.label,
      priority: item.fields.Priority === "yes",
      now: item.fields.Now,
      check: item.fields.Check,
      source: item.fields.Source,
      setIn: item.fields["Set in"],
      checkedBy: parseCheckedBy(item.fields["Checked by"], { issuesUrl, where }),
      nowHtml: renderInline(item.fields.Now, { appBlob }),
      sourceHtml: renderInline(item.fields.Source, { appBlob }),
      setInHtml: renderInline(item.fields["Set in"], { appBlob }),
      detailsHtml: renderDetails(item.details, { appBlob, where }),
    });
    item = null;
  };
  const finishGroup = () => {
    finishItem();
    if (group && group.items.length === 0) throw new Error(`group "${group.title}" (line ${group.line}) has no items`);
  };

  lines.forEach((line, index) => {
    const n = index + 1;
    if (ended || index === 0) return;
    const h2 = /^## (.+)$/.exec(line);
    if (h2) {
      finishGroup();
      if (h2[1].trim() === "Notes") {
        ended = true;
        group = null;
        return;
      }
      group = { title: h2[1].trim(), line: n, items: [], intro: [] };
      groups.push(group);
      return;
    }
    if (/^#{1,6}\s/.test(line) && !/^### /.test(line)) throw new Error(`line ${n}: unexpected heading "${line}"`);
    const h3 = /^### (.*)$/.exec(line);
    if (h3) {
      if (!group) throw new Error(`line ${n}: item "${line}" comes before the first "## " group`);
      finishItem();
      const m = /^([A-Z])(\d+)\. (\S.*)$/.exec(h3[1]);
      if (!m) throw new Error(`line ${n}: an item heading must read "### A1. Label", not "${line}"`);
      const code = m[1] + m[2];
      if (codes.has(code)) throw new Error(`line ${n}: item ${code} appears twice`);
      codes.add(code);
      const letter = group.items[0]?.code[0] ?? group.letter;
      if (letter && letter !== m[1]) throw new Error(`line ${n}: item ${code} is in the group of ${letter} items, "${group.title}"`);
      if (!letter && groups.some((g) => g !== group && g.letter === m[1])) throw new Error(`line ${n}: the letter ${m[1]} is already used by another group`);
      group.letter = m[1];
      item = { code, label: m[3].trim(), line: n, fields: {}, details: [], inFields: true };
      return;
    }
    if (!item) {
      if (!group) return;
      // A list here would be an item's fields without its heading.
      if (/^\s*([-*]|\d+\.)\s/.test(line)) throw new Error(`line ${n}: a list in group "${group.title}" before its first item: "${line}"`);
      group.intro.push(line);
      return;
    }
    if (item.inFields) {
      const field = /^- ([A-Za-z ]+): ?(.*)$/.exec(line);
      if (field && FIELDS.includes(field[1])) {
        if (field[1] in item.fields) throw new Error(`line ${n}: item ${item.code} has a second "- ${field[1]}:" line`);
        const value = field[2].trim();
        if (!value) throw new Error(`line ${n}: item ${item.code} has an empty "- ${field[1]}:" line`);
        item.fields[field[1]] = value;
        return;
      }
      if (line.trim() !== "") throw new Error(`line ${n}: item ${item.code}'s fields must be followed by a blank line, not "${line}"`);
      item.inFields = false;
      return;
    }
    item.details.push(line);
  });
  if (!ended) finishGroup();
  if (groups.length === 0) throw new Error("the checks list has no groups");
  return {
    groups: groups.map(({ title, items, intro }) => ({
      title,
      intro: intro.join("\n").trim(),
      introHtml: renderDetails(intro, { appBlob, where: `the introduction to group "${title}"` }),
      items,
    })),
  };
}
