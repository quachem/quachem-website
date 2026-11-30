// The release of the app repository (quachem/quachem-workbench) that this website describes, as a
// tag, or as a commit SHA between releases. Two scripts read it:
//   - make-chemistry-review.mjs builds the chemistry review page from docs/chemist-review.md at
//     this ref;
//   - check-docs.mjs compares the docs against docs/cli-reference.json and the version in
//     src/qchem_workbench/__init__.py at this ref.
// RELEASING.md in the app repository lists the steps that set it after each release.
// Between releases it names a commit on main, here the merge of the corrected GMTKN55 pages.
export const APP_REF = "a5e14afce0d87897222a1282f47a2d83bdf4296f";
export const APP_REPO = "quachem/quachem-workbench";
