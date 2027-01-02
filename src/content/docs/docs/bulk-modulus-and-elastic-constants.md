---
title: Bulk modulus and elastic constants
description: Fit an equation of state for a crystal's equilibrium volume and bulk modulus, or strain its cell to get its elastic constants.
---

In this guide, you compute how stiff a crystal is. An equation of state gives the equilibrium volume, the lattice parameters at that volume and the bulk modulus, which says how strongly the crystal resists compression. Elastic constants say how it resists stretching and shearing in each direction.

Periodic DFT is unvalidated. Please check your work. The project has tested both fits with made-up energies and stresses, and has not yet run a real crystal through the whole calculation.

## 1. Relax the cell first

Both calculations start from a relaxed crystal.

1. Run a **Relax the cell** job on your crystal ([Computing a crystal or a slab](/docs/crystals-and-slabs/)).
2. Open the finished job's **Structure** tab, click **Edit as a new crystal**, then click **Use this structure** in the editor. The New job form opens with the relaxed crystal.
3. Choose the same method, basis set, k-point density and smearing as in the relaxation.

## 2. Choose the calculation

### Equation of state

1. Choose the task **Equation of state**.
2. Keep the provisional defaults or change them. **Number of volumes** is 7, and **Volume range (± %)** is 6, which means from 94% to 106% of the crystal's own volume.
3. Under **Atoms at each volume**, **Automatic** relaxes the atoms only when the crystal's symmetry leaves them free to move.

Each volume is one job.

### Elastic constants

1. Choose the task **Elastic constants**.
2. Keep **Largest strain (± %)** at 1, the provisional default, or change it. At 1, the workbench strains each direction by −1%, −0.5%, 0.5% and 1%.

Each strained cell is one job, and its atoms relax in the fixed cell. The crystal's symmetry decides how many jobs there are:

| Crystal system | Jobs |
|---|---|
| Cubic | 8 |
| Hexagonal or trigonal | 12 |
| Tetragonal | 16 |
| Orthorhombic, monoclinic or triclinic | 24 |

## 3. Check the size and submit

The panel on the right shows the number of jobs, the k-mesh that all of them share and the plane-wave mesh. For elastic constants, it also shows the space group and a rough CPU time for one single point of every job. Relaxing the atoms takes several single points for each job, so expect a multiple of that time.

Choose a target and click **Submit**. The jobs form a job set, and its page opens.

## 4. Read the equation of state

When the jobs have finished, the set's page shows:

- **Equilibrium volume, V₀**, and the cell at that volume;
- **Bulk modulus, B₀**, and its **Pressure derivative, B₀′**;
- a chart of the energies with the fitted third-order Birch-Murnaghan curve, and a table with the residual of each point.

The workbench scales the cell evenly, so the shape of the cell stays fixed. In a crystal that is not cubic, the shape can change under pressure, and the page says that this is left out.

## 5. Read the elastic constants

- **Bulk modulus** and **Shear modulus** are averages for a polycrystal: Hill's value, between those of Reuss and Voigt. **Young's modulus** and **Poisson's ratio** come from Hill's averages.
- **Mechanically stable** says whether the crystal resists every small strain.
- **The elastic matrix C (GPa)** shades the independent constants. The others follow from them by symmetry. The constants are in the axes of the conventional cell, which the page lists and which can differ from the axes of your file.
- **The independent constants (GPa)** lists each one with its standard error, and its value from the smaller and the larger strains alone. The two values should be close.
- **The stress of each strained cell (GPa)** lists the data behind the fit. A stress is positive when the cell wants to shrink.

If the project has an equation of state that started from the same crystal with the same settings, its bulk modulus appears on this page too. Compare it with Voigt's average.

## When there is no result

The page gives the reason. The usual ones are:

- **The cell was not relaxed.** An equation of state needs the lowest energy inside the range of volumes. Elastic constants need a starting stress of at most 0.1 GPa. Relax the cell with the same settings and start again.
- **Too few jobs finished.** An equation of state needs 5 finished volumes, and elastic constants need 3 finished strains of each strained component.

A warning on the page means that the fit worked and needs a closer look, for example because the points do not follow the curve closely.

## Save the result

Under **Export**, **Download for a paper (ZIP)** saves the fitted values, a folder for each job and the methods paragraph with its references. The button beside it saves the energies and volumes, or the constants and stresses, as CSV.

## From the command line

You can skip this section if you use the browser. Leave `task` out of the job file and add one of these tables:

```toml
[periodic]
method = "pbe"

[equation_of_state]      # or [elastic_constants]

[[crystal]]
file = "relaxed.cif"
```

`points` and `range_percent` change the volumes of an equation of state, and `max_strain_percent` changes the strains of elastic constants.

```sh
qcw periodic check stiffness.toml
qcw run stiffness.toml
qcw sets show <set id>
qcw sets equation-of-state <set id> --out volumes.csv
qcw sets elastic-constants <set id> --out constants.csv
```

`qcw periodic check` submits nothing. The [crystals guide in the repository](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/crystals.md) lists every key.

## Limits to know

- Each calculation takes one crystal. Slabs are refused, and so are fixed atoms for elastic constants.
- The atoms are at rest, without zero-point motion or temperature, so the values differ from those measured at room temperature.
- Soft crystals have small constants, and a small error in the stress is large beside them. They can need a higher plane-wave cutoff, `pw_cutoff_hartree` in the job file.
- With a D3(BJ) method, the cutoff of the dispersion energy can put small steps in the energies of an equation of state. Look at the residuals.
- The [limits of every crystal job](/docs/crystals-and-slabs/#limits-to-know) apply too.
