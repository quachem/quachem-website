---
title: Your first calculation
description: Optimise water and compute its frequencies, then read the result.
---

In this guide, you optimise the structure of a water molecule and compute its vibrational frequencies. Before you start, open the workbench in your browser ([Getting started](/docs/getting-started/)).

## Make a project

1. Click **Projects** in the left-hand list.
2. Type a name, such as `First steps`, and click **Create the project**.

The project page opens. The workbench saves every job in the project as files in the project's folder.

## Submit the job

1. On the project page, click **New job in this project**.
2. Type `water` in **Name** and `O` in **SMILES**.

   A SMILES string describes a molecule's atoms and bonds in one line of text. The workbench checks the string as you type and uses RDKit to build a 3D structure from it on your computer. You can also read a structure file, look a name up in PubChem, fetch a protein by its PDB ID, draw the molecule with **Draw it**, or adjust the structure with **Open in the 3D editor**.

3. Leave the task as **Optimisation then frequencies**.
4. Leave the method as **Default: r2SCAN-3c (provisional)**.

   The form explains each method in plain language. A default marked provisional has not yet been reviewed by a chemist collaborator, and the form names the source of each default.

5. Under **Where and when**, choose the `local` target, which is your own computer. Leave **Device** as **Automatic**, which uses the GPU when it can run the method and the CPU otherwise.
6. Check the summary on the right. It lists any part of the job that the validation suite has not yet checked, such as thermochemistry, with a note such as "Thermochemistry is unvalidated. Please check your work."
7. Click **Submit**.

![The New job form with water entered as a SMILES string in the Molecules section, and the summary of the job on the right](../../../assets/screens/app-new-job.png)

## Follow it

The job page opens with a **Queued** badge, which changes to **Running**. While the job runs, a **Progress** box shows the current stage out of the task's stages, the optimisation step, the elapsed time, the energy at each step, and the largest gradient beside the threshold at which the optimiser stops. The terminal running `qcw start` prints the same steps.

In a recorded run, this job took 3 min 22 s on the CPU (walkthrough 6 in the workbench repository's [docs/walkthroughs](https://github.com/quachem/quachem-workbench/tree/main/docs/walkthroughs)).

## Read the result

When the job finishes, the badge turns green and five tabs appear.

- **Summary** gives the energy, whether the structure is a minimum and why not if it is not one, the dipole moment and its components, the HOMO and LUMO energies and the gap between them, and the thermochemistry. All values are for the gas phase.
- **Structure** shows the optimised geometry, which you can turn with the mouse or the arrow keys, and its coordinates.
- **IR spectrum** shows the predicted spectrum and its modes ([Checking a structure by IR](/docs/check-a-structure-by-ir/)).
- **Export** holds the methods paragraph and the downloads ([Writing up results](/docs/writing-up-results/)).
- **Provenance** lists the engine versions, the container image, the device, and every setting the job used with its source.

![The Structure tab of a finished water job, with the ball-and-stick drawing and the coordinates table; the banner that marks the demo's placeholder data is above the drawing](../../../assets/screens/app-structure.png)

If the summary shows a red **NOT A MINIMUM** box, the structure has imaginary frequencies, or the remaining gradient is above the thresholds. Optimise it again from a slightly distorted geometry before you use its frequencies or thermochemistry.
