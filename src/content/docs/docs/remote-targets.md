---
title: Remote workstations and clusters
description: Run jobs on a Linux workstation over SSH or on a Slurm cluster.
---

The workbench can send jobs over SSH to a Linux workstation, which runs them in Docker or Apptainer containers, and to a cluster that uses the Slurm job scheduler. On a cluster, jobs run with the cluster's own Python and PySCF modules as ordinary sbatch jobs, with no container image ([How Quachem runs on your cluster](/docs/how-quachem-runs-on-your-cluster/)); the engine image with Apptainer or with Pyxis and enroot is optional. Each machine that runs jobs is called a target. The workbench keeps one SSH connection open per target, and you open and approve each connection yourself. If the connection drops, the jobs keep running on the remote machine, and the workbench collects their results when you reconnect.

If your cluster has an Open OnDemand website, you can sign in there in place of SSH ([Clusters with an Open OnDemand website](/docs/open-ondemand/)).

The full reference is [docs/guides/remote-targets.md](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/remote-targets.md) in the repository.

If your cluster's administrators ask what the workbench runs on their login nodes and how often, send them [For cluster administrators](/docs/cluster-administrators/).

## Add a workstation

```sh
qcw targets add-ssh ws --host ws.example.org --user alex \
  --root /home/alex/qcw --runtime docker
```

- `--root` is the workbench's folder on the workstation, as an absolute path.
- Without `--image`, jobs use the engine image that `qcw targets image build ws` puts on the workstation (see below). `--image` names a Docker image that is already there.
- `--runtime apptainer --image /path/to/engine.sif` uses Apptainer instead of Docker.
- `--key FILE` sets the private key file to use. The workbench also reads `~/.ssh/config`, for example for ProxyJump.
- `--max-concurrent N` sets how many jobs run at once (default 1).

## Set up a cluster from its address

If you do not know your cluster's Slurm settings, the workbench can find them.

1. Open **Targets and queues**, click **Add a target** and choose **Slurm cluster: find the settings for me**.
2. Enter a name for the cluster, the address you use with ssh and your user name there. Click **Connect and look**, then answer the login prompts ([Log in](#log-in)).
3. Read the proposed settings. The workbench proposes the account, partition, folder, time limit, memory and GPUs, with a reason for each, and you can change any of them. If you have several accounts, it asks which one to charge.
4. To try the settings, click **Show the test job**, read the script and click **Submit the test job**. The job asks for 1 CPU and 2 minutes, and for one GPU if your settings use GPUs. If Slurm refuses it, you see Slurm's message.
5. Click **Save this cluster**.

![The Targets and queues page with the form that sets up a Slurm cluster from a name, its address and a user name](../../../assets/screens/app-add-cluster.png)

To find the settings, the workbench runs commands on the login node that only read ([the list](/docs/cluster-administrators/#commands-on-the-login-node)). When one gives no answer, it tries another way and goes on. If something is missing, it writes a short text that you can send to the cluster's support. The text leaves out your user name, home folder and addresses.

After you save the cluster, the workbench offers to set up PySCF there if it is not ready ([how that works](/docs/how-quachem-runs-on-your-cluster/#set-up-a-cluster)).

From the command line:

```sh
qcw targets discover start hpc --host hpc.example.org --user you --wait 300
qcw targets discover test hpc
qcw targets discover accept hpc
```

`qcw targets discover test` shows the script and asks before it submits the job. To change a setting, add an option such as `--account` or `--partition` to `test` and `accept`.

## Add a cluster yourself

If you know the settings, choose **Cluster or workstation: enter the settings myself** on the same page, or use the command line:

```sh
qcw targets add-slurm hpc --host hpc.example.org --user clg_x \
  --root /home/clg_x/scratch/qcw --partition compute
```

After you connect, the workbench checks the cluster and proposes the commands that set up `~/quachem/env` with the cluster's own Python and PySCF. The targets page asks before it runs them, and `qcw targets setup-env hpc` runs them from the command line (`--show` prints them). If the cluster's PySCF is older than 2.15, `--with uv` installs a newer one in your home folder ([when the cluster's PySCF is older](/docs/how-quachem-runs-on-your-cluster/#when-the-clusters-pyscf-is-older)).

- `--partition` and `--account` set the Slurm partition and account.
- `--runtime apptainer` runs the engine image with Apptainer instead, and `--runtime enroot` with `srun --container-image` (Pyxis and enroot). Both need the engine image on the cluster (see below). The default is `--runtime cluster`, the cluster's own software.
- `--cpus-per-job` (default 8), `--mem` (16G by default, a provisional value), `--time-limit` (24:00:00 by default, a provisional value), `--gpus` and `--gpu-type` set the resources that each job requests.
- `--directive --qos=normal` adds an extra `#SBATCH` line to the batch script.

## Log in

1. Run `qcw targets connect hpc --wait 300`.
2. Switch to the workbench window, which first shows the host's key fingerprint. Trust it only if it matches the fingerprint your institution publishes for that machine.
3. Answer the password, Duo or device-code prompts in the dialog that the workbench opens for each one. If you close a dialog, the bell at the top of the window lists the prompt. The workbench never shows these prompts in the terminal.
4. Open **Targets and queues** to see the connection. The state `connected` means the workbench can submit and check jobs on that target.

![The Targets and queues page, with each target's state, queue, jobs at once, run windows and GPU memory per job](../../../assets/screens/app-targets.png)

## Put the engine image on the target

This step is only for a target that runs the engine image (`--runtime docker`, `apptainer` or `enroot`).

```sh
qcw targets image build hpc
```

Where the target can reach the GitHub Container Registry, it downloads the published engine image for its architecture by digest: Docker pulls it, Apptainer builds a SIF file from it, and an enroot cluster downloads its layers and packs them into a `.sqsh` file with `mksquashfs`. Otherwise the workbench uploads the image from your computer and checks its SHA-256 checksum on the remote machine. On a cluster, these builds run as a Slurm job, because other users share the login nodes. The target gets the gpu image if its jobs have NVIDIA GPUs and the cpu image otherwise; `--variant cpu-full` or `gpu-full` adds the layers that [QM/MM](/docs/qm-mm-on-a-protein/) and [crystals](/docs/crystals-and-slabs/) need. An arm64 cluster with NVIDIA GH200 nodes gets an arm64 gpu image, which has not yet run a job on a GH200. Run `qcw targets show hpc` to follow the build.

## Run a job

On the **New job** form, choose the remote target under **Where and when**. The job page has **View job script**, which shows the batch script the workbench wrote. To add a target from there, click **Add a target**, which opens the same choices in a dialog, connects the new target, shows its login prompts and selects it for the job. Jobs submitted from the command line to a cluster wait for your approval in the workbench window.

The job page shows the job's last known state and when it was confirmed. If your login session ends, the job keeps running. When you connect again, the workbench reads the job's state from the Slurm commands `squeue` and `sacct` and from the job folder.

## Try it without an engine image

If you add `--stub` to `add-ssh` or `add-slurm`, the target runs no calculation. Each remote job waits a moment, and the workbench then writes a placeholder result that is labelled as such, so you can rehearse the whole process before you set up the engine.

## Limits to know

- A cluster that you are setting up from its address is kept until you save it or stop, or until the workbench closes. Some sites enforce rules that only a submitted job shows, so run the test job.
- Workstations must run Linux with Docker or Apptainer.
- GH200 results are unvalidated. Please check your work. On an arm64 machine with an older NVIDIA GPU, jobs run on the CPU.
- GPU jobs through Pyxis and enroot are untested until a cluster with supported GPUs is available.
- The workbench does not delete job folders on the remote machine, so the cluster's own rules for clearing old files from scratch storage apply.
- On a Slurm cluster, a run window sets the earliest time a job can start, and Slurm may start the job later if the cluster is busy.
