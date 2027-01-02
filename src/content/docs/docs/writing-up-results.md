---
title: Writing up results
description: Copy the methods paragraph, download a job or a job set for a paper, and export a whole project.
---

For each finished job, the workbench writes a methods paragraph with references that you can use in a paper or a thesis.

## The methods paragraph

1. Open a finished job and click the **Export** tab.
2. Read the paragraph. It names the program versions, the method, basis set, density fitting, convergence and grid settings, the optimiser and its thresholds, whether frequencies are scaled, the thermochemistry conditions, and the device the job ran on.
3. Click the copy button in the paragraph's corner, and the one beside the numbered references below it. The button says "Copied", or tells you how to copy by hand if the browser does not allow it.

For a job with a UV-Vis step, the paragraph also states the UV-Vis method, basis set, solvent model and broadening width, and warns about charge-transfer states and missing short-wavelength bands ([UV-Vis spectra](/docs/uv-vis-spectra/)).

Check the paragraph against your own text before you submit your manuscript. For a job from the demo's `stub` target, the paragraph says that no calculation was run and lists no references.

## Download for a paper

**Download for a paper (ZIP)** at the top of the Export tab saves one ZIP with the structure, the summary, the full result, the frequencies scaled by the factor the IR tab starts with, your measured peaks, the UV-Vis and NMR files when the job has them, the [PySCF script](/docs/script-jobs/#save-a-finished-job-as-a-script) that runs the calculation again, a `METHODS.md` file with the methods paragraph and its references, and a `README.txt` that says what each file holds. `qcw jobs export <job id> --out water.zip` writes the same file.

A job set's page has the same button under **Export**. Its ZIP has a folder for each molecule, every structure in one XYZ file, the energy comparison, the predicted spectra on one grid, and one methods paragraph that names every molecule. The ZIP of a reaction set also has `barriers.csv`, with the forward, reverse and reaction energies in kJ/mol, and its `METHODS.md` says how the barriers were computed. The ZIP of an [equation of state or of elastic constants](/docs/bulk-modulus-and-elastic-constants/) has the fitted values and a folder for each job. `qcw sets export <set id> --out isomers.zip` writes the same file.

## Files for one job

Under **Files** on the Export tab:

- **Download the structure (XYZ)** saves the final geometry.
- **Download the summary (text)** saves the energy, dipole, orbitals, thermochemistry, the defaults that are still provisional, the methods paragraph and the references.
- **Download the full result (JSON)** saves everything, including provenance.

The **Provenance** tab lists the engine versions, the container image and its digest, the device, the run time, and every setting with where it came from.

## Export a project

1. Click **Projects** and open the project.
2. Click **Export the project (ZIP)**.

The archive contains the project folder unchanged, with its inputs, results, provenance and raw engine output, and a `METHODS.md` file that collects the methods paragraph of every result. A colleague can unpack it and add the folder to their own workbench with **Add an existing project folder** or `qcw project register`.
