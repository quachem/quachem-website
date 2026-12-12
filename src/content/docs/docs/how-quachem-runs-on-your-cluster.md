---
title: How Quachem runs on your cluster
description: Quachem Workbench runs jobs on a Slurm cluster with the cluster's own Python and PySCF, as ordinary sbatch jobs, with no container image.
---

Quachem Workbench runs jobs on a Slurm cluster with the cluster's own Python and PySCF. Nothing is installed for other users, and no container image is needed.

1. Quachem connects to the cluster over SSH as you, with your normal login.
2. It uses the cluster's own Python and PySCF modules. Everything it adds goes into one folder in your home directory, `~/quachem`, and nothing is installed for other users.
3. For each job it writes an ordinary Slurm script, submits it with `sbatch`, and reads the results back when the job ends. You can open the script from the job page.
4. Every result records the cluster's modules and package versions.

## Set up a cluster

Add the cluster on the **Targets and queues** page, or with `uv run qcw targets add-slurm hpc --host hpc.example.org --user you --root /home/you/scratch/qcw`, and connect to it. The workbench then checks the cluster's modules and its wheel collection, and asks:

> Quachem would like to launch these modules in your home folder on the cluster. Do you want that? You can also run them manually.

- **Yes** runs the commands over your login and shows their output.
- **Show the commands** lists them, so you can open a terminal with `ssh you@hpc.example.org`, paste them, and then click **Check again**.
- **Use an existing environment** takes the modules and the path of a venv or conda environment you already have.

On a cluster with a wheel collection, the commands load the newest `python` module that has every wheel the setup needs, make a venv in `~/quachem/env`, and install PySCF and its companions with `pip install --no-index`. From the command line, `uv run qcw targets setup-env hpc --show` prints them.

## What runs where

- The cluster needs Python 3.12 or later and PySCF 2.14.0 or later, and GPU jobs need GPU4PySCF 1.8.0 or later.
- r2SCAN-3c, ωB97X-3c and UV-Vis spectra need PySCF 2.15 or later. On PySCF 2.14 the workbench refuses them when you submit and says why; choose B3LYP-D3(BJ), PBE0-D3(BJ), ωB97X-V or Hartree-Fock there.
- r2SCAN-3c runs on the GPU only with a patch that the engine image carries, so on a cluster's own GPU4PySCF it runs on the CPU.
- Results from the cluster's PySCF carry the note "Results from the cluster's PySCF 2.14.0 are unvalidated. Please check your work." until the validation suite has run on that version.
- Your own scripts run as ordinary cluster jobs under your account, without the engine image's network and read-only limits. Scripts that an agent submits still wait for your approval.

The engine image stays available for workstations and for clusters that allow containers, as **Use the Quachem engine image (needs Apptainer or enroot)** on the target form.

## For cluster administrators

Each job is an ordinary sbatch script with no container. It loads the modules, activates the researcher's environment, checks the workbench's runner files against their SHA-256 sums, and runs `python -m qchem_workbench.runner` on the job folder. The workbench writes only to the researcher's home folder (`~/quachem/env` and `~/quachem/runner/<version>/`) and to the job folders the researcher chooses, and it polls the queue with one `squeue` at most every two minutes. [For cluster administrators](/docs/cluster-administrators/) lists every command, and the [guide in the repository](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/cluster-software.md) shows a sample job script.
