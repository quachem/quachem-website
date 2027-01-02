---
title: Validation results
description: Validation results for GMTKN55 reaction energies and barrier heights, cations and heavier elements, CPU and GPU agreement, and vibrational frequencies against the NIST Shimanouchi tables.
---

The project ran the validation suite's workstation profile from 27 to 28 November 2026 on one NVIDIA GeForce RTX 3070 (8 GB) under Windows 11, with the engine in Docker under WSL2. This page gives the headline numbers and says what each one means. Later runs added [cations and heavier elements](#cations-and-heavier-elements) and [barrier heights](#barrier-heights), which have their own evidence. Every other value on this page comes from the suite's own reports on the first run, which are in the [evidence folder on GitHub](https://github.com/quachem/quachem-workbench/tree/main/docs/evidence/2026-11-28-validation-workstation) together with the results files, the engine image of every job and the commands. The [validation page](/docs/developers/validation/) describes how the suite works. UV-Vis spectra have [their own report](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-31-uv-vis-validation/README.md). NMR shifts, transition-state searches, QM/MM and periodic DFT are unvalidated; the [validation status](https://github.com/quachem/quachem-workbench/blob/main/docs/validation-status.md) lists what is planned for each.

## What the first run covered

The suite ran every job through the workbench service, as a researcher's job runs. The engine was PySCF 2.15.1 with GPU4PySCF 1.9.2.

- Methods: r²SCAN-3c (def2-mTZVPP), ωB97X-3c (vDZP), and B3LYP-D3(BJ), PBE0-D3(BJ), ωB97X-V and Hartree-Fock with def2-TZVP. PBE0-D3(BJ)/def2-QZVP was run for one subset, to reproduce published results.
- Jobs: 1601 in the full run. Tier A0 was then run again in full (111 jobs) on an engine image that carries a fix for a PySCF bug the run found (see below).
- Each results file records one engine image, and the evidence folder lists the image digest of every job. The suite computed tiers A1, B and C on image `sha256:8bf3b058…04c5` and tier A0 on the patched image `sha256:66155f1f…d07`.
- Every tolerance on this page is provisional until a chemist has reviewed it.

## GMTKN55 reaction energies (tier B)

Each number is the mean absolute deviation (MAD) of the workbench's reaction energies from the GMTKN55 reference values, in kcal/mol, computed at the GMTKN55 geometries (Goerigk et al., Phys. Chem. Chem. Phys. 2017, 19, 32184). It tells you how far to trust an energy difference of that kind, such as the gap between two isomers or two conformers, from that method. The last column pools every reaction the method ran, with the number of reactions in brackets. It is a plain mean over reactions and differs from the weighted WTMAD-2 of the GMTKN55 paper.

| Method | ISO34 | TAUT15 | ACONF | SCONF | BUT14DIOL | Amino20x4 | All reactions |
|---|---|---|---|---|---|---|---|
| r²SCAN-3c | 1.38 | 1.31 | 0.07 | 0.34 | 0.18 | 0.20 | 0.45 (225) |
| ωB97X-3c | 1.10 | 0.91 | 0.15 | 0.20 | 0.22 | 0.29 | 0.42 (225) |
| B3LYP-D3(BJ)/def2-TZVP | 1.95 | 1.25 | 0.07 | 0.66 | 0.68 | not run | 0.97 (145) |
| PBE0-D3(BJ)/def2-TZVP | 1.55 | 1.20 | 0.04 | 0.61 | 0.53 | not run | 0.80 (145) |
| ωB97X-V/def2-TZVP | 1.38 | 1.08 | 0.03 | 0.34 | 0.38 | not run | 0.65 (145) |
| Hartree-Fock/def2-TZVP | 2.70 | 1.87 | 1.50 | 2.99 | 1.29 | not run | 1.90 (145) |
| PBE0-D3(BJ)/def2-QZVP | not run | not run | 0.06 | not run | not run | not run | 0.06 (15) |

The subsets have 34 (ISO34), 15 (TAUT15), 15 (ACONF), 17 (SCONF), 64 (BUT14DIOL) and 80 (Amino20x4) reactions. The workstation profile runs Amino20x4, whose molecules have up to 36 atoms, only with the two 3c methods. The report also gives the mean deviation, the root-mean-square deviation and the largest deviation for every subset.

## Published GMTKN55 results (tier A1)

Here the workbench repeats calculations that the GMTKN55 authors published, with the same method, basis set and geometry, and should match the published value of each reaction to 0.10 kcal/mol and the published MAD of each subset to 0.02 kcal/mol. A match shows that the workbench sets up and runs the method as its authors did.

| Method | Subset | Reactions within 0.10 kcal/mol | Published MAD (kcal/mol) | Workbench MAD (kcal/mol) | Result |
|---|---|---|---|---|---|
| r²SCAN-3c | ISO34 | 34 of 34 | 1.37 | 1.38 | pass |
| r²SCAN-3c | TAUT15 | 15 of 15 | 1.32 | 1.31 | pass |
| r²SCAN-3c | ACONF | 15 of 15 | 0.07 | 0.07 | pass |
| r²SCAN-3c | SCONF | 17 of 17 | 0.35 | 0.34 | pass |
| r²SCAN-3c | BUT14DIOL | 64 of 64 | 0.17 | 0.18 | pass |
| r²SCAN-3c | Amino20x4 | 80 of 80 | 0.20 | 0.20 | pass |
| PBE0-D3(BJ)/def2-QZVP | ACONF | 15 of 15 | 0.06 | 0.06 | pass |

The run found two errors on the GMTKN55 r²SCAN-3c results pages: the ACONF page's reference column held r²SCAN-3c's own values, and the Amino20x4 page printed −0.92 kcal/mol for reaction 1 where its summary rows implied a value near zero. The GMTKN55 maintainers corrected both pages on 30 November 2026 after the project's report, and the table above is scored against the corrected pages ([rescored report](https://github.com/quachem/quachem-workbench/tree/main/docs/evidence/2026-11-28-validation-workstation/a1-rescored-2026-11-30)).

## CPU against GPU (tier A0)

The workbench can run a job on the CPU with PySCF or on the GPU with GPU4PySCF. Tier A0 runs the same job both ways for ten small molecules (water to acetonitrile) and compares the results. Agreement shows that a researcher gets the same answer on either device. The tolerances are 1e-6 hartree for the energy, 1e-5 hartree/bohr for the gradient and 0.5 cm⁻¹ for each harmonic frequency.

| Method | Task | Within tolerance | Largest energy difference (hartree) | Largest gradient difference (hartree/bohr) | Largest frequency difference (cm⁻¹) |
|---|---|---|---|---|---|
| B3LYP-D3(BJ)/def2-TZVP | frequencies | 7 of 10 | 3.1e-11 | 4.7e-6 | 1.150 |
| PBE0-D3(BJ)/def2-TZVP | frequencies | 8 of 10 | 9.7e-12 | 3.5e-6 | 0.992 |
| ωB97X-3c | frequencies | 8 of 10 | 2.0e-11 | 7.2e-7 | 1.074 |
| ωB97X-V/def2-TZVP | single point | 10 of 10 | 2.1e-8 | not compared | not compared |
| Hartree-Fock/def2-TZVP | frequencies | 10 of 10 | 1.6e-11 | 4.0e-7 | 0.009 |

Every energy and gradient is inside its tolerance, and each job outside the tolerance differs only in its frequencies. The open findings below list the seven frequency differences above 0.5 cm⁻¹. r²SCAN-3c is not compared, because GPU4PySCF 1.9.2 does not run it on the GPU, and the workbench runs r²SCAN-3c jobs on the CPU.

The suite also compares the workbench with reference energies from the Psi4 test suite (Smith et al., J. Chem. Phys. 2020, 152, 184108). All 11 cases pass. The Hartree-Fock energies agree to 7.7e-10 hartree, the B3LYP energy to 2.1e-7 hartree, the PBE0 energy to 6.6e-9 hartree and the nuclear repulsion energies to 2.6e-10 hartree, against tolerances of 1e-6, 5e-5, 5e-5 and 1e-8 hartree.

## Frequencies against experiment (tier C)

The suite optimises 22 small molecules with each method, computes their harmonic frequencies, and compares them with the gas-phase fundamentals in T. Shimanouchi, *Tables of Molecular Vibrational Frequencies*, Consolidated Volume I, NSRDS-NBS 39 (National Bureau of Standards, 1972). Harmonic frequencies come out higher than measured fundamentals, so researchers multiply them by a scale factor. The suite fits that factor for each method over 158 fundamentals, by least squares on the scaled frequencies (Scott and Radom, J. Phys. Chem. 1996, 100, 16502). The RMS after scaling is the typical error in cm⁻¹ that remains once you apply the fitted factor.

| Method | Fitted factor | Published factor | RMS after scaling (cm⁻¹) | MAD unscaled (cm⁻¹) | MAD scaled (cm⁻¹) |
|---|---|---|---|---|---|
| r²SCAN-3c/def2-mTZVPP | 0.9670 | 0.9688 | 32.5 | 59.1 | 24.1 |
| ωB97X-3c/vDZP | 0.9374 | none found | 34.7 | 112.2 | 27.0 |
| B3LYP-D3(BJ)/def2-TZVP | 0.9665 | 0.9671 | 29.3 | 60.3 | 20.3 |
| PBE0-D3(BJ)/def2-TZVP | 0.9595 | 0.9591 | 32.8 | 71.6 | 24.7 |
| ωB97X-V/def2-TZVP | 0.9565 | none found | 31.7 | 78.6 | 23.5 |
| Hartree-Fock/def2-TZVP | 0.9117 | none found | 42.1 | 178.9 | 31.1 |

The published factors are those of Tikhonov et al. (ChemPhysChem 2024, 25, e202400547, Table 1), who fitted them against a different set of experimental fundamentals. The three fitted factors that have a published counterpart agree with those factors to 0.002 or better. The report also gives a relative factor for each method, which minimises the squared relative error, and compares dipole moments and geometries with NIST CCCBDB. Every fitted factor is provisional until a chemist has reviewed it, and the app does not use these fitted factors yet.

## Cations and heavier elements

From 31 December 2026 to 1 January 2027, the project compared seven levels of theory with two more GMTKN55 subsets: PA26 (26 proton affinities, whose products are cations of charge +1) and HEAVY28 (28 weak interactions between hydrides of lead, bismuth, antimony and tellurium, and with small molecules such as HBr and HI). The 630 single points ran on CPUs of a university cluster with PySCF 2.15.1 ([evidence](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-31-coverage/README.md)).

Mean absolute deviations from the reference values, in kcal/mol:

| Method | PA26 | HEAVY28 |
|---|---|---|
| r²SCAN-3c | 1.92 | 0.28 |
| ωB97X-3c | 2.42 | 0.25 |
| ωB97X-V/def2-TZVP | 2.44 | 0.26 |
| PBE0-D3(BJ)/def2-TZVP | 2.72 | 0.39 |
| PBE0-D3(BJ)/def2-QZVP | 2.84 | 0.31 |
| B3LYP-D3(BJ)/def2-TZVP | 2.79 | 0.46 |
| Hartree-Fock/def2-TZVP | 6.44 | 1.90 |

Two methods have published values to reproduce, with the tolerances of tier A1:

| Method | Subset | Reactions within 0.10 kcal/mol | Published MAD (kcal/mol) | Workbench MAD (kcal/mol) | Result |
|---|---|---|---|---|---|
| r²SCAN-3c | PA26 | 26 of 26 | 1.92 | 1.92 | pass |
| r²SCAN-3c | HEAVY28 | 27 of 27 | 0.28 | 0.29 | pass |
| PBE0-D3(BJ)/def2-QZVP | PA26 | 24 of 26 | 2.88 | 2.84 | fail |
| PBE0-D3(BJ)/def2-QZVP | HEAVY28 | 28 of 28 | 0.31 | 0.31 | pass |

- **The misses:** the proton affinities of H₂ and SiH₄ with PBE0-D3(BJ)/def2-QZVP differ from the published values by 0.24 and 0.13 kcal/mol. The cause is not known.
- The published page gives no r²SCAN-3c value for one HEAVY28 reaction, so 27 are compared.
- The run covers energies only. Structures and frequencies of ions and of heavier elements are still unvalidated, and metals, including lead and bismuth, keep their note.

**A bug this run found.** Jobs with r²SCAN-3c or ωB97X-3c stopped with an error for every element from caesium to radon, because the workbench first built the molecule in a basis set that ends at xenon. Both methods now run on elements up to radon. No finished result was affected. If you saw the error "Basis set not found in sto-3g", update the workbench, run `qcw engine build` and submit the job again.

## Barrier heights

In the same days, the project computed the closed-shell reactions of seven GMTKN55 barrier subsets, 138 in all: pericyclic reactions (BHPERI), substitutions by small anions (20 of the 76 in BH76), mixed reactions (BHDIV10), rotations around single bonds (BHROT27), proton exchange and transfer (PX13 and WCPT18) and inversions (INV24). The 1510 single points use the published structures, so they test the energy of a barrier. Searches for a transition state are still unvalidated ([evidence](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-31-ts-barriers/README.md)).

Mean absolute deviations from the reference values, in kcal/mol:

| Method | BHPERI | BH76 | BHDIV10 | BHROT27 | PX13 | WCPT18 | INV24 |
|---|---|---|---|---|---|---|---|
| r²SCAN-3c | 4.72 | 7.78 | 5.20 | 0.60 | 6.49 | 4.42 | 1.63 |
| ωB97X-3c | 2.57 | 2.41 | 1.07 | 0.52 | 2.34 | 1.81 | 2.24 |
| ωB97X-V/def2-TZVP | 1.97 | 2.68 | 0.92 | 0.37 | 3.96 | 2.50 | not run |
| PBE0-D3(BJ)/def2-TZVP | 3.49 | 4.56 | 4.79 | 0.65 | 7.92 | 5.20 | not run |
| PBE0-D3(BJ)/def2-QZVP | 3.25 | 3.01 | 4.79 | 0.58 | 6.56 | 4.37 | not run |
| B3LYP-D3(BJ)/def2-TZVP | 1.33 | 5.72 | 3.25 | 0.49 | 5.96 | 3.33 | not run |

- **r²SCAN-3c, the default method, gives barriers that are too low**, by 4 to 8 kcal/mol on average in five of the seven subsets. ωB97X-3c has a smaller error in every subset except INV24.
- **Small anions need diffuse functions.** With def2-TZVPD in place of def2-TZVP, the error for BH76 falls from 4.56 to 1.77 kcal/mol with PBE0-D3(BJ), from 5.72 to 2.88 with B3LYP-D3(BJ) and from 2.68 to 0.86 with ωB97X-V.

Against the published values of each reaction:

| Method | Reactions within 0.10 kcal/mol | Subsets that pass | Subsets that do not |
|---|---|---|---|
| r²SCAN-3c | 134 of 137 | BHPERI, BH76, BHDIV10, BHROT27, WCPT18 | PX13, INV24 |
| PBE0-D3(BJ)/def2-QZVP | 114 of 114 | BHPERI, BH76, BHDIV10, BHROT27, PX13 | WCPT18 |

- **The r²SCAN-3c misses:** one PX13 reaction differs by 0.27 kcal/mol, and the INV24 barriers of sumanene and triindenotriphenylene by 0.66 and 0.25. The cause is not known. The calculation of one more molecule, the transition state of PCl₃ in INV24, does not converge, so that barrier is missing.
- **The PBE0-D3(BJ) miss:** every WCPT18 reaction is within its tolerance, and the MAD is 4.37 against a published 4.33 kcal/mol, outside the 0.02 allowed for a subset.
- **BH76's basis set:** the published PBE0-D3(BJ) values of BH76 match def2-QZVP for 20 of 20 reactions and def2-QZVPD, which has diffuse functions, for 4 of 20. The report lists the second comparison as a failure, and it is left out of the table.
- For BH76, the published MAD covers open-shell reactions too, so only the single reactions are compared.

## Open findings

These results of the first run need a chemist's review, and the project has not changed any default because of them.

- **The ωB97X-3c scale factor.** The fitted factor for ωB97X-3c/vDZP, 0.9374, is the lowest of the DFT methods, and its unscaled MAD of 112.2 cm⁻¹ is almost twice that of the other DFT methods. The project found no published factor for ωB97X-3c to compare it with.
- **CPU and GPU frequencies that differ by more than 0.5 cm⁻¹.** Seven of the 40 frequency comparisons in tier A0 differ by more than the tolerance of 0.5 cm⁻¹, by 0.504 to 1.150 cm⁻¹ in the mode that differs most: acetylene, formaldehyde and formic acid with B3LYP-D3(BJ), hydrogen cyanide and formic acid with PBE0-D3(BJ), and acetylene and ethylene with ωB97X-3c. The energies and gradients of the same jobs agree inside their tolerances, and the tolerance itself is provisional.
- **Two Shimanouchi values.** Carbon dioxide mode 1 is a deperturbed Fermi-resonance value, and allene mode 4 is printed at 865 cm⁻¹ in the gas IR column for a mode that is IR-inactive in the molecule's D2d symmetry. Both are kept as printed and enter every fit.

## Problems the first run found

The run found a bug in PySCF 2.15.1. Three CPU frequency jobs with ωB97X-3c failed with `LinAlgError: Singular matrix` in the solver for the coupled-perturbed equations, and the same job could fail on one attempt and succeed on the next. The project traced the failure to PySCF's per-root Krylov fallback, patched it in the engine image ([evidence](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-11-28-pyscf-cphf-patch/README.md)), and reported it to PySCF with a fix ([issue 3688](https://github.com/pyscf/pyscf/issues/3688), [pull request 3689](https://github.com/pyscf/pyscf/pull/3689)). With the patched image, all three jobs completed.

One GPU job failed at start-up with a CUDA error while Windows reported that it was low on virtual memory, and it completed when the suite ran it again. The workbench now reports that kind of failure as `gpu_unavailable`, so you can tell it apart from a failed calculation.
