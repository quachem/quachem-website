---
title: Validation
description: How the validation suite checks the workbench against published reference data.
---

The project treats the validation suite as seriously as the application itself. The suite starts its own workbench service and runs every job through it, so it tests the same path that a researcher's jobs take. It then writes a report that shows each reference value beside the workbench's value, with its citation.

The first full run, made on an RTX 3070 on 27 and 28 November 2026, is reported on the [validation results](/docs/validation-results/) page, and its reports, results files and commands are in the [evidence folder on GitHub](https://github.com/quachem/quachem-workbench/tree/main/docs/evidence/2026-11-28-validation-workstation). Later runs on a university cluster's CPUs added [barrier heights](/docs/validation-results/#barrier-heights) and [cations and heavier elements](/docs/validation-results/#cations-and-heavier-elements). The tolerances below stay provisional until a chemist has reviewed them. The design is in the [specification](https://github.com/quachem/quachem-workbench/blob/main/docs/spec.md), section 6.

## The tiers

The suite checks the workbench at four levels, which the specification calls tiers A0, A1, B and C.

- **A0, pipeline correctness.** PySCF on the CPU and GPU4PySCF on the GPU should agree on about ten small molecules to 1e-6 hartree in energy, 1e-5 hartree/bohr in gradient and 0.5 cm⁻¹ in harmonic frequencies. Hartree-Fock and DFT energies are compared with reference values from the Psi4 test suite.
- **A1, published DFT results.** The workbench should reproduce published [GMTKN55](https://www.chemie.uni-bonn.de/grimme/de/software/gmtkn/gmtkn55) per-reaction results (Goerigk et al., Phys. Chem. Chem. Phys. 2017, 19, 32184) for the same functional, basis and geometry, to 0.10 kcal/mol per reaction.
- **B, method error.** For six GMTKN55 isomer and conformer subsets (ISO34, TAUT15, ACONF, SCONF, BUT14DIOL and Amino20x4), the report gives each method's mean, mean absolute and root-mean-square deviation from the reference values. Researchers can use this tier to judge how far to trust an energy ranking, and it has no pass mark. The `barriers` and `coverage` profiles run tiers A1 and B on the closed-shell reactions of nine more subsets: seven of barrier heights, PA26 (proton affinities) and HEAVY28 (heavier elements).
- **C, experiment.** Scaled harmonic frequencies are compared with the gas-phase fundamentals in T. Shimanouchi, *Tables of Molecular Vibrational Frequencies*, Consolidated Volume I, [NSRDS-NBS 39](https://nvlpubs.nist.gov/nistpubs/Legacy/NSRDS/nbsnsrds39.pdf) (National Bureau of Standards, 1972), for 22 small molecules. The suite fits a scale factor for each default method and reports it beside published factors. Geometries and dipole moments are compared with [NIST CCCBDB](https://cccbdb.nist.gov/) (SRD 101, Release 22, DOI 10.18434/T47C7Z).

## Reference data

The suite downloads each reference file from its original source when it runs and checks it against a recorded SHA-256. Extracts that the suite needs from the repository, such as the transcribed Shimanouchi values, are committed with their citations. The sources and their terms are recorded in the [decision record](https://github.com/quachem/quachem-workbench/blob/main/docs/decisions.md#validation-reference-data).

## Run it yourself

```sh
uv sync --extra app --extra validation
uv run python -m qchem_workbench.validation fetch --profile workstation
uv run python -m qchem_workbench.validation run --profile smoke
uv run python -m qchem_workbench.validation report --results validation-runs/results-smoke.json
```

The `run` command starts and stops its own service in a data folder inside `validation-runs/`, and if it is interrupted, it resumes where it stopped.
