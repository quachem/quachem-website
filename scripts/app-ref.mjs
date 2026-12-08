// The release of the app repository (quachem/quachem-workbench) that this website describes, as a
// tag, or as a commit SHA between releases. Two scripts read it:
//   - make-chemistry-review.mjs builds the chemistry review page from docs/chemist-review.md at
//     this ref;
//   - check-docs.mjs compares the docs against docs/cli-reference.json and the version in
//     src/qchem_workbench/__init__.py at this ref, and requires every link into the app's files
//     to name this ref (or main, without a line anchor).
// RELEASING.md in the app repository lists the steps that set it after each release.
export const APP_REF = "66ae762f1cefcc929dfbf2b0572cd5288016c197";
export const APP_REPO = "quachem/quachem-workbench";
