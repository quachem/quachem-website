---
title: Your own PySCF scripts
description: Run a PySCF script you wrote as a job on any target, report its energies and values, and approve the scripts an AI agent submits.
---

A script job runs a PySCF script that you, or an AI agent working for you, wrote. It runs in the engine image on any target, through the same queues and approvals as other jobs, and the workbench saves the script, its input files, its log and the engine versions with the result. The workbench checks no method or number in a script, so every script result carries the label "Computed by your script" and the note "Your own scripts are unvalidated. Please check your work."

## Write a script in the New job form

1. On the **New job** form, choose **Your script** under **Calculation**.
2. Start from one of the four templates (single point, optimisation, optimisation with frequencies, UV-Vis), type in the editor, or click **Upload a .py file**. The templates' methods are examples for you to change.
3. Add any input files the script reads, and choose the CPU or the GPU.
4. Add molecules if the script needs them. Each molecule becomes one job, and a script with no molecule runs once.
5. Submit the job. The job page shows the energies, structures and values the script reports, and lists the files it writes for download.

![The New job form with Your script chosen and the single-point template in the editor, with the note that your own scripts are unvalidated](../../../assets/screens/app-new-job-script.png)

## Report results with qcw_script

The engine image includes the `qcw_script` helper:

```python
import qcw_script as qcw
from pyscf import dft, gto

s = qcw.structure()
mol = gto.M(atom=s.atom, charge=s.charge, spin=s.spin, basis="def2-svp")
mf = dft.RKS(mol, xc="b3lyp").run()
qcw.report_energy(mf.e_tot, label="SCF energy", method="B3LYP/def2-SVP")
qcw.report_value("SCF converged", bool(mf.converged))
```

## Run a script from a job file

```toml
[script]
file = "single_point.py"
device = "cpu"

[[molecule]]
name = "water"
smiles = "O"
```

Run it with `uv run qcw run job.toml --out results --json`, then read the result with `uv run qcw jobs result JOB_ID` and copy its files with `uv run qcw jobs files JOB_ID --out results/files`. `uv run qcw scripts templates` lists the templates.

## Scripts from AI agents

Every script an agent submits waits for your approval, and the approval screen shows the whole script before the **Approve** button. You can turn this off in **Settings** or with **Don't ask again for scripts from my agents**. Settings can also switch script jobs off.

## Limits

- The script has no network, its job folder is read-only, and it can write only its working folder.
- A script stops after 1440 minutes unless the job sets another limit (provisional).
- At most 256 KiB of script, 20 input files and 10 MiB of inputs.
- The [GPU memory share](/docs/getting-started/#gpu-memory) does not apply to script jobs.

The full guide is [docs/guides/script-jobs.md](https://github.com/quachem/quachem-workbench/blob/v0.7.0/docs/guides/script-jobs.md).
