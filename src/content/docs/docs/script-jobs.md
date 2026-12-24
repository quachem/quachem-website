---
title: Your own PySCF scripts
description: Run a PySCF script you wrote as a job on any target, save a finished job as a script, and approve the scripts an AI agent submits.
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

## Save a finished job as a script

The workbench can write a finished calculation as the plain PySCF script that runs it again. You can read what a preset did, run it without the workbench, or change it and run your version.

1. Open the finished job and click the **Export** tab.
2. Under **PySCF script**, open **Read the script**, click **Download the script (.py)**, or click **Open as a script job** to load it into the New job form.

From the command line, `uv run qcw jobs script JOB_ID --out run.py` writes the same script, and the [download for a paper](/docs/writing-up-results/#download-for-a-paper) includes it.

- Every setting has its own line, with a comment that says whether you, the workbench or the method set it.
- The header gives the commands that install the package versions the job used, and lists anything the script does differently.
- When you run the script, it prints each number beside the job's own number and marks a difference that is larger than the workbench's tests allow.

This works for single points, optimisations, frequencies, UV-Vis spectra, NMR shieldings, transition states and relaxed scans. The project's [engine tests](https://github.com/quachem/quachem-workbench/blob/main/tests/engine/test_engine_saved_script.py) run each kind of script and compare its numbers with the job's. The workbench cannot save QM/MM jobs, failed jobs, scans with a point that did not converge and a few jobs with unusual core potentials, and the Export tab then gives the reason. Jobs from the demo's `stub` target have no script, because no calculation ran.

## Scripts from AI agents

Every script an agent submits waits for your approval, and the approval screen shows the whole script before the **Approve** button. You can turn this off in **Settings** or with **Don't ask again for scripts from my agents**. Settings can also switch script jobs off.

## Limits

- In the engine image, the script has no network, its job folder is read-only, and it can write only its working folder. On a cluster's own software it runs as an ordinary job under your account, without these limits.
- A script stops after 1440 minutes unless the job sets another limit (provisional).
- At most 256 KiB of script, 20 input files and 10 MiB of inputs.
- The [GPU memory share](/docs/getting-started/#gpu-memory) does not apply to script jobs.

The full guide is [docs/guides/script-jobs.md](https://github.com/quachem/quachem-workbench/blob/v0.9.0/docs/guides/script-jobs.md).
