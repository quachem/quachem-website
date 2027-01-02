---
title: Finding a transition state and a barrier
description: Get a guess from a relaxed scan, search for the transition state, follow the reaction path to both ends and read the barrier.
---

In this guide, you find the transition state of a reaction step and compute its barrier. The transition state is the highest point on the easiest path from reactant to product. The example is the isomerisation of HCN to HNC, which is small enough to try quickly.

Transition-state searches are unvalidated. Please check your work. Relaxed scans are unvalidated. Please check your work. The project's [engine test](https://github.com/quachem/quachem-workbench/blob/main/tests/engine/test_engine_irc.py) of this example with HF/def2-SVP finds a saddle point with one imaginary frequency, 1199.7i cm⁻¹, and its reaction path ends at HCN and HNC. The energies of barriers have been compared with reference values, at published structures ([results](/docs/validation-results/#barrier-heights)).

## 1. Get a guess

A search needs a starting structure close to the transition state, with the forming and breaking bonds at intermediate lengths. You can build one in the 3D editor, or run a relaxed scan:

1. On the **New job** form, enter your reactant and choose the task **Relaxed scan**.
2. To see the atom numbers, click **Open in the 3D editor**, type `show labels` and press Enter. Then click **Use this structure**.
3. Choose **Distance**, **Angle** or **Dihedral** for the bond or angle that changes in the reaction. Type its atom numbers, the first and last value and the number of points.
4. Submit the job and open its **Scan** tab when it finishes.

You can also mark the coordinate in the 3D editor: type `rc 1, 3` for the distance between atoms 1 and 3, and click **Scan this coordinate**. The New job form then opens with the scan filled in. **Add a second coordinate** on the form scans two coordinates as a grid.

The workbench optimises the rest of the structure at each point and marks the highest point of a scan of one coordinate as the guess. On a grid, it marks the saddle points. A warning appears when that point is at either end of the scan, and you should then scan a wider range. Click **Search for a transition state from this point** to start a search from it, or choose another point first.

![The Scan tab of a relaxed scan of one O-H distance, with the energy at five points and the button that starts a transition-state search, filled with the demo's placeholder values](../../../assets/screens/app-scan.png)

## 2. Search for the transition state

If you have a guess structure already:

1. On the **New job** form, enter the guess as XYZ coordinates, or click **Use as transition-state guess** in the 3D editor.
2. Check that the task is **Transition state**.
3. Leave **Follow the reaction path (IRC) to both ends and optimise them** ticked, so that you can check which reactant and product the transition state joins.
4. Choose a target and click **Submit**.

## 3. Check what you found

Open the job's **Transition state** tab.

- The heading says whether the result is a first-order saddle point, which is a transition state. It must have exactly one imaginary frequency, which belongs to the motion from reactant to product. The jobs list then reads "1 imaginary frequency, as a transition state has". Two or more are marked **NOT A TRANSITION STATE**.
- **The imaginary mode** shows the atoms moving along the reaction. The motion should form and break the bonds you expect.
- **Reaction path (IRC)** plots the energy along the path. Move along it with the slider to see each structure.
- The table below lists the two optimised ends and their energies. Check that they are your reactant and product.

![The Transition state tab with the verdict, the imaginary frequency, the animated mode and the reaction path, filled with the demo's placeholder values](../../../assets/screens/app-transition-state.png)

If the search ends at a minimum or finds more than one imaginary frequency, start again from a better guess.

## 4. Compute the barrier

A barrier compares the transition state with the optimised reactant and product at the same method. The workbench keeps the three together as a reaction set.

**From finished jobs.** If the transition state, the reactant and the product have already been computed with the same method, basis set and settings:

1. Open the project and click **Compute a barrier from finished jobs**. The **Transition state** tab has the same button.
2. Choose the jobs and check the role and the count of each. The count is the number of that molecule in the balanced reaction.
3. Click **Make the reaction set**. Nothing runs again.

**From structures.** To compute all of them in one step:

1. On the **New job** form, enter the reactants, the products and the transition-state guess as separate molecules.
2. Under **Calculation**, choose **Reaction barrier**, and give each molecule its role and count.
3. Choose a target and click **Submit**.

### Read the barrier

Open the set. It lists the state of each molecule. When every job has finished, the page shows:

- the forward barrier, the reverse barrier and the reaction energy, as E, E+ZPE, H and G, with a CSV download;
- an energy diagram and the rate constants from transition-state theory;
- whether the ends of the reaction path match your reactant and product.

If the workbench cannot compute a barrier, the page says why.

The method matters for a barrier. In the [barrier validation](/docs/validation-results/#barrier-heights), the default method, r²SCAN-3c, gave barriers that were too low by 4 to 8 kcal/mol (18 to 33 kJ/mol) on average in five of seven sets of reactions. ωB97X-3c had a smaller error in six of the seven.

![A reaction set's page with the energy diagram and the table of forward and reverse barriers, filled with the demo's placeholder values](../../../assets/screens/app-reaction-set.png)

You can leave the choices above the diagram as they are. For a step in which two molecules combine, choose **1 mol/L** to get a rate constant. **Quasi-RRHO** limits the effect of very low vibrations on G, and the **Wigner tunnelling correction** raises the rate for tunnelling. These treatments are provisional.

## From the command line

You can skip this section if you use the browser.

1. Save a file with the three structures. Each molecule has a role. This one is [ts-hcn-isomerisation.toml](https://github.com/quachem/quachem-workbench/blob/main/examples/ts-hcn-isomerisation.toml):

   ```toml
   [calculation]
   method = "hf"
   basis = "def2-svp"

   [[molecule]]
   name = "HCN"
   role = "reactant"
   xyz = "3\n\nC 0 0 0\nN 1.156 0 0\nH -1.065 0 0"

   [[molecule]]
   name = "Transition-state guess"
   role = "ts"
   xyz = "3\n\nC 0 0 0\nN 1.18 0 0\nH 0.40 1.13 0"

   [[molecule]]
   name = "HNC"
   role = "product"
   xyz = "3\n\nC 1.17 0 0\nN 0 0 0\nH -0.995 0 0"
   ```

   Hartree-Fock keeps this example fast, and it is not a good choice for real barriers. Leave out `method` and `basis` to use the default method. For your own reaction, write `xyz = """`, paste the whole XYZ file on the lines below it, and end with `"""`.

2. While the workbench runs, open a second terminal in the folder of that file and type:

   ```sh
   qcw sets reaction-submit ts-hcn-isomerisation.toml --project "First steps"
   ```

   `First steps` is the name of your project.

To compute a barrier from finished jobs, name each job's ID:

```sh
qcw sets reaction-create --project "First steps" --name "HCN to HNC" \
  --reactant <job id> --ts <job id> --product <job id>
```

`qcw sets barrier <set id>` prints the barriers of a set.

## Limits to know

- The workbench handles closed-shell molecules only, so it cannot find open-shell transition states such as radical reactions.
- It cannot build a guess from a reactant and a product.
- All values are for the gas phase.
