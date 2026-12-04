// Links to the repository and its issue forms, shared by the landing page, the roadmap page and the validation page.
export const GH = "https://github.com/quachem/quachem-workbench";
export const tree = (p: string) => `${GH}/tree/main/${p}`;
export const blob = (p: string) => `${GH}/blob/main/${p}`;
export const CHEMISTRY_ISSUE = `${GH}/issues/new?template=chemistry-review.yml`;
export const BUG_REPORT = `${GH}/issues/new?template=bug-report.yml`;
