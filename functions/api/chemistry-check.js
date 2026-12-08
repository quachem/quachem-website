// Cloudflare Pages Function at POST /api/chemistry-check. The chemistry review page's form posts
// its checks here; the handler validates them, verifies the Turnstile token with
// TURNSTILE_SECRET_KEY and opens one GitHub issue with GITHUB_ISSUES_TOKEN. The logic is in
// src/review/chemistry-check.mjs, which tests/chemistry-check.test.mjs tests.
import data from "../../src/data/chemistry-checks.json";
import { checksByCode, handleSubmission } from "../../src/review/chemistry-check.mjs";

const known = checksByCode(data);

export function onRequestPost({ request, env }) {
  return handleSubmission(request, env, { fetch, known });
}
