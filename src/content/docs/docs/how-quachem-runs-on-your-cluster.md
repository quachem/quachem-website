---
title: How Quachem runs on your cluster
description: Quachem Workbench runs jobs on a Slurm cluster with the cluster's own Python and PySCF, as ordinary sbatch jobs, with no container image.
---

Quachem Workbench runs jobs on a Slurm cluster with the cluster's own Python and PySCF. Nothing is installed for other users, and no container image is needed.

1. Quachem connects to the cluster as you, with your normal login, over SSH or through the cluster's [Open OnDemand website](/docs/open-ondemand/).
2. It uses the cluster's own Python and PySCF modules, or [a newer PySCF installed with uv](#when-the-clusters-pyscf-is-older) if you choose that. Everything it adds goes into one folder in your home directory, `~/quachem`, and nothing is installed for other users.
3. For each job it writes an ordinary Slurm script, submits it with `sbatch`, and reads the results back when the job ends. You can open the script from the job page.
4. Every result records the cluster's modules and package versions.

## Set up a cluster

Give the workbench the cluster's address and let it [find the settings](/docs/remote-targets/#set-up-a-cluster-from-its-address), or enter them yourself on the **Targets and queues** page or with `qcw targets add-slurm hpc --host hpc.example.org --user you --root /home/you/scratch/qcw`, and connect to it. The workbench then checks the cluster's modules and its wheel collection, and asks:

> Quachem would like to launch these modules in your home folder on the cluster. Do you want that? You can also run them manually.

- **Yes** runs the commands over your login and shows their output.
- **Show the commands** lists them, so you can open a terminal with `ssh you@hpc.example.org` or from the Open OnDemand website, paste them, and then click **Check again**.
- **Use an existing environment** takes the modules and the path of a venv or conda environment you already have.

On a cluster with a wheel collection, the commands load the newest `python` module that has every wheel the setup needs, make a venv in `~/quachem/env`, and install PySCF and its companions with `pip install --no-index`. From the command line, `qcw targets setup-env hpc --show` prints them.

Without a wheel collection, pip installs the packages from the Python Package Index (PyPI).

## Use the cluster's Quachem module

A cluster's operators can install PySCF 2.15 and the engine's other packages once for every user, as a module named `quachem-engine`. If your cluster has it, you install nothing yourself. The workbench finds it when you connect and proposes it first when you set up the cluster from its address.

On an existing target, under **Where Python and PySCF come from**, choose **Use the cluster's Quachem module**, or run `qcw targets set hpc --setup module`. The target then reads, for example, "Ready: quachem-engine/0.11.0, Python 3.12.16, PySCF 2.15.1."

If your cluster does not have it, you can send its support the [page for administrators](/docs/cluster-administrators/#install-pyscf-once-for-everyone).

## When the cluster's PySCF is older

Many clusters provide PySCF 2.14, which cannot run r2SCAN-3c, ωB97X-3c, UV-Vis spectra or NMR shifts. You can choose a second setup, which installs the engine image's own package versions, PySCF 2.15.1 among them, in your home folder. No container is involved.

1. On the target, under **How to set up ~/quachem/env**, choose **Use uv and the engine's packages**.
2. Click **Yes** to run the commands, or open **Show the commands** to run them yourself.

From the command line, `qcw targets setup-env hpc --with uv` does the same, and `--show` prints the commands. The setup downloads [uv](https://docs.astral.sh/uv/), a tool that installs Python packages, and uses it to install Python 3.12 and the packages into `~/quachem`. The target then reads, for example, "Ready: uv environment, Python 3.12.16, PySCF 2.15.1."

- The login node must be able to reach github.com and pypi.org. The workbench checks this and says when it cannot.
- Allow up to 1 GB in your home folder.
- This setup is for CPU jobs only. The workbench refuses it for a target whose jobs ask for GPUs.
- Results carry the note "Results from PySCF 2.15.1 installed with uv on the cluster are unvalidated. Please check your work."

On a university cluster on 21 December 2026 the setup took 54 seconds, and the energy of a water molecule with r2SCAN-3c matched the engine image's to 3e-14 Eh ([evidence](https://github.com/quachem/quachem-workbench/blob/main/docs/evidence/2026-12-21-uv-setup-cluster/README.md)). To go back, run `qcw targets setup-env hpc --with cluster`.

## What runs where

- The cluster needs Python 3.12 or later and PySCF 2.14.0 or later, and GPU jobs need GPU4PySCF 1.8.0 or later.
- r2SCAN-3c, ωB97X-3c and UV-Vis spectra need PySCF 2.15 or later. On PySCF 2.14 the workbench refuses them when you submit and says why; choose B3LYP-D3(BJ), PBE0-D3(BJ), ωB97X-V or Hartree-Fock there, or use the [uv setup](#when-the-clusters-pyscf-is-older).
- NMR shifts need PySCF 2.15 or later and the pyscf-properties package. The uv setup and the `quachem-engine` module have both, and the setup from the cluster's packages does not install pyscf-properties.
- QM/MM jobs need the engine image, because neither setup installs OpenMM, and the `quachem-engine` module does not have it.
- Crystals need PySCF 2.15 or later, ASE and spglib. Neither setup installs ASE and spglib, and the `quachem-engine` module does not have them, so use the engine image or an environment of your own that has them.
- r2SCAN-3c runs on the GPU only with a patch that the engine image carries, so on a cluster's own GPU4PySCF it runs on the CPU.
- Results from the cluster's PySCF carry the note "Results from the cluster's PySCF 2.14.0 are unvalidated. Please check your work." until the validation suite has run on that version.
- Your own scripts run as ordinary cluster jobs under your account, without the engine image's network and read-only limits. Scripts that an agent submits still wait for your approval.

The engine image stays available for workstations and for clusters that allow containers, as **Use the Quachem engine image (needs Apptainer or enroot)** on the target form.

## For cluster administrators

Each job is an ordinary sbatch script with no container. It loads the modules if the setup uses any, activates the researcher's environment, checks the workbench's runner files against their SHA-256 sums, and runs `python -m qchem_workbench.runner` on the job folder. The workbench puts its files in `~/quachem` in the researcher's home folder and in the job folders the researcher chooses, and it polls the queue with one `squeue` at most every two minutes. [For cluster administrators](/docs/cluster-administrators/) lists every command and has a [summary for a security team](/docs/cluster-administrators/#summary-for-a-security-team), and the [guide in the repository](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/cluster-software.md) shows a sample job script.
