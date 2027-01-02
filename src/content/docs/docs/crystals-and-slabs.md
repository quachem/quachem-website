---
title: Computing a crystal or a slab
description: Read a crystal file, relax the structure, and read its band gap, band structure and density of states with periodic DFT.
---

In this guide, you compute a crystal, or a slab that models a surface, with periodic DFT. The job repeats the unit cell in space, so the result includes the neighbouring cells. You can get the energy, the band gap, the density of states, the band structure and the relaxed structure.

Periodic DFT is unvalidated. Please check your work. The project's [engine tests](https://github.com/quachem/quachem-workbench/tree/main/tests/engine) check the forces and the stress against the energy, and compare the GPU with the CPU ([evidence](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-23-periodic-gpu/README.md)). Results have not yet been compared with experiment.

## Before you start

- Crystals need the current engine image. If you updated the workbench, run `qcw engine build` once.
- Run your first crystal on your own computer. The workbench downloads a larger engine image when the first job needs it, so that job starts later than usual. For a workstation or a cluster, see [the limits](#limits-to-know).
- Start with a small cell, such as silicon with two atoms.

## 1. Give the crystal

1. Click **New job in this project**, then **Crystal or slab** at the top of the form.
2. Click **Choose crystal files** and choose a CIF, POSCAR or extended XYZ file. Every site must be fully occupied. You can also click **Build in the 3D editor** ([editing crystals](/docs/edit-proteins-and-crystals/#work-on-a-crystal)).
3. For a surface, tick **A slab, with its vacuum along c**.

## 2. Choose the calculation

1. Choose a task:
   - **Single point** computes the structure as you gave it.
   - **Relax the atoms** moves the atoms in a fixed cell. You can name atoms that stay fixed.
   - **Relax the cell** relaxes the atoms and the cell together. It does not accept a slab.
   - **Equation of state** and **Elastic constants** compute how stiff a relaxed crystal is ([guide](/docs/bulk-modulus-and-elastic-constants/)).
2. Keep the method PBE-D3(BJ) and the other settings, which are provisional, or change them.
3. For a metal, tick **Smear the occupations**. Metals are unvalidated. Please check your work.
4. Tick **Compute the band structure along the standard path** if you want the bands.
5. PBE band gaps are smaller than measured gaps. For a closer estimate, choose HSE06 or PBE0 under **Band gap with a hybrid functional**.

## 3. Check the size and submit

The **This job** panel shows the cell, the k-mesh and the plane-wave mesh. It warns you when the job is too large for a CPU, with a rough estimate of the memory and the time. The element with the tightest basis function sets the plane-wave mesh of the whole cell, so an oxide with two atoms can cost more than a larger crystal of silicon.

Choose a target and click **Submit**. With **Device** on **Automatic**, the job uses the target's GPU when the method and the elements are enabled there.

## 4. Read the result

- **Summary** gives the energy, the band gap, the space group, the density and the lattice.
- **Structure** shows the unit cell. **Edit as a new crystal** starts a new job from it.
- **Bands** and **Density of states** plot energies relative to the valence-band maximum.
- **Relaxation** lists the energy and the largest force at each step.
- **Export** saves the structure as CIF, POSCAR or extended XYZ, and the curves as CSV.
- **Provenance** records every setting with its source, and the device that ran the job.

## Compare crystals

- **Polymorphs:** add several crystals of one compound to the form. They become a job set, and its page lists the energy of each per formula unit, relative to the lowest.
- **Adsorption:** give one slab with a molecule on it, and type the molecule's atom numbers under **Adsorbate atoms**. The workbench runs the slab with the molecule, the slab alone and the molecule alone, and the set's page shows the adsorption energy.

## From the command line

You can skip this section if you use the browser. Save a job file beside your crystal file:

```toml
[periodic]
task = "relax-cell"
bands = true

[[crystal]]
file = "silicon.cif"
```

Check it, run it and save the results:

```sh
qcw periodic check silicon.toml
qcw run silicon.toml
qcw jobs crystal <job id> --format cif --out relaxed.cif
qcw jobs spectrum <job id> --kind dos --out dos.csv
```

`qcw periodic check` submits nothing. The [crystals guide in the repository](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/crystals.md) lists every key.

## Limits to know

- A cell has at most 200 atoms, no charge, an even number of electrons and no unpaired spins.
- Crystals that contain helium, neon or a metal other than lithium, magnesium, aluminium and zinc run on the CPU only. Some basis sets and settings also run on the CPU only, and the guide in the repository lists them.
- On a CPU, plan for about ten atoms. A single point took 8 hours for magnesium oxide (2 atoms) and 10 hours for quartz (9 atoms) on 8 threads. Expect relaxations of oxides to be slow, because each step repeats the calculation.
- The estimates of memory and time are for the CPU. The workbench cannot estimate a GPU job.
- Phonons, spin polarisation, charged cells, spin-orbit coupling and DFT+U are not available.
- On a workstation or a cluster, crystals need the engine image with its extra layers: `qcw targets image build <target> --variant cpu-full`, or `gpu-full` for GPU jobs. A cluster's own software needs PySCF 2.15 or later, ASE and spglib, and the workbench's setup of `~/quachem/env` does not install ASE and spglib.
- The demo's `stub` target does not run crystals.
