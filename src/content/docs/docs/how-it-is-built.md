---
title: How Quachem is built
description: Who builds Quachem Workbench, how an AI coding assistant is used in its development, and how the project checks that the software and its numbers are right.
---

Quachem Workbench is developed by a software developer who directs the project, with an AI coding assistant (Claude Code) writing most of the code. This page explains what that means for the results you get from the workbench and how you can check them.

## Where the chemistry comes from

The energies, gradients, frequencies and spectra come from established open-source libraries that chemists have developed and published over many years:

- [PySCF](https://pyscf.org/) and [GPU4PySCF](https://github.com/pyscf/gpu4pyscf) compute the energies, gradients and frequencies, on the CPU or on an NVIDIA GPU.
- [Libxc](https://libxc.gitlab.io/) evaluates the density functionals.
- [geomeTRIC](https://github.com/leeping/geomeTRIC) optimises the geometries.
- [OpenMM](https://openmm.org/) computes the classical part of a QM/MM energy with the Amber force fields.
- [RDKit](https://www.rdkit.org/) reads SMILES strings and structure files and builds the starting 3D structures.

The workbench's own code takes your molecule and settings, writes the job, runs it on your computer, a workstation or a Slurm cluster, reads the results back and shows them. It also does some arithmetic on those results. It adds the quantum and classical parts of a QM/MM energy and sets the charges at the boundary, converts shieldings to chemical shifts, and works out reaction barriers and rates. It records every setting the job used, with the program versions, in the job's provenance, so you or a reviewer can repeat the calculation without the workbench.

## How the code is written and checked

The developer decides what the workbench does and how it works, writes the specification, and uses the app by hand to find what is wrong or unclear. An AI coding assistant writes the code from a written plan, one task at a time, and records its routine technical choices in the decision record. A separate AI review checks each task against the plan, and the fixes go through review again. The developer settles the choices that are real trade-offs, in the design, the interface or the architecture. Chemistry defaults stay provisional until a chemist reviews them.

The project follows these rules, which are written in its [principles](https://github.com/quachem/quachem-workbench/blob/main/docs/principles.md), with each decision and its source in the [decision record](https://github.com/quachem/quachem-workbench/blob/main/docs/decisions.md):

- **A capability is stated only after a test or benchmark shows it,** and the claim names that test or benchmark. The [roadmap](/roadmap/#now) lists what has been tested and how.
- **Tests check what looking cannot:** numerical results, data handling, job state and security. Every pull request runs the test suites on Linux and Windows, and the project runs them on a Mac before each merge. Each one also runs the cluster code against a Slurm cluster in containers, and a change is merged only when they pass.
- **The engine tests run on real GPUs.** On an RTX 3070 and on an A100, the GPU energies of water matched the CPU energies to 7.4e-12 hartree or better for LDA, PBE, B3LYP, PBE0 and r2SCAN, and to 6.1e-9 hartree for ωB97X-V.
- **Every chemistry default is provisional** until a chemist has reviewed it. Each default records its source, and the [list of chemistry checks](/docs/chemistry-review/) gives each one with who has checked it. Chemists can confirm or correct them on the [check page](/check/).
- **Validation is a deliverable.** The validation suite compares the workbench's energies with the GMTKN55 benchmark and its frequencies with the NIST gas-phase fundamentals. The [validation results](/docs/validation-results/) page gives the numbers of the first full run, with the engine image of every job, and the [validation page](/docs/developers/validation/) describes the method.

## How you can check it

- Every result shows its provenance, and the methods paragraph names the programs, versions and settings, so you can repeat a calculation in PySCF directly.
- The source code, the tests, the decision record and the evidence for each claim are public on [GitHub](https://github.com/quachem/quachem-workbench).
- If you find a wrong number, a wrong default or a claim the evidence does not support, please open a [chemistry review issue](https://github.com/quachem/quachem-workbench/issues/new/choose) or a bug report. The project especially needs computational chemists to review the defaults.
