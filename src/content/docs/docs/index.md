---
title: Docs
description: Step-by-step guides for chemists who use Quachem Workbench on their own computer or a university cluster, and documentation for developers.
---

Quachem Workbench is a simple, powerful computational chemistry application that is open source and free. The docs contain step-by-step guides for bench chemists, students, teachers and computational researchers, and pages for developers who work on the code. Each guide is a short list of steps, with a description of what the app shows after each step.

## For researchers

1. [Getting started](/docs/getting-started/): install the workbench and open it.
2. [Your first calculation](/docs/first-calculation/): optimise a molecule and read its result.
3. [Checking a structure by IR](/docs/check-a-structure-by-ir/): compare a predicted spectrum with your measured peaks.
4. [Checking a structure by NMR](/docs/check-a-structure-by-nmr/): predict chemical shifts and compare candidate structures with the shifts you measured.
5. [Ranking isomers by energy](/docs/rank-isomers/): compare the energies of several molecules in one table.
6. [UV-Vis spectra](/docs/uv-vis-spectra/): compute excited states, read the spectrum and compare it with your measured bands.
7. [Finding a transition state and a barrier](/docs/transition-states-and-barriers/): scan a bond, search for the transition state and read the barrier.
8. [Editing proteins and crystals in 3D](/docs/edit-proteins-and-crystals/): open a PDB entry or a crystal, add hydrogens, and build active sites, supercells and slabs.
9. [Computing a crystal or a slab](/docs/crystals-and-slabs/): relax a crystal and read its band gap, bands and density of states.
10. [Bulk modulus and elastic constants](/docs/bulk-modulus-and-elastic-constants/): compute how stiff a crystal is.
11. [QM/MM on a protein](/docs/qm-mm-on-a-protein/): compute one region of a protein with DFT inside the rest of the protein.
12. [Your own PySCF scripts](/docs/script-jobs/): run a PySCF script you wrote as a job, or save a finished job as a script.
13. [Writing up results](/docs/writing-up-results/): copy the methods paragraph and export a project.
14. [Remote workstations and clusters](/docs/remote-targets/): set up a cluster from its address, run jobs on a workstation over SSH or on a Slurm cluster, and [how Quachem runs on your cluster](/docs/how-quachem-runs-on-your-cluster/) with the cluster's own software.
15. [Clusters with an Open OnDemand website](/docs/open-ondemand/): sign in to your cluster's website and run jobs without SSH.
16. [The command line and AI agents](/docs/command-line-and-agents/): script jobs with `qcw` and let an AI agent submit them.
17. [Chemistry checks](/docs/chemistry-review/): every chemistry default that needs a chemist's check, and who has checked it. Chemists can answer on the [check page](/check/).

## For developers

- [Architecture](/docs/developers/architecture/): how the service, engine and interface fit together.
- [Validation](/docs/developers/validation/): how the validation suite checks the workbench against published reference data.
- [Contributing](/docs/developers/contributing/): set up the repository and run the tests.

The screenshots in these guides were taken with the demo service, which fills in placeholder values without running a calculation, and the app labels every such result. The 3D editor's screenshots show real structures. The app is being renamed from its working name, qchem-workbench, to Quachem Workbench, so some screens and commands still show the working name.
