---
title: Ranking isomers by energy
description: Submit several molecules as one job set, rank them by energy and compare their IR spectra.
---

In this guide, you compare three C₂H₄O isomers. The same steps work for conformers, tautomers or any molecules computed with the same method.

## Submit the set

1. Open a project and click **New job in this project**.
2. Click **Add another molecule** twice, so the form shows three molecules.
3. Fill them in:

   | Name | SMILES |
   |---|---|
   | `acetaldehyde` | `CC=O` |
   | `vinyl alcohol` | `C=CO` |
   | `ethylene oxide` | `C1CO1` |

   You can also choose **List of molecules** and type one molecule per line, as a name, a comma and a SMILES string, such as `vinyl alcohol, C=CO`.

4. Type `C2H4O isomers` in **Job set name**.
5. Keep **Optimisation then frequencies**, so the table can include Gibbs energies.
6. Choose a target and click **Submit**.

## Read the ranking

The job set's page opens, and the **Jobs** list shows the set as one row that you can expand to see its jobs. As each job finishes, the page fills in.

- **Which isomer is most stable?** ranks the molecules by Gibbs energy G, or by electronic energy E if you choose it. A sentence names the lowest molecule and how far above it each other molecule lies, and a bar chart draws the same differences.
- The table gives each molecule's rank, ΔE, ΔE+ZPE, ΔG, ΔH, its Boltzmann population at 298.15 K, and whether its structure is a minimum. The page warns you when a structure is not a minimum, and it gives no Gibbs energy for one.
- ΔE+ZPE, ΔH and the populations are provisional until a chemist reviews how the workbench computes them.
- Choose kJ/mol, kcal/mol or eV in **Units**.
- All values are for the gas phase. Relative energies of tautomers can change in solution.

![The ranking of a job set of three C2H4O isomers, with the sentence, the bar chart and the table, filled with the demo's placeholder values](../../../assets/screens/app-isomer-table.png)

## Compare the molecules

- **Side by side** shows each molecule's structure, dipole moment and HOMO-LUMO gap.
- **IR spectra** overlays the predicted spectra, with one scale factor and line width for all of them.
- **Which isomer did I make?** ranks the molecules by how well each predicted spectrum matches your measured spectrum file or peak list. The match score is provisional.
- **Export** saves the whole set for a paper, every structure, the summaries, the full results and the energy table ([Writing up results](/docs/writing-up-results/)).

Click a molecule's name to open its job.

## From the command line

`uv run qcw sets show <set id>` prints the same ranking in the terminal. To submit a set in one command, write a TOML input file with one `[[molecule]]` block per molecule ([The command line and AI agents](/docs/command-line-and-agents/)).
