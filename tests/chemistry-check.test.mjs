// Tests for src/review/chemistry-check.mjs: what the chemistry review form may send, the GitHub
// issue it becomes, and the request handler behind the Pages Function. The handler runs with a
// fake fetch, so no test reaches Turnstile or GitHub.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checksByCode, handleSubmission, issueBody, issueTitle, validateSubmission } from "../src/review/chemistry-check.mjs";

const known = checksByCode({
  groups: [
    { title: "Methods", items: [{ code: "A1", label: "Default method", now: "r2SCAN-3c", check: "Is it sensible?" }] },
    { title: "Numerical settings", items: [
      { code: "B3", label: "SCF convergence", now: "1e-9", check: "Is it tight enough?" },
      { code: "D2", label: "Thermochemistry model", now: "RRHO", check: "Is RRHO right?" },
    ] },
  ],
});
const one = { checks: [{ code: "A1", answer: "looks-right", comment: "", reference: "" }], name: "Ada Chemist", affiliation: "", token: "tok" };
const env = { TURNSTILE_SECRET_KEY: "secret", GITHUB_ISSUES_TOKEN: "ghtoken" };
const post = (body) => new Request("https://quachem.org/api/chemistry-check", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { "cf-connecting-ip": "203.0.113.5" } });

/** A fake fetch that answers Turnstile with `turnstile` and GitHub with `github`, and records calls. */
function fakeFetch({ turnstile = { success: true }, github = { status: 201, body: { html_url: "https://github.com/quachem/quachem-workbench/issues/99", number: 99 } } } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    if (url.startsWith("https://challenges.cloudflare.com/")) return Response.json(turnstile);
    return Response.json(github.body, { status: github.status });
  };
  return { fetch, calls };
}

test("a submission with one check, an answer and a name is valid", () => {
  assert.deepEqual(validateSubmission(one, known), {
    ok: true,
    value: { checks: [{ code: "A1", answer: "looks-right", comment: "", reference: "" }], name: "Ada Chemist", affiliation: "", token: "tok" },
  });
});

test("an unknown item code is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, checks: [{ code: "Z9", answer: "change" }] }, known), { ok: false, error: 'There is no check called "Z9".' });
});

test("an answer outside the three choices is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, checks: [{ code: "A1", answer: "maybe" }] }, known), { ok: false, error: "Choose an answer for check A1." });
});

test("a missing name is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, name: "   " }, known), { ok: false, error: "Give your name." });
});

test("no checks at all is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, checks: [] }, known), { ok: false, error: "Add at least one check." });
});

test("51 checks are rejected", () => {
  const checks = Array.from({ length: 51 }, () => ({ code: "A1", answer: "change" }));
  assert.deepEqual(validateSubmission({ ...one, checks }, known), { ok: false, error: "Send at most 50 checks at a time." });
});

test("the same check twice is rejected", () => {
  const checks = [{ code: "A1", answer: "change" }, { code: "A1", answer: "looks-right" }];
  assert.deepEqual(validateSubmission({ ...one, checks }, known), { ok: false, error: "Check A1 appears twice." });
});

test("a comment of 4001 characters is rejected", () => {
  const checks = [{ code: "A1", answer: "change", comment: "x".repeat(4001) }];
  assert.deepEqual(validateSubmission({ ...one, checks }, known), { ok: false, error: "The comment on check A1 is longer than 4000 characters." });
});

test("a name of 101 characters is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, name: "n".repeat(101) }, known), { ok: false, error: "Your name is longer than 100 characters." });
});

test("a missing Turnstile token is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, token: "" }, known), { ok: false, error: "The spam check is missing. Wait for it to finish, then send again." });
});

test("a comment that is not text is rejected", () => {
  assert.deepEqual(validateSubmission({ ...one, checks: [{ code: "A1", answer: "change", comment: 5 }] }, known), { ok: false, error: "The comment and reference of check A1 must be text." });
});

test("a single check's issue title names its code and label", () => {
  assert.equal(issueTitle([{ code: "A1" }], known), "Chemistry check: A1 Default method");
});

test("several checks' issue title counts them and lists their codes", () => {
  assert.equal(issueTitle([{ code: "A1" }, { code: "B3" }, { code: "D2" }], known), "Chemistry check: 3 checks (A1, B3, D2)");
});

test("the issue body follows the issue form's sections", () => {
  const body = issueBody({
    checks: [{ code: "A1", answer: "change", comment: "Use def2-QZVP for single points.", reference: "doi:10.1/x" }],
    name: "Ada Chemist",
    affiliation: "Chemistry, Example University",
  }, known);
  assert.equal(body, [
    "Sent from the chemistry review page on quachem.org.",
    "",
    "---",
    "",
    "### Question\n\nA1. Default method\n\n### Your answer\n\nI would change it\n\n### Comment\n\nUse def2-QZVP for single points.\n\n### Reference\n\ndoi:10.1/x",
    "",
    "---",
    "",
    "### Your name\n\nAda Chemist\n\n### Your department or institution\n\nChemistry, Example University",
    "",
  ].join("\n"));
});

test("empty optional fields read _No response_ in the issue body", () => {
  const body = issueBody({ checks: [{ code: "B3", answer: "not-sure", comment: "", reference: "" }], name: "Ada", affiliation: "" }, known);
  assert.match(body, /### Your answer\n\nNot sure, but I have a comment\n\n### Comment\n\n_No response_\n\n### Reference\n\n_No response_/);
  assert.match(body, /### Your department or institution\n\n_No response_\n$/);
});

test("an @mention in a comment is written so that it notifies nobody", () => {
  const body = issueBody({ checks: [{ code: "A1", answer: "change", comment: "ask @someone", reference: "" }], name: "Ada", affiliation: "" }, known);
  assert.match(body, /ask &#64;someone/);
});

test("the handler opens one labelled issue and returns its address", async () => {
  const { fetch, calls } = fakeFetch();
  const response = await handleSubmission(post(one), env, { fetch, known });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, url: "https://github.com/quachem/quachem-workbench/issues/99", number: 99 });
  assert.equal(calls.length, 2);
  assert.equal(calls[1].url, "https://api.github.com/repos/quachem/quachem-workbench/issues");
  assert.equal(calls[1].init.headers.authorization, "Bearer ghtoken");
  const sent = JSON.parse(calls[1].init.body);
  assert.equal(sent.title, "Chemistry check: A1 Default method");
  assert.deepEqual(sent.labels, ["chemistry review"]);
});

test("the handler sends the token, the secret and the visitor's address to Turnstile", async () => {
  const { fetch, calls } = fakeFetch();
  await handleSubmission(post(one), env, { fetch, known });
  const form = calls[0].init.body;
  assert.deepEqual([form.get("secret"), form.get("response"), form.get("remoteip")], ["secret", "tok", "203.0.113.5"]);
});

test("an email address posted with the form does not reach the issue", async () => {
  const { fetch, calls } = fakeFetch();
  await handleSubmission(post({ ...one, email: "ada@example.org" }), env, { fetch, known });
  assert.doesNotMatch(calls[1].init.body, /ada@example\.org|example\.org/);
});

test("a failed Turnstile check returns 403 and opens no issue", async () => {
  const { fetch, calls } = fakeFetch({ turnstile: { success: false } });
  const response = await handleSubmission(post(one), env, { fetch, known });
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { ok: false, error: "The spam check failed. Reload the page and try again." });
  assert.equal(calls.length, 1);
});

test("an invalid submission returns 400 without calling Turnstile", async () => {
  const { fetch, calls } = fakeFetch();
  const response = await handleSubmission(post({ ...one, name: "" }), env, { fetch, known });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { ok: false, error: "Give your name." });
  assert.equal(calls.length, 0);
});

test("a body that is not JSON returns 400", async () => {
  const { fetch } = fakeFetch();
  const response = await handleSubmission(post("not json"), env, { fetch, known });
  assert.deepEqual([response.status, await response.json()], [400, { ok: false, error: "The request was not valid JSON." }]);
});

test("a GitHub error returns 502 with its status", async () => {
  const { fetch } = fakeFetch({ github: { status: 403, body: { message: "Resource not accessible" } } });
  const response = await handleSubmission(post(one), env, { fetch, known });
  assert.deepEqual([response.status, await response.json()], [502, { ok: false, error: "GitHub did not accept the issue (HTTP 403)." }]);
});

test("missing secrets return 500 and call nothing", async () => {
  const { fetch, calls } = fakeFetch();
  const response = await handleSubmission(post(one), {}, { fetch, known });
  assert.deepEqual([response.status, await response.json()], [500, { ok: false, error: "The form is not set up on this server yet." }]);
  assert.equal(calls.length, 0);
});
