---
title: UV-Vis spectra
description: Compute excited states from the New job form or a job file, read the broadened spectrum in the UV-Vis spectrum tab, and compare it with your measured bands.
---

The workbench can compute excited states and the UV-Vis spectrum they give. You ask for them in the New job form or in a job file, and you read the result in the job's UV-Vis spectrum tab, the command line or the API. Excited states need the current engine image, so run `qcw engine build` once ([Getting started from source](/docs/getting-started/)). Full TDDFT is validated against published reference data, and the Tamm-Dancoff approximation and other basis sets are not (see [How accurate it is](#how-accurate-it-is)). Every default on this page is provisional until a chemist has reviewed it.

:::caution[Run your older GPU spectra again]
In releases 0.3.0 to 0.8.0, a UV-Vis spectrum computed on a GPU could leave out excited states, with no warning. Please run those jobs again if the molecule has symmetry, and for any other result you rely on. The current release shows a note on each stored spectrum that could be affected.

Benzene lost its brightest band when a job reported five states, and naphthalene lost dark states. Nothing was missing in the few structures tested at the default of ten states, but that does not prove that yours is safe. No state was missing in 569 jobs computed on the CPU ([evidence](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-09-uv-vis-davidson-space/README.md)).
:::

## Ask for excited states in the New job form

Turn on the **UV-Vis spectrum** switch in the **Spectra** section. The step runs after the ground-state task, at the final structure, and the form shows these fields:

![The New job form with the UV-Vis spectrum switch on, showing the UV-Vis method, basis set, number of states, spin, approximation and solvent of the measurement](../../../assets/screens/app-new-job-uv-vis.png)

- **UV-Vis method** and **Basis set**. The method is CAM-B3LYP and the basis set is def2-TZVP unless you change them, and both carry a provisional mark.
- **Number of states**, or **Compute states down to ... nm** to ask for every state down to a wavelength.
- **Spin**: singlet, triplet or both.
- **Approximation**: full linear response (TDDFT) or the Tamm-Dancoff approximation.
- **Solvent of your measurement**. Choose the solvent you measured in to compute with a continuum model of it, or leave it at gas phase.

The form shows each default with its provisional mark and its source, and it writes the step into the job file. The jobs list, the job page and a job set's table name the step, for example "UV-Vis, 10 singlet states, CAM-B3LYP/def2-TZVP".

## Read the UV-Vis spectrum tab

A job with excited states has a **UV-Vis spectrum** tab.

![The UV-Vis spectrum tab of a finished job, with the axis choice, band width and shift, two measured bands typed in as dashed lines, the predicted spectrum with a stick for each state, and the start of the state table; the banner marks the demo's placeholder data](../../../assets/screens/app-uv-vis-spectrum.png)

- **Axis**: wavelength (nm), energy (eV) or wavenumber (cm⁻¹), with the range you want to see.
- **Chart**: the broadened spectrum as a solid line and one stick for each state, drawn at its oscillator strength. The legend states the band width.
- **States table**: one row for each state, with its wavelength, energy, oscillator strength and strongest orbital pairs. Focusing a row highlights its stick, and the row of the state under the crosshair is highlighted.
- **Measured bands**: type one band per line (a wavelength in nm, then an optional ε and a label), or load a measured spectrum as a JCAMP-DX file or as two columns. JCAMP-DX files can use nm, µm or cm⁻¹ axes with absorbance, molar absorptivity or log ε.
- **Band matching**: the tab pairs each measured band with the nearest computed state that is strong enough to see.
- **Shift**: an energy shift in eV that you apply to every state. The legend and the methods paragraph state it.
- **Gas phase or solvent**: a note under the chart says which one the computed spectrum is for, and that a continuum model leaves out vibronic structure and specific interactions such as hydrogen bonds.
- **Downloads**: the spectrum as CSV or JCAMP-DX and the states as CSV.

The app saves the band list, width, axis and shift with the job, so they are there when you reopen it.

## Ask for excited states in a job file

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

`qcw methods` lists the UV-Vis methods and solvents. The step refuses r2SCAN-3c and ωB97X-V and prints the reason. r2SCAN-3c is a meta-GGA without exact exchange, a class that underestimates excitation energies. ωB97X-V cannot run its excitations because the CPU code cannot build its VV10 response.

## What the result holds

If a state does not converge, the step tries again with more iterations, and the result records each retry. For each state the result records the energy, wavelength, oscillator strength, transition dipole, the main orbital pairs and whether the solver converged. It also records the Λ diagnostic of Peach and co-workers, which flags charge-transfer character.

When the reference state is unstable for the spin that the step computes, the step fails with `ground_state_unstable`. The job keeps its ground-state results, and the job page, summary, command line, paper ZIP and project archive show them. A job set's comparison does not rank such a job and states why.

Versions 0.9.0 to 0.10.0 could miss an instability that was very small. The job then completed without the lowest state and gave no warning. If you computed UV-Vis spectra with those versions, run again any result you rely on ([evidence](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/evidence/2026-12-31-uv-vis-near-instability/README.md)).

## How accurate it is

The project compared full TDDFT with published reference data in one [validation report](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-31-uv-vis-validation/README.md). For planning your own work, these results matter most:

- **Singlet valence states** are off by about 0.3 eV on average with ωB97X-3c, CAM-B3LYP, PBE0 and B3LYP. At 300 nm, 0.3 eV is a little over 20 nm.
- **Triplet states** come out 0.3 to 0.5 eV too low on average with the same methods.
- **Rydberg states** come out 0.5 to 0.9 eV too high on average, because these basis sets have no diffuse functions.
- **Dyes in solution** are off by 0.37 eV on average with the solvent model and 0.65 eV without it, for 30 dyes with CAM-B3LYP/def2-TZVP. Choose the solvent of your measurement when you have one.

The report does not cover the Tamm-Dancoff approximation or basis sets outside its list. Jobs that use them carry a note such as "UV-Vis spectra with TDA are unvalidated. Please check your work."

## Export the spectrum and save measured bands from the command line

```sh
qcw jobs spectrum <job id> --kind uv-vis --format jcamp --out pyridine.jdx
qcw jobs uv-vis-bands <job id> --set "254 12000 benzenoid" --fwhm 0.3
```

`qcw jobs spectrum` writes the broadened spectrum as CSV or JCAMP-DX, for UV-Vis or IR, and the file header states the width and shift that it used. `qcw jobs uv-vis-bands` lists or saves your measured bands, the broadening width (0.3 eV full width at half maximum unless you change it) and an energy shift. Each `--set` value is a wavelength in nm, then an optional molar absorption coefficient and an optional label. The service sends the same spectrum at `GET /jobs/{id}/spectrum`.

## Check the methods paragraph

The methods paragraph of a job and of a job set states the UV-Vis method, basis set, solvent model, broadening width and any shift, with references. It warns about charge-transfer states, missing short-wavelength bands and structures that are not minima. The paper ZIP includes the UV-Vis files ([Writing up results](/docs/writing-up-results/)).
