---
title: Checking a structure by IR
description: Compare a predicted IR spectrum with the peaks you measured.
---

You have a measured IR spectrum and a candidate structure. In this guide, you predict the structure's spectrum and compare your peaks with it.

## Run the calculation

1. Open a project and click **New job in this project**.
2. Enter the candidate structure: type a SMILES string, read a structure file (XYZ, MOL, SDF or PDB), or click **Draw it** to sketch it.
3. Keep the task **Optimisation then frequencies**. Frequencies are meaningful only at an energy minimum, so the job optimises the structure first.
4. Choose a target and click **Submit**, then wait for the green **Finished** badge.
5. On the **Summary** tab, check that **Stationary point** reads **A minimum**.

## Compare with your spectrum

1. Click the **IR spectrum** tab.

   The tab shows the predicted spectrum, the line width (10 cm⁻¹ by default), the range (400 to 4000 cm⁻¹) and a table of modes with their intensities.

2. Type your measured peaks into **Measured peaks**, one per line: the wavenumber in cm⁻¹, then an optional intensity (vs, s, m, w, vw or br) and an optional label:

   ```
   3756 s asym. O-H stretch
   3657 m sym. O-H stretch
   1595 m H-O-H bend
   ```

   Or load your spectrum with **Measured spectrum file** (JCAMP-DX or a two-column text file).

3. To see a vibration, click **Show** beside its mode in the table.

4. Read the plot. Your peaks appear as dashed lines over the predicted spectrum. Point at the chart, or move to it with the keyboard, and a crosshair shows the wavenumber, the intensity, the nearest mode and the nearest measured peak.

   ![The IR spectrum tab with three measured peaks typed in and drawn as dashed lines over the predicted spectrum](../../../assets/screens/app-ir-spectrum.png)

5. Read the table under the modes. The workbench pairs each predicted mode with at most one measured peak, within 60 cm⁻¹, and pairs the closest peaks and the strong bands first. A peak left unpaired names the nearest mode within 15 cm⁻¹ and is marked weak. These rules are provisional. The pairing helps you read the plot, and you still assign the bands yourself.

## Scale the frequencies

Computed harmonic frequencies are usually higher than measured fundamental frequencies, so they are often multiplied by a scale factor below 1. The **Frequency scale factor** starts with the first of these that exists:

1. the factor you saved with the job;
2. the workbench's own factor for the method, which the validation suite fitted, if the suite fitted it on the engine image that computed the job;
3. a published factor for the method, with its source;
4. 1, which shows the frequencies unscaled.

The tab names the factor's source, and a button offers the published factor. You can type any factor. The factors of the first full validation run are on the [validation results](/docs/validation-results/) page.

## Save what you need

- The workbench saves your measured peaks, the spectrum file, the scale factor and the line width with the job a second after each change, and the tab then shows "Saved with the job".
- **Download the frequencies (CSV)** and **Download the frequencies (JCAMP-DX)** save the predicted spectrum.
- **Download for a paper (ZIP)** on the **Export** tab saves the structure, the results, the scaled frequencies and your measured peaks in one file ([Writing up results](/docs/writing-up-results/)).
