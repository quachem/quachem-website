// The release of the app repository (quachem/quachem-workbench) that this website describes, as a
// tag, or as a commit SHA between releases. Two scripts read it:
//   - make-chemistry-review.mjs builds the chemistry review page from docs/chemist-review.md at
//     this ref;
//   - check-docs.mjs compares the docs against docs/cli-reference.json and the version in
//     src/qchem_workbench/__init__.py at this ref.
// RELEASING.md in the app repository lists the steps that set it after each release.
//
// This is the commit on main that adds docs/cli-reference.json, which the tag v0.1.0 lacks. The
// next release tag replaces it.
export const APP_REF = "85ce3bd97735a3ca2f8f22670b6b30e4171c2acb";
export const APP_REPO = "quachem/quachem-workbench";
