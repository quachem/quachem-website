// Checks that the docs and the landing page describe the app release named by APP_REF
// (scripts/app-ref.mjs). It downloads two files from the app repository at that ref:
//   - docs/cli-reference.json, the list of every `qcw` command and option, which the app keeps
//     current with a test;
//   - src/qchem_workbench/__init__.py, which holds the app's __version__.
// Then it reads every page under src/content, src/pages, src/components and src/layouts, finds the
// `qcw ...` invocations in fenced code blocks, backtick code spans and <code> elements, and
// reports each command or option the reference does not list. It also reports each app version
// that a page names and that differs from the version at APP_REF.
// Every link into the app repository's files (github.com/<APP_REPO>/blob/<ref>/... or /tree/...)
// must name APP_REF, so its line numbers match the release the site describes; a link without a
// line anchor may also name main. The script downloads each file such a link names at APP_REF and
// reports a missing file or a line anchor past the file's end. Folder (/tree/) links at APP_REF
// are not fetched.
// Run it with `npm run check-docs`. It exits 1 and lists file:line for each problem.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_REF, APP_REPO } from "./app-ref.mjs";

// Versions the pages may name because the app has not released them yet (the roadmap's 1.0.0).
const PLANNED_VERSIONS = new Set(["1.0.0"]);
const SCAN = ["src/content", "src/pages", "src/components", "src/layouts"];
const EXTENSIONS = [".md", ".mdx", ".astro"];
const root = fileURLToPath(new URL("..", import.meta.url));

const fetchAtRef = async (path) => {
  const url = `https://raw.githubusercontent.com/${APP_REPO}/${APP_REF}/${path}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`downloading ${url} failed: HTTP ${response.status}`);
  return (await response.text()).replace(/\r\n/g, "\n");
};

const reference = JSON.parse(await fetchAtRef("docs/cli-reference.json")).commands;
const versionMatch = /^__version__ = "([^"]+)"/m.exec(await fetchAtRef("src/qchem_workbench/__init__.py"));
if (!versionMatch) throw new Error("src/qchem_workbench/__init__.py has no __version__ at " + APP_REF);
const appVersion = versionMatch[1];

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (EXTENSIONS.some((e) => name.endsWith(e))) files.push(p);
  }
};
for (const dir of SCAN) walk(join(root, dir));

const lineOf = (text, offset) => text.slice(0, offset).split("\n").length;
const decode = (s) => s.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");

/** The code regions of a page: {text, line} with the line of the region's first character. */
const regions = (file, text) => {
  const found = [];
  const lines = text.split("\n");
  let fenced = false;
  lines.forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    else if (fenced) found.push({ text: line, line: i + 1, block: true });
    else if (file.endsWith(".md") || file.endsWith(".mdx")) {
      for (const m of line.matchAll(/`([^`]+)`/g)) found.push({ text: m[1], line: i + 1 });
    }
  });
  for (const m of text.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)) {
    found.push({ text: decode(m[1]), line: lineOf(text, m.index) });
  }
  return found;
};

/** Joins lines that end in a backslash, so that a wrapped command is one command. */
const logicalLines = (regionList) => {
  const out = [];
  // Fenced lines arrive one per region; join continuations across consecutive block regions.
  let pending = null;
  for (const r of regionList) {
    if (!r.block) { out.push(...r.text.split("\n").map((t, i) => ({ text: t, line: r.line + i }))); continue; }
    const continues = /\\\s*$/.test(r.text);
    const text = r.text.replace(/\\\s*$/, " ");
    if (pending) { pending.text += text; if (!continues) { out.push(pending); pending = null; } }
    else if (continues) pending = { text, line: r.line };
    else out.push({ text, line: r.line });
  }
  if (pending) out.push(pending);
  return out;
};

const problems = [];
const report = (file, line, message) => problems.push(`${relative(root, file).replaceAll("\\", "/")}:${line}: ${message}`);
let invocations = 0;

const checkInvocation = (file, line, command) => {
  // command is the text after the word qcw, up to the end of the command.
  let cleaned = command.replace(/"[^"]*"|'[^']*'/g, " ").replace(/<[^>]*>/g, " ");
  cleaned = cleaned.split(/\s(?:\|\|?|&&|;|>>?)(?:\s|$)/)[0];
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  let path = "qcw";
  let i = 0;
  while (i < tokens.length && !tokens[i].startsWith("-") && reference[`${path} ${tokens[i]}`]) {
    path += " " + tokens[i++];
  }
  const isGroup = Object.keys(reference).some((k) => k.startsWith(path + " "));
  if (isGroup && i < tokens.length && !tokens[i].startsWith("-")) {
    // A group takes only a subcommand next.
    report(file, line, `\`${path} ${tokens[i]}\` is not a command in the reference`);
    return;
  }
  const allowed = new Set([...(reference[path]?.options ?? []), "--help"]);
  for (const token of tokens.slice(i)) {
    const m = /^(--?[A-Za-z][\w-]*)(=.*)?$/.exec(token);
    if (m && !allowed.has(m[1])) report(file, line, `\`${path}\` has no option ${m[1]} in the reference`);
  }
};

for (const file of files) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  for (const { text: code, line } of logicalLines(regions(file, text))) {
    for (const m of code.matchAll(/(?<![\w./:-])qcw(?![\w.:/-])/g)) {
      invocations++;
      checkInvocation(file, line, code.slice(m.index + 3));
    }
  }
  // An app version appears after "version", "Workbench", "v", "qcw-engine:" or a chip element.
  const lines = text.split("\n");
  lines.forEach((l, i) => {
    for (const m of l.matchAll(/(?:\b[Vv]ersion |Workbench |What |\bv|qcw-engine:|class="chip">)(\d+\.\d+\.\d+)\b/g)) {
      if (m[1] !== appVersion && !PLANNED_VERSIONS.has(m[1])) {
        report(file, i + 1, `names version ${m[1]}, but ${APP_REF} is version ${appVersion}`);
      }
    }
  });
}

// Links into the app repository's files.
const APP_LINK = new RegExp(String.raw`github\.com/${APP_REPO}/(blob|tree)/([^/\s)"'>]+)/([^\s)"'>#?]+)(?:#L(\d+)(?:-L(\d+))?)?`, "g");
const lineCounts = new Map();
/** The number of lines of the app's file at APP_REF, or null when the file is not there. */
const lineCountAtRef = (path) => {
  if (!lineCounts.has(path)) {
    lineCounts.set(path, fetchAtRef(path).then((t) => t.replace(/\n$/, "").split("\n").length,
      (e) => { if (/HTTP 404/.test(e.message)) return null; throw e; }));
  }
  return lineCounts.get(path);
};
let appLinks = 0;
const pendingLinks = [];
for (const file of files) {
  const lines = readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n");
  lines.forEach((l, i) => {
    for (const [, kind, ref, path, start, end] of l.matchAll(APP_LINK)) {
      appLinks++;
      if (ref !== APP_REF && !(ref === "main" && !start)) {
        report(file, i + 1, start
          ? `links to ${path} at ${ref} with a line anchor; line-anchored links must name ${APP_REF}`
          : `links to ${path} at ${ref}; name ${APP_REF} (or main, without a line anchor)`);
        continue;
      }
      if (ref !== APP_REF || kind !== "blob") continue;
      pendingLinks.push(lineCountAtRef(path).then((count) => {
        const last = Number(end ?? start);
        if (count === null) report(file, i + 1, `links to ${path}, which ${APP_REF} does not have`);
        else if (start && (last > count || last < Number(start))) {
          report(file, i + 1, `links to ${path}#L${start}${end ? `-L${end}` : ""}, but ${path} has ${count} lines at ${APP_REF}`);
        }
      }));
    }
  });
}
await Promise.all(pendingLinks);

if (problems.length) {
  console.error(`check-docs: ${problems.length} problem(s) against the app at ${APP_REF}:`);
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log(`check-docs: ${invocations} qcw invocations in ${files.length} files match the CLI reference; versions match ${appVersion} at ${APP_REF}; ${appLinks} links into the app name ${APP_REF} or main and fit the files at ${APP_REF}.`);
