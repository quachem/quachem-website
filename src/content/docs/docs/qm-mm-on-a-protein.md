---
title: QM/MM on a protein
description: Prepare a protein from a PDB file, choose its quantum region and compute it with DFT inside the rest of the protein.
---

A QM/MM job computes the part of a protein you care about, the quantum region, with DFT, and describes the rest of the protein and its water with an Amber force field. In this guide, you prepare a small protein, choose a quantum region and run the job.

QM/MM is unvalidated. Please check your work. The project's [engine tests](https://github.com/quachem/quachem-workbench/blob/main/tests/engine/test_engine_qmmm_total.py) check that the forces match the energy, and energies have not yet been compared with published QM/MM results.

## Before you start

QM/MM needs an engine image with the QM/MM layer.

- **On your own computer,** the workbench downloads the larger image when a job first needs it.
- **On a workstation or a cluster that runs the engine image,** run `uv run qcw targets image build hpc --variant cpu-full`, or `gpu-full` for GPU jobs.
- **On a cluster's own software,** QM/MM is not available, because neither setup installs OpenMM.

## 1. Prepare the protein

1. Click **New job in this project**, then **Protein (QM/MM)** at the top of the form.
2. Under **Prepare a protein**, choose a PDB or mmCIF file. `uv run qcw edit fetch 1L2Y` downloads one from the RCSB Protein Data Bank; 1L2Y is Trp-cage, a protein of 20 residues (Neidigh et al., *Nat. Struct. Biol.* 2002, 9, 425).
3. Set the pH, which is 7.0 unless you change it, and click **Submit**.

The job adds missing atoms, chooses each residue's protonation state from its predicted pKa, adds hydrogens and an 8 Å layer of water, and relaxes the hydrogens and the water. Its page lists each pKa and state. Check the residues near your active site, because a wrong state changes the result.

The preparation does not build missing residues. It leaves a chain break and lists it. It also **removes ligands and cofactors** and keeps only water and ions.

## 2. Choose the quantum region

1. On the preparation's page, click **Start QM/MM from this structure**.
2. Click **Choose the quantum region in the 3D editor**.
3. Type `qmregion` and a selection. `qmregion resi 9 and sidechain` takes the side chain of aspartate 9. The editor prints the number of atoms, the charge and the bonds it cuts.
4. Click **Use this quantum region**. The form adds it as a setup, checks it, and says how many bonds it cuts and how many atoms can move.

![The 3D editor on a small prepared system, with the side chain of an aspartate chosen as the quantum region and the button Use this quantum region](../../../assets/screens/app-quantum-region.png)

The editor refuses a region that the job could not run and says why. When a region cuts peptide bonds, it can also give you a command that works. These rules help:

- Cut only single bonds, with a saturated carbon on the quantum side. The CA-CB bond at the start of a side chain is the usual choice.
- Include a metal's whole coordination shell.
- Keep the region to 150 atoms or fewer, with the hydrogens that cap the cut bonds.

To include the neighbours, use `qmregion (byres within 4 of resi 9) and sidechain`, which takes the side chain of every residue with an atom within 4 Å. A proline side chain is bonded to the backbone nitrogen, so leave prolines out, for example with `and not resn PRO`. [Editing proteins and crystals in 3D](/docs/edit-proteins-and-crystals/#select-atoms) lists more selections.

## 3. Run the job

1. Choose **Single point** or **Optimisation**. An optimisation moves the quantum region and the whole residues and waters within 5 Å of it.
2. Keep the method ωB97X-3c and the other settings, which are all provisional, or change them.
3. To compare several regions, choose another in the 3D editor. Several setups make a job set.
4. Choose a target and click **Submit**.

![The QM/MM form with a protein system and the quantum region chosen in the 3D editor, the message that the setup can run, and the method, boundary and movable-radius settings](../../../assets/screens/app-qmmm-job.png)

## 4. Read the result

The **Energies** tab gives the total energy and its parts: the quantum region in the field of the protein, the classical energy, and the contact between the two.

- Compare energies only between jobs with the same **Partition hash**, which means the same system, quantum atoms, boundary and fixed atoms.
- Each energy belongs to one arrangement of the protein. Energies from different starting structures can differ by tens of kJ/mol.

## From the command line

Save the prepared system and write the setup:

```sh
uv run qcw jobs system <job id> > 1L2Y.system.json
uv run qcw edit run 1L2Y.system.json -c "qmregion resi 9 and sidechain" \
  --out asp9.qmmm.json --format qmmm
```

Then name both in a job file:

```toml
[qmmm]
system = "1L2Y.system.json"
setup = ["asp9.qmmm.json"]
task = "opt"
```

Check the setup with `uv run qcw qmmm check 1L2Y.system.json asp9.qmmm.json`, run the file with `uv run qcw run qmmm.toml`, and read the energies with `uv run qcw jobs result <job id>`. The [QM/MM guide in the repository](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/qmmm.md) lists every key.

## Limits to know

- A system has at most 20,000 atoms with its water, and an optimisation moves at most 500.
- The workbench cannot yet prepare a protein with its ligand or cofactor.
- QM/MM jobs are single points and optimisations. Frequencies, transition states and spectra are not available.
- The quantum region polarises in the field of the protein, and the protein does not respond to it.
- Metals are unvalidated. High-spin transition metals may fail to converge: an iron(II) test case did not.
- The demo's `stub` target does not run protein jobs.
