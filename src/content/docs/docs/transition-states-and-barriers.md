---
title: Finding a transition state and a barrier
description: Get a guess from a relaxed scan, search for the transition state, follow the reaction path to both ends and read the barrier.
---

In this guide, you find the transition state of a reaction step and compute its barrier. The example is the isomerisation of HCN to HNC, which is small enough to try quickly.

Transition-state searches are unvalidated. Please check your work. Relaxed scans are unvalidated. Please check your work. The project's [engine test](https://github.com/quachem/quachem-workbench/blob/main/tests/engine/test_engine_irc.py) of this example with HF/def2-SVP finds a saddle point with one imaginary frequency, 1199.7i cm⁻¹, and its reaction path ends at HCN and HNC. Barriers have not yet been compared with published values.

## 1. Get a guess

A search needs a starting structure close to the transition state, with the forming and breaking bonds at intermediate lengths. You can build one in the 3D editor, or run a relaxed scan:

1. On the **New job** form, enter your reactant and choose the task **Relaxed scan**.
2. Choose **Distance**, **Angle** or **Dihedral**, and type the atom numbers, the first and last value and the number of points. Atom numbers count from 1, as in the 3D editor. You can add a second coordinate.
3. Submit the job and open its **Scan** tab when it finishes.

The workbench optimises the rest of the structure at each point and marks the highest point as the guess. A warning appears when that point is at either end of the scan, and you should then scan a wider range. Click **Search for a transition state from point …** to start a search from it, or choose another point first.

![The Scan tab of a relaxed scan of one O-H distance, with the energy at five points and the button that starts a transition-state search, filled with the demo's placeholder values](../../../assets/screens/app-scan.png)

## 2. Search for the transition state

If you have a guess structure already:

1. On the **New job** form, enter the guess as XYZ coordinates or from the 3D editor.
2. Choose the task **Transition state**.
3. Leave **Follow the reaction path (IRC) to both ends and optimise them** ticked, so that you can check which reactant and product the transition state joins.
4. Choose a target and click **Submit**.

## 3. Check what you found

Open the job's **Transition state** tab.

- **Structure** says whether the result is a first-order saddle point, which is a transition state. It must have exactly one imaginary frequency. The jobs list then reads "1 imaginary frequency, as a transition state has". Two or more are marked **NOT A TRANSITION STATE**.
- **The imaginary mode** shows the atoms moving along the reaction. The motion should form and break the bonds you expect.
- **Reaction path (IRC)** plots the energy along the path. Move along it with the slider to see each structure.
- The table below lists the two optimised ends and their energies. Check that they are your reactant and product.

![The Transition state tab with the verdict, the imaginary frequency, the animated mode and the reaction path, filled with the demo's placeholder values](../../../assets/screens/app-transition-state.png)

If the search ends at a minimum or finds more than one imaginary frequency, start again from a better guess.

## 4. Compute the barrier

A barrier compares the transition state with the optimised reactant and product at the same method. You submit the three together as a reaction set from a job file, in which each molecule has a role:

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

Leave out `method` and `basis` to use the default method. Hartree-Fock keeps this example fast, and it is not a good choice for real barriers. The file is `examples/ts-hcn-isomerisation.toml` in the repository:

```sh
uv run qcw sets reaction-submit examples/ts-hcn-isomerisation.toml --project "First steps"
uv run qcw sets barrier <set id>
```

The New job form does not offer reaction sets yet. The set's page in the browser shows the same results:

- the forward barrier, the reverse barrier and the reaction energy, as E, E+ZPE, H and G;
- an energy diagram and the rate constants from transition-state theory;
- whether the ends of the reaction path match your reactant and product.

![A reaction set's page with the energy diagram and the table of forward and reverse barriers, filled with the demo's placeholder values](../../../assets/screens/app-reaction-set.png)

You can choose how low vibrations count in G (**RRHO** or **Quasi-RRHO**), the standard state (**1 atm** or **1 mol/L**), and a **Wigner tunnelling correction**. For a step in which two molecules combine, choose 1 mol/L to get a rate constant. These treatments are provisional.

## Limits to know

- The workbench handles closed-shell molecules only, so it cannot find open-shell transition states such as radical reactions.
- It cannot build a guess from a reactant and a product.
- All values are for the gas phase.
