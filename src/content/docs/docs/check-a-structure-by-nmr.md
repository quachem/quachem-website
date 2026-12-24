---
title: Checking a structure by NMR
description: Predict 1H and 13C chemical shifts, average them over conformers and compare candidate structures with the shifts you measured.
---

You have measured ¹H or ¹³C shifts and one or more candidate structures. In this guide, you predict each candidate's shifts and see which candidate fits your measurement best.

NMR shifts are unvalidated. Please check your work. The GPU and the CPU give the same shieldings to within 0.001 ppm in the project's [test of six molecules](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-23-nmr-tier-a0/README.md), but the comparison with measured shifts is still running.

## Run the calculation

This example asks whether a C₄H₈O compound is 2-butanone or butanal.

1. Open a project and click **New job in this project**.
2. Enter `2-butanone` with the SMILES string `CCC(C)=O`, click **Add another molecule**, and enter `butanal` with `CCCC=O`. For a single candidate, enter one molecule.
3. Keep the task **Optimisation then frequencies**, so the workbench can weight the conformers by Gibbs energy.
4. In the **Spectra** section, turn on **NMR shifts**.
5. Tick **Search conformers and average them**. RDKit finds the low-energy conformers of each molecule, and the workbench runs one job for each, at most 20 per molecule. Leave it off for a rigid molecule, or when your own structure is the only conformer you want.
6. Choose a target and click **Submit**.

![The Spectra section of the New job form with NMR shifts switched on, the default NMR method, and Search conformers and average them ticked](../../../assets/screens/app-new-job-nmr.png)

The shieldings use B3LYP with the pcSseg-2 basis set unless you change them, and both are provisional. PBE0, CAM-B3LYP and Hartree-Fock are also offered. B3LYP and PBE0 can run on the GPU, and the other two run on the CPU. The method you choose for the structure does not have to be one of these four.

The first time you use a combination of methods, the workbench also submits a job for tetramethylsilane (TMS), the zero of the ppm scale. It keeps these jobs in a project named **NMR references** and reuses them. Your shifts appear when both your job and the TMS job have finished.

## Compare the candidates

The job set's page has an **NMR shifts** section.

1. Choose **1H** or **13C**.
2. Type your measured shifts into the box at the end of the section, one per line, without atom numbers. For 2-butanone in CDCl₃, the ¹³C shifts are (Fulmer et al., *Organometallics* 2010, 29, 2176):

   ```
   209.56
   36.89
   29.49
   7.86
   ```

3. Click outside the box to save the shifts. The table above it ranks the candidates by the mean absolute difference between computed and measured shifts, using ¹³C when you have typed ¹³C shifts and ¹H otherwise.
4. Check each candidate's conformers. The table gives each one's energy and weight, or the reason it was left out.

![The NMR shifts section of a job set with two candidates, their conformers and weights, the averaged shifts, the ranking and the measured shifts, filled with the demo's placeholder values](../../../assets/screens/app-nmr-set.png)

The ranking suggests which candidate fits best. Your assignment still needs your own evidence, such as 2D spectra.

## Read one job's shifts

Open a job and click the **NMR shifts** tab.

- The chart draws one line for each group of equivalent atoms, and your measured shifts as dashed lines.
- The table lists each group with its atoms, shielding and shift. Point at a row to highlight its atoms in the structure.
- The three hydrogens of a methyl group are averaged, and so are atoms related by symmetry. To change a group, choose rows and click **Merge the selected groups**, or click **Split**.
- Type your measured shifts, or load a peak list from a JCAMP-DX file, a TopSpin `peaklist.xml` or a CSV file. To assign a shift, add atom numbers after it, for example `2.14 6,7,8`. The workbench pairs the others in order of their values.
- **Download the shifts (CSV)** and **Download the peak table (JCAMP-DX)** save the computed shifts.

![The NMR shifts tab of a job with the 13C lines, the groups, the numbered structure and four measured shifts paired with computed ones, filled with the demo's placeholder values](../../../assets/screens/app-nmr-shifts.png)

The workbench saves your shifts and groups with the job.

## From the command line

```sh
uv run qcw sets nmr-submit examples/nmr-candidates.toml --project "First steps"
uv run qcw sets nmr-measured <set id> --nucleus C --set 209.56 --set 36.89 --set 29.49 --set 7.86
uv run qcw sets nmr-shifts <set id>
```

Add `--dry-run` to the first command to list the conformers without submitting anything. For one job, `uv run qcw jobs nmr-shifts <job id>` prints the shifts and `uv run qcw jobs nmr-export <job id> --nucleus C --out shifts.csv` writes them to a file.

## Limits to know

- The shieldings are for the gas phase. Measured shifts depend on the solvent, most of all for O-H and N-H hydrogens.
- Only ¹H and ¹³C get shifts. For other nuclei the workbench gives shieldings.
- The workbench does not compute coupling constants.
- On a cluster, NMR needs PySCF 2.15 or later and the pyscf-properties package. The [uv setup](/docs/how-quachem-runs-on-your-cluster/#when-the-clusters-pyscf-is-older) installs both, and the setup from the cluster's own packages does not install pyscf-properties.
