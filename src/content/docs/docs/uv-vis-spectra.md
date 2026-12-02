---
title: UV-Vis spectra
description: Ask a job file for excited states, then export the broadened spectrum and save your measured bands from the command line.
---

The workbench can compute excited states and the UV-Vis spectrum they give. This release has no UV-Vis tab in the interface, so you configure the calculation in a job file and read it through the command line or the API. Excited states need the current engine image, so run `uv run qcw engine build` once ([Getting started from source](/docs/getting-started/)). The UV-Vis results are not yet validated against published reference data, and every default on this page is provisional until a chemist has reviewed it.

## Ask for excited states

Add a `[calculation.uv_vis]` section to the job file. The step runs after the ground-state task, at the final structure:

```toml
[calculation]
task = "opt-freq"

[calculation.uv_vis]
states = 10
solvent = "ethanol"

[[molecule]]
name = "pyridine"
smiles = "c1ccncc1"
```

Every key is optional. The app fills a missing key with a provisional default and records its source in the job's provenance:

| Key | Default | Meaning |
|---|---|---|
| `method` | CAM-B3LYP | CAM-B3LYP, PBE0, B3LYP, ωB97X-3c or Hartree-Fock |
| `basis` | def2-TZVP | A method such as ωB97X-3c fixes its own basis set |
| `approximation` | `tddft` | `tddft` or `tda` (the Tamm-Dancoff approximation) |
| `states` | 10 | Number of states to report, 1 to 50. The engine computes 3 extra so that a state at the edge is not missed |
| `min_wavelength_nm` | unset | Ask for states down to this wavelength instead of a fixed count |
| `spin` | `singlet` | `singlet`, `triplet` or `both` |
| `solvent` | gas phase | A solvent name, which turns on an IEF-PCM model with non-equilibrium excitations |
| `conv_tol`, `max_cycle`, `grid_level` | 1e-5, 100, 3 | Solver convergence, iteration limit and integration grid |

`uv run qcw methods` lists the UV-Vis methods and solvents. The step refuses r2SCAN-3c and ωB97X-V and prints the reason. r2SCAN-3c is a meta-GGA without exact exchange, a class that underestimates excitation energies. ωB97X-V cannot run its excitations because the CPU code cannot build its VV10 response.

## What the result holds

For each state the result records the energy, wavelength, oscillator strength, transition dipole, the main orbital pairs and whether the solver converged. It also records the Λ diagnostic of Peach and co-workers, which flags charge-transfer character.

When the reference state is unstable for the spin that the step computes, the step fails with `ground_state_unstable`. The job keeps its ground-state results, and the job page, summary, command line, paper ZIP and project archive show them. A job set's comparison does not rank such a job and states why.

## Export the spectrum and save measured bands

```sh
uv run qcw jobs spectrum <job id> --kind uv-vis --format jcamp --out pyridine.jdx
uv run qcw jobs uv-vis-bands <job id> --set "254 12000 benzenoid" --fwhm 0.3
```

`qcw jobs spectrum` writes the broadened spectrum as CSV or JCAMP-DX, for UV-Vis or IR, and the file header states the width and shift that it used. `qcw jobs uv-vis-bands` lists or saves your measured bands, the broadening width (0.3 eV full width at half maximum unless you change it) and an energy shift. Each `--set` value is a wavelength in nm, then an optional molar absorption coefficient and an optional label. The service sends the same spectrum at `GET /jobs/{id}/spectrum`.

## Check the methods paragraph

The methods paragraph of a job and of a job set states the UV-Vis method, basis set, solvent model, broadening width and any shift, with references. It warns about charge-transfer states, missing short-wavelength bands and structures that are not minima. The paper ZIP includes the UV-Vis files ([Writing up results](/docs/writing-up-results/)).
