// Safety net for small look/layout edits made from Adorable: `npm run check-ui`.
// Exit code 1 if there is an error; warnings don't fail. Explains every problem in plain words.
//
// 1. Only files Adorable may edit were changed (git status).
// 2. src/app/globals.css: braces balanced, no rule nested in another rule (a forgotten `}` silently
//    swallows the rest of the file), no raw colors outside the `:root` token blocks.
// 3. The running preview (PREVIEW_URL, default http://localhost:4173) renders the home page, every project
//    page and the 404 page. A broken .tsx or .css file makes `next dev` answer 500 with the error message.

import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";

const CSS = "src/app/globals.css";
const PREVIEW_URL = (process.env.PREVIEW_URL ?? "http://localhost:4173").replace(/\/$/, "");

const errors = [];
const warnings = [];
const error = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// --- 1. Changed files ------------------------------------------------------------------------------

// Keep in sync with "Files you may edit" in .adorable/AGENTS.md.
const ALLOWED = [
  /^src\/content\/projets\/[^/]+\.json$/,
  /^public\/(projets|documents|images)\//,
  /^src\/lib\/(site|projects)\.ts$/,
  /^src\/app\/globals\.css$/,
  /^src\/app\/page\.tsx$/,
  /^src\/app\/not-found\.tsx$/,
  /^src\/app\/projets\/\[slug\]\/page\.tsx$/,
  /^src\/components\/SiteChrome\.tsx$/,
];

try {
  const status = execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" });
  for (const line of status.split("\n").filter(Boolean)) {
    const file = line.slice(3).replace(/^"|"$/g, "").split(" -> ").pop();
    if (!ALLOWED.some((re) => re.test(file))) {
      error(file, "this file must not be edited. Undo your changes to it, then send the request to Tâm.");
    }
  }
} catch {
  warn("git", "could not list the changed files (not a Git repository?), skipped.");
}

// --- 2. globals.css --------------------------------------------------------------------------------

// Raw colors allowed outside the tokens: translucent white on the blue bands, black behind videos.
const ALLOWED_RAW = [/^rgba\(255, ?255, ?255, ?[\d.]+\)$/, /^#000$/];
const RAW_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|lch)\([^)]*\)/gi;

const css = await readFile(CSS, "utf8");
const lineAt = (i) => css.slice(0, i).split("\n").length;
// Blank comments and strings (keeping their length, so positions stay right) before counting braces.
const code = css.replace(/\/\*[\s\S]*?(\*\/|$)|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (m) => m.replace(/[^\n]/g, " "));

const stack = []; // { prelude, line }
const unclosed = new Set(); // lines of rules already reported as never closed
let start = 0; // where the current prelude / declaration starts

/** Checks the declaration between `start` and `end`. */
function declaration(end) {
  const decl = code.slice(start, end);
  if (!decl.trim()) return;
  if (!stack.length) return error(`${CSS}:${lineAt(end)}`, "a declaration outside any `{ … }` rule.");
  if (stack.some((s) => s.prelude === ":root") || decl.includes("url(")) return;
  for (const m of decl.matchAll(RAW_COLOR)) {
    if (ALLOWED_RAW.some((re) => re.test(m[0]))) continue;
    error(
      `${CSS}:${lineAt(start + m.index)}`,
      `raw color \`${m[0]}\`. Use a color token instead, e.g. var(--ink), var(--lime), var(--lime-pale), var(--keyword), var(--muted).`,
    );
  }
}

for (let i = 0; i < code.length; i++) {
  const c = code[i];
  if (c === "{") {
    const prelude = code.slice(start, i).trim().replace(/\s+/g, " ");
    // The site's CSS has no nesting: a rule inside a rule (not inside @media…) means a `}` is missing.
    const parentRule = stack.findLast((s) => !s.prelude.startsWith("@"));
    if (parentRule && !unclosed.has(parentRule.line)) {
      unclosed.add(parentRule.line);
      error(
        `${CSS}:${parentRule.line}`,
        `"${parentRule.prelude}" is never closed: \`${prelude}\` (line ${lineAt(i)}) ends up inside it. Add the missing \`}\`.`,
      );
    }
    stack.push({ prelude, line: lineAt(i) });
    start = i + 1;
  } else if (c === "}") {
    declaration(i);
    if (!stack.pop()) error(`${CSS}:${lineAt(i)}`, "this `}` closes nothing. Remove it.");
    start = i + 1;
  } else if (c === ";") {
    declaration(i);
    start = i + 1;
  }
}
for (const s of stack.filter((s) => !unclosed.has(s.line))) error(`${CSS}:${s.line}`, `"${s.prelude}" is never closed. Add the missing \`}\`.`);

// --- 3. Preview ------------------------------------------------------------------------------------

const slugs = (await readdir("src/content/projets")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const pages = [
  ["/", 200],
  ...slugs.map((s) => [`/projets/${s}`, 200]),
  ["/page-qui-n-existe-pas", 404],
];

/** The error message `next dev` puts in its 500 page, shortened. */
function devError(html) {
  const m = html.match(/"message":"((?:\\.|[^"\\])*)"/);
  if (!m) return "";
  const text = JSON.parse(`"${m[1]}"`);
  return `\n    ${text.split("\n").slice(0, 8).join("\n    ")}`;
}

let reachable = true;
try {
  await fetch(`${PREVIEW_URL}/`, { signal: AbortSignal.timeout(90_000) });
} catch {
  reachable = false;
  warn(PREVIEW_URL, "the preview is not running, pages not checked.");
}
if (reachable) {
  // One broken file breaks every page with the same message: report each message once.
  const failures = new Map(); // problem → pages
  for (const [page, expected] of pages) {
    let problem = null;
    try {
      const res = await fetch(`${PREVIEW_URL}${page}`, { signal: AbortSignal.timeout(90_000) });
      if (res.status !== expected) problem = `answers ${res.status} instead of ${expected}.${devError(await res.text())}`;
    } catch (e) {
      problem = `did not answer (${e.message}).`;
    }
    if (problem) failures.set(problem, [...(failures.get(problem) ?? []), page]);
  }
  for (const [problem, failed] of failures) {
    const where = failed.length > 3 ? `${failed.slice(0, 2).join(", ")} and ${failed.length - 2} other pages` : failed.join(", ");
    error(`page ${where}`, problem);
  }
}

// --- Report ----------------------------------------------------------------------------------------

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`ERROR  ${e}`);
console.log(
  `\n${errors.length} error${errors.length === 1 ? "" : "s"}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"}` +
    (reachable ? ` (${pages.length} pages checked)` : ""),
);
process.exit(errors.length ? 1 : 0);
