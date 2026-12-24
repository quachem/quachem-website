---
title: Editing proteins and crystals in 3D
description: Open a PDB entry or a crystal in the 3D editor, add hydrogens, cut out an active site, build supercells and slabs, and save the result.
---

The 3D editor opens proteins and crystals as well as small molecules. You can add hydrogens to a protein and cut out its active site, or build a supercell or a surface from a crystal, and save the result as a file.

Protonation, quantum regions, active-site models, space groups and slabs are unvalidated. Please check your work.

## Open a structure

On the **New job** form, under **Or start from**:

- Click **Upload a file**. Proteins (PDB or mmCIF) and crystals (CIF, POSCAR or extended XYZ) open in the 3D editor.
- Or type a PDB ID, such as `1L2Y`, into **Fetch a PDB entry** and click **Fetch from the RCSB**. The workbench sends only the ID, and you can turn lookups off in **Settings**.

Some tools are buttons, and the rest are short commands. Type a command into the line under the view and press Enter. Type `help` for the list, or `help slab` for one command. Ctrl+Z undoes an edit.

## Work on a protein

![The 3D editor with the PDB entry 1L2Y drawn as a cartoon, the panel with its chain, ligands and titratable residues, and the protonation states in the command output](../../../assets/screens/app-editor-protein.png)

1. Click a chain or a ligand in the panel on the right to select it.
2. Click **Add hydrogens at pH 7**, or type `protonate 6.5` for another pH. The editor prints each titratable residue with its predicted pKa. To set a state yourself, type for example `protonate resi 57 and chain A, HIE`.
3. Beside a ligand, click **Name the site** to put every residue within 6 Å of it into a group called `site`, which you can then use in commands.

To add a ligand:

1. Select the residues where it should go.
2. Type its SMILES string into **Add a ligand** and click **Add**, or click **Sketch a ligand** and draw it. The editor places it near your selection, where it has the fewest close contacts.
3. Drag it to move it, and hold Alt while you drag to turn it. Then type `clashes` to list contacts that are too close.

This is a starting position. The editor does not dock the ligand or score how well it binds.

To compute an active site as an ordinary molecule:

1. Type `qmregion` and a selection, for example `qmregion (byres within 4 of resi 9) and sidechain`, which takes the side chains near residue 9. The editor lists the bonds it cuts. It refuses a selection that cuts a peptide bond, a double bond or a bond to a metal, so choose side chains or a whole ligand. When you select whole residues, the refusal can give you a command for their side chains.
2. Type `cluster`. The editor adds a new structure that holds the region, with a hydrogen on each cut bond.
3. Click **Use this structure** to put it into the New job form.

A job's optimisation moves every atom of this model, so the edges can drift from where the protein held them. For a region that stays inside its protein, see [QM/MM on a protein](/docs/qm-mm-on-a-protein/).

### Select atoms

| You type | You select |
|---|---|
| `resi 57 and chain A` | residue 57 of chain A |
| `resn HEM` | every residue named HEM |
| `sidechain`, `backbone`, `solvent`, `organic` | that class of atoms |
| `within 4 of resn HEM` | atoms within 4 Å of HEM |
| `byres within 4 of resn HEM` | whole residues with an atom within 4 Å |

Join selections with `and`, `or` and `not`. `show cartoon`, `show sticks, resn HEM` and `hide sticks, solvent` change the drawing.

## Work on a crystal

![The 3D editor with the unit cell of quartz, its neighbouring cells drawn dimmed, the cell lengths and angles in the panel, and the space group in the command output](../../../assets/screens/app-editor-crystal.png)

| Command | What it does |
|---|---|
| `spacegroup` | finds the space group |
| `images 1 1 0` | draws the neighbouring cells along a and b |
| `primitive`, `conventional` | replaces the cell with the standard primitive or conventional cell |
| `supercell 2 2 1` | repeats the cell along a and b |
| `slab 1 0 0, layers 4, vacuum 15` | cuts a (100) surface with 4 layers and 15 Å of vacuum |
| `kpoints 0.2` | gives the k-point mesh for a spacing of 0.2 Å⁻¹ |

**The workbench cannot compute crystals yet.** It refuses a structure with a unit cell, because a molecular calculation would leave out the neighbouring cells. Until periodic calculations are available ([roadmap](/roadmap/#next)), save the structure and use it in another program. `cell none` removes the cell if you want the atoms as a molecule.

## Save the structure

Choose a format under **Save as**: XYZ, SDF, PDB, mmCIF, CIF, POSCAR, extended XYZ or the workbench's own structure record. **Use this structure** copies the structure into the New job form.

## From the command line

You can skip this section if you use the browser. The same commands run without the window:

```sh
uv run qcw edit fetch 1L2Y
uv run qcw edit run 1L2Y.cif -c "protonate" --out 1l2y-h.pdb --format pdb
uv run qcw edit run POSCAR -c "conventional" -c "supercell 2 2 2" --out POSCAR-222 --format poscar
```

## Limits to know

- A structure has at most 20,000 atoms. The project has not yet measured how the editor performs on large structures.
- The editor opens the first model of a PDB entry and the most occupied position of each atom, and prints what it left out.
- It refuses a CIF file with partly occupied sites.
