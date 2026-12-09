// The parts of a chemistry review submission that need no network: the allowed answers and limits
// (shared with the page's form script), validation of what the form posts, the GitHub issue's
// title and body, and the request handler that the Cloudflare Pages Function
// functions/api/chemistry-check.js wraps. tests/chemistry-check.test.mjs tests them.
// The handler takes fetch as an argument, so the tests can run it without the network.

/** The answers a reviewer can give. `label` is the form's wording; `issue` is the issue form's. */
export const ANSWERS = [
  { value: "looks-right", label: "Looks right", issue: "It looks right" },
  { value: "change", label: "I would change it", issue: "I would change it" },
  { value: "not-sure", label: "Not sure", issue: "Not sure, but I have a comment" },
];

export const LIMITS = {
  checks: 50,
  comment: 4000,
  reference: 500,
  name: 100,
  affiliation: 200,
  token: 2048,
  requestBytes: 300_000,
};

export const REPO = "quachem/quachem-workbench";
export const LABEL = "chemistry review";
export const REVIEW_EMAIL = "review@quachem.org";

/** Maps each item code to its { code, label, now, check } from the generated checks data. */
export function checksByCode(data) {
  const map = new Map();
  for (const group of data.groups) {
    for (const item of group.items) map.set(item.code, { code: item.code, label: item.label, now: item.now, check: item.check });
  }
  return map;
}

const text = (value) => (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : value == null ? "" : null);

/**
 * Checks a posted submission. Returns { ok: true, value } with trimmed strings, or
 * { ok: false, error } with a message the form can show.
 */
export function validateSubmission(body, known) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "The request was not a JSON object." };
  const { checks } = body;
  if (!Array.isArray(checks) || checks.length === 0) return { ok: false, error: "Add at least one check." };
  if (checks.length > LIMITS.checks) return { ok: false, error: `Send at most ${LIMITS.checks} checks at a time.` };
  const seen = new Set();
  const clean = [];
  for (const check of checks) {
    if (!check || typeof check !== "object") return { ok: false, error: "A check was not an object." };
    const code = text(check.code);
    if (!code || !known.has(code)) return { ok: false, error: `There is no check called "${String(check.code).slice(0, 20)}".` };
    if (seen.has(code)) return { ok: false, error: `Check ${code} appears twice.` };
    seen.add(code);
    if (!ANSWERS.some((a) => a.value === check.answer)) return { ok: false, error: `Choose an answer for check ${code}.` };
    const comment = text(check.comment);
    const reference = text(check.reference);
    if (comment === null || reference === null) return { ok: false, error: `The comment and reference of check ${code} must be text.` };
    if (comment.length > LIMITS.comment) return { ok: false, error: `The comment on check ${code} is longer than ${LIMITS.comment} characters.` };
    if (reference.length > LIMITS.reference) return { ok: false, error: `The reference on check ${code} is longer than ${LIMITS.reference} characters.` };
    clean.push({ code, answer: check.answer, comment, reference });
  }
  const name = text(body.name);
  const affiliation = text(body.affiliation);
  if (!name) return { ok: false, error: "Give your name." };
  if (name.length > LIMITS.name) return { ok: false, error: `Your name is longer than ${LIMITS.name} characters.` };
  if (affiliation === null) return { ok: false, error: "The department or institution must be text." };
  if (affiliation.length > LIMITS.affiliation) return { ok: false, error: `The department or institution is longer than ${LIMITS.affiliation} characters.` };
  const token = text(body.token);
  if (!token || token.length > LIMITS.token) return { ok: false, error: "The spam check is missing. Wait for it to finish, then send again." };
  return {
    ok: true,
    value: { checks: clean, name: name.replace(/\s+/g, " "), affiliation: affiliation.replace(/\s+/g, " "), token },
  };
}

/** "Chemistry check: A1 Default method", or "Chemistry check: 3 checks (A1, B3, D2)". */
export function issueTitle(checks, known) {
  if (checks.length === 1) return `Chemistry check: ${checks[0].code} ${known.get(checks[0].code).label}`;
  return `Chemistry check: ${checks.length} checks (${checks.map((c) => c.code).join(", ")})`;
}

// Stops "@name" in reviewers' text from notifying a GitHub user: the HTML entity shows "@" but
// GitHub does not read it as a mention.
const quiet = (s) => s.replace(/@/g, "&#64;");
const orNone = (s) => (s ? quiet(s) : "_No response_");

/**
 * The issue body, laid out like the chemistry review issue form: per check, its question,
 * answer, comment and reference; then the reviewer's name and department or institution.
 */
export function issueBody({ checks, name, affiliation }, known) {
  const sections = checks.map((c) => {
    const item = known.get(c.code);
    return [
      `### Question\n\n${c.code}. ${item.label}`,
      `### Your answer\n\n${ANSWERS.find((a) => a.value === c.answer).issue}`,
      `### Comment\n\n${orNone(c.comment)}`,
      `### Reference\n\n${orNone(c.reference)}`,
    ].join("\n\n");
  });
  return [
    "Sent from the chemistry review page on quachem.org.",
    ...sections,
    [`### Your name\n\n${quiet(name)}`, `### Your department or institution\n\n${orNone(affiliation)}`].join("\n\n"),
  ].join("\n\n---\n\n") + "\n";
}

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/**
 * Handles one POST from the form: reads and validates the JSON, verifies the Turnstile token,
 * and opens the GitHub issue. Returns { ok: true, url } or { ok: false, error }.
 * env needs TURNSTILE_SECRET_KEY and GITHUB_ISSUES_TOKEN.
 */
export async function handleSubmission(request, env, { fetch, known }) {
  if (!env.TURNSTILE_SECRET_KEY || !env.GITHUB_ISSUES_TOKEN) {
    return json(500, { ok: false, error: "The form is not set up on this server yet." });
  }
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > LIMITS.requestBytes) return json(413, { ok: false, error: "The request is too large." });
  let raw;
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, error: "The request could not be read." });
  }
  if (raw.length > LIMITS.requestBytes) return json(413, { ok: false, error: "The request is too large." });
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "The request was not valid JSON." });
  }
  const result = validateSubmission(body, known);
  if (!result.ok) return json(400, result);
  const submission = result.value;

  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET_KEY);
  form.append("response", submission.token);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) form.append("remoteip", ip);
  let verified = false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    verified = response.ok && (await response.json()).success === true;
  } catch {
    return json(502, { ok: false, error: "The spam check could not be reached. Try again in a minute." });
  }
  if (!verified) return json(403, { ok: false, error: "The spam check failed. Reload the page and try again." });

  let issue;
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.GITHUB_ISSUES_TOKEN}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "quachem-website",
        "content-type": "application/json",
      },
      body: JSON.stringify({ title: issueTitle(submission.checks, known), body: issueBody(submission, known), labels: [LABEL] }),
    });
    if (response.status !== 201) return json(502, { ok: false, error: `GitHub did not accept the issue (HTTP ${response.status}).` });
    issue = await response.json();
  } catch {
    return json(502, { ok: false, error: "GitHub could not be reached." });
  }
  return json(200, { ok: true, url: issue.html_url, number: issue.number });
}
