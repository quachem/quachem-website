// The release of the app repository (quachem/quachem-workbench) that this website describes, as a
// tag, or as a commit SHA between releases. Two scripts read it:
//   - make-chemistry-review.mjs builds the chemistry review page from docs/chemist-review.md at
//     this ref;
//   - check-docs.mjs compares the docs against docs/cli-reference.json and the version in
//     src/qchem_workbench/__init__.py at this ref.
// RELEASING.md in the app repository lists the steps that set it after each release.
//
// This is the commit on main that merges the first workstation validation run. The tag v0.1.0
// lacks docs/cli-reference.json, so the ref stays a commit until the next release tag replaces it.
export const APP_REF = "14e46b47bac174246b3249e2a81c6a3c60ab7c0d";
export const APP_REPO = "quachem/quachem-workbench";
