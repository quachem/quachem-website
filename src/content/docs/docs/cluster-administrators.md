---
title: For cluster administrators
description: Which commands Quachem Workbench runs on a Slurm login node, how often, over how many SSH connections, what it adds to a researcher's home folder, a summary for a security team, and what its optional image builds for Apptainer and for Pyxis and enroot need.
---

Quachem Workbench submits a researcher's calculations to Slurm over SSH, from a service on the researcher's own computer. This page lists what that service runs on the login node. Its links point at the code of the [current release](https://github.com/quachem/quachem-workbench/releases), so their line numbers match the code a researcher installs. A researcher can also connect [through your Open OnDemand website](#open-ondemand), which runs the same commands.

## Summary for a security team

Quachem Workbench runs on the researcher's own computer. It reaches the cluster over SSH, or through your Open OnDemand website if the researcher chooses that, and runs quantum-chemistry jobs through Slurm. Each point links to the file that shows it.

**Who it runs as.** Every command runs in the researcher's own login, under their account and permissions ([`remote/session.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/session.py)). It uses no `sudo`, installs nothing system-wide, and needs no service or open port on the cluster. SSH passwords and login codes are typed in the workbench window and are not written to its logs, events or files. A password for your Open OnDemand website is typed into the website itself ([tests](https://github.com/quachem/quachem-workbench/blob/v0.12.0/tests/invariants/test_login_secrets.py)).

**What it runs.** On the login node it runs short commands: a check after each login, file copies with `tar`, and Slurm's own commands ([full list](#commands-on-the-login-node)). Calculations run in ordinary `sbatch` jobs on compute nodes ([`remote/jobscript.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/jobscript.py)). The researcher starts the one-time setup of the Python environment, which runs on the login node, and can read its commands first or run them by hand.

**What it puts on the cluster.** The Python environment is `~/quachem/env`, and the workbench's job runner is `~/quachem/runner/<version>/`. The uv setup also uses `~/quachem/bin`, `~/quachem/python` and `~/quachem/cache`. Jobs, and the engine image where one is used, go in the folder the researcher chose for the target.

**What it downloads, and what is checked.** The setup the researcher chooses decides this ([`remote/environment.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/environment.py)):

| Setup | Downloads to the cluster | Check |
|---|---|---|
| Cluster packages (the default), with a site wheel collection | Nothing from the internet: `pip install --no-index` | pip installs what your collection holds. The workbench checks no hashes of its own. |
| Cluster packages (the default), without a wheel collection | PySCF and its companions from pip's package index, normally pypi.org | The workbench pins no versions or hashes here. It requires ready-built wheels for the compiled packages. |
| uv (the researcher's choice) | uv from github.com | A SHA-256 pinned in the workbench |
| | Python 3.12, fetched by uv | uv chooses the build. The workbench pins no hash for it. |
| | Python packages from pypi.org, and one source archive from github.com | Exact versions with a SHA-256 for every file ([`requirements.lock`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/container/engine/requirements.lock), [`build.lock`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/container/engine/build.lock)) |
| Your `quachem-engine` module, if you install one | Nothing | [You choose and check the packages](#install-pyscf-once-for-everyone) |
| Engine image (the researcher's choice) | The image from ghcr.io, or a copy from the researcher's computer | The image is requested by its SHA-256 digest, and a copy's SHA-256 is checked after the upload. |

After each login the workbench also tests what the login node can reach, with one web request each to ghcr.io and, when jobs use the cluster's software, to github.com and pypi.org.

**The workbench's own code.** The job runner is copied over SSH as readable Python files. A `SHA256SUMS` file is checked after the copy and again at the start of every job, and a job stops if a file has changed ([`remote/runner_files.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/runner_files.py)).

**Researchers' own scripts.** A researcher can submit their own PySCF script. With the cluster's software it runs as any batch job they could submit themselves, with their permissions and the node's network. Scripts that a labelled AI agent submits wait for the researcher's approval unless the researcher has turned that off.

**What it never does.**

- It never runs calculations on the login node.
- It never leaves a program of its own running on the login node when the connection closes.
- It never deletes job folders, so your purge rules apply. It does replace its own `~/quachem/env` when the researcher sets it up again, and its own runner folder when a file there has changed.

## No container image needed

By default the workbench runs each job with your cluster's own Python and PySCF modules, as an ordinary sbatch script with no container ([How Quachem runs on your cluster](/docs/how-quachem-runs-on-your-cluster/)). It installs nothing system-wide. If your PySCF is older than 2.15, the researcher can choose a second setup that installs a newer one in their home folder with uv ([what it downloads](#summary-for-a-security-team)). In the researcher's home folder the default setup writes `~/quachem/env`, a venv made from your modules with `pip install --no-index` from your wheel collection (after the researcher agrees, or by the researcher's own hand), and `~/quachem/runner/<version>/`, its job runner as plain Python files with a `SHA256SUMS` file that every job checks. A researcher may name an environment of their own instead. The engine image and its build, described below, are optional.

## Install PySCF once for everyone

You can install PySCF 2.15 and the other packages the jobs need as one module, `quachem-engine`. Researchers then share one copy with the same versions and need no environment of their own. This is optional.

The project gives you no compiled files. You get:

- a [list of the packages](https://github.com/quachem/quachem-workbench/blob/v0.12.0/cluster-module/packages.md) with their versions: 24 for CPU jobs, 7 build tools and 5 optional GPU packages. All of them come from pypi.org except the source of pyscf-properties, which comes from github.com;
- [lock files](https://github.com/quachem/quachem-workbench/blob/v0.12.0/container/engine/requirements.lock) with the SHA-256 of every file;
- a [module file](https://github.com/quachem/quachem-workbench/blob/v0.12.0/cluster-module/quachem-engine.tcl) for Lmod and Environment Modules;
- an optional [script](https://github.com/quachem/quachem-workbench/blob/v0.12.0/cluster-module/install.sh), which needs no root.

You can install the packages with your own tools, because the workbench only looks for the module's name and runs its `python`. To see what the script would do, download `quachem-engine-module-<version>.tar.gz` from the [latest release](https://github.com/quachem/quachem-workbench/releases/latest), unpack it and run:

```sh
./install.sh --prefix /apps/quachem --dry-run
```

It prints every package and command and runs nothing. Without `--dry-run` it installs about 400 MB. The [instructions](https://github.com/quachem/quachem-workbench/blob/v0.12.0/cluster-module/README.md) cover updates and removal.

On a university cluster on 31 December 2026, a water molecule with r2SCAN-3c run through the module matched the engine image's energy to 4e-14 Eh ([evidence](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/evidence/2026-12-31-shared-module/README.md)). The GPU packages are untested.

## Less load on the scheduler

One aim of the workbench is to reduce the load that researchers' programs put on a cluster. More people now let AI agents or scripts submit several jobs at once, and each of those programs would otherwise poll the scheduler on its own. The workbench's service polls once per target for all of the researcher's unfinished jobs, with one `squeue -u` and one `sacct -j` for the jobs that left the queue, at most every 120 s and backing off to 600 s while nothing changes ([the polling schedule](#the-polling-schedule)). Agents and scripts submit and read jobs through the `qcw` command line, which talks only to that service, so they never run Slurm commands themselves. A command-line submission above the researcher's limits waits for approval in the workbench window ([the command line and AI agents](#the-command-line-and-ai-agents)).

The workbench leaves scheduling to Slurm. It hands a delayed start to Slurm with `sbatch --begin` ([commands](#commands-on-the-login-node)), gives each job the time limit the researcher set ([the batch job](#the-batch-job)), and keeps no more jobs with Slurm at once than the target's limit, which the researcher sets ([the numbers](#the-numbers)). When a researcher chooses the engine image, it builds the image in a Slurm job on a compute node ([Apptainer](#the-apptainer-image-build), [enroot](#the-enroot-image-build)).

## The numbers

| Setting | Value | Source |
|---|---|---|
| Shortest interval between polls of a target | 120 s, the default and the lowest value allowed | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/jobs/targets.py#L225) |
| Back-off | the interval doubles after each poll that finds no change | [`remote/polling.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/polling.py#L126-L130) |
| Longest interval | 600 s by default, settable from 120 s to 7200 s | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/jobs/targets.py#L228) |
| Scheduler commands per poll | one `squeue`, then one `sacct` for jobs that left the queue | [`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L414-L451) |
| SSH connections per target | one interactive login, plus one to an automation host if configured | [`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hub.py#L1-L16) |
| SSH keepalive | every 30 s, dead after 4 missed replies | [`remote/session.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/session.py#L43-L44) |
| Command timeout | 60 s; a timeout closes only that channel | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/jobs/targets.py#L232) |
| Jobs held by Slurm at once | the target's limit (`--max-concurrent`, 4 when the target is added with `qcw targets add-slurm`), one `sbatch` per job | [`cli/admin_cmds.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/cli/admin_cmds.py#L788) |
| Automatic reconnection | off by default | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/jobs/targets.py#L224) |
| Image build job | 4 CPUs, 16 GB, 2 hours, in the target's partition and account | [`remote/images.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/images.py#L135) |

The 600 s maximum, the keepalive and the build job's resources are provisional. The decision record gives the reasons for [the polling limits](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/decisions.md#polling-slurm-and-reconciling-after-a-drop), [the keepalive](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/decisions.md#host-keys-prompts-and-keepalive) and [running the image build as a Slurm job](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/decisions.md#engine-images-on-remote-targets).

## Commands on the login node

Each command is a fixed list of words with no shell syntax ([`remote/commands.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/commands.py)). `<root>` is the researcher's folder on the cluster, and `<job folder>` is `<root>/jobs/<job id>`.

| When | Command | How often |
|---|---|---|
| After login | one `bash -lc` probe that loads the modules and reports `id -un`, `nproc`, which of `sbatch squeue sacct scancel scontrol srun tar apptainer enroot mksquashfs docker setsid nvidia-smi` are on `PATH`, the GPUs, the CPU architecture from `uname -m`, whether `curl https://ghcr.io/v2/` gets an answer within 10 s, and the image file's size and digest ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/commands.py#L221-L248)) | once per login and after an image build |
| After login, with the cluster's own software | a second `bash -lc` check that reports the home folder, the module system, the `python`, `scipy-stack` and `quachem-engine` modules, what the newest `quachem-engine` holds, the wheels that `avail_wheels` lists, `uname -m`, the glibc version, whether github.com and pypi.org answer within 8 s, and the packages in the environment; then a copy of the job runner if this version is not there yet ([`remote/environment.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/environment.py)) | once per login, and when the researcher clicks **Check again** |
| Environment setup | the commands of the [chosen setup](/docs/how-quachem-runs-on-your-cluster/#set-up-a-cluster), in one `bash -lc` that stops at the first failure | when the researcher starts it |
| Setting up a cluster from its address | read-only checks, each in its own `bash -lc` with a time limit: `scontrol show config` and `scontrol show partition`, `sacctmgr show assoc` for the researcher and `sacctmgr show qos` (`sshare -U` or `sbatch --test-only` when `sacctmgr` gives no accounts), `sinfo`, `id -Gn`, `df` on the researcher's home, scratch and project folders, `quota -s` or `diskusage_report`, and `srun --help`, which starts no job; and the software check of the row above ([`remote/discovery.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/discovery.py)) | once after the login, and when the researcher clicks **Look again** |
| Test job of that setup | `sbatch --test-only` with the full settings, then one `sbatch` for a job of 1 CPU, 2 minutes and 500 MB, with one GPU when the settings use GPUs ([`remote/cluster_test.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/cluster_test.py)) | when the researcher has seen the script and submits it |
| Submission | `mkdir -p <job folder>`, `tar -xf - -C <job folder>`, `sbatch --parsable [--begin=now+<seconds>] <job folder>/job.sh` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L263-L272)) | once per job |
| Poll | `squeue -u <user> -h -o %i:%j:%T:%r` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L421)) | at most once per interval, for all tracked jobs |
| Jobs that left the queue | `sacct -j <id>,<id>,... -n -P -o JobID,JobName,State,ExitCode,Reason`, which lists job steps so that a step killed for memory shows, or the same with `-X` where an automation host's guard is older than version 3 ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L453-L464)) | in the same poll |
| Accounting disabled | `scontrol -o show job <id>` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L468-L476)) | in the same poll, per job |
| Running job | `tail -c +<byte> <job folder>/output/progress.jsonl` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/remote_common.py#L170-L198)) | at most once per poll |
| Finished job, or one neither Slurm nor accounting knows | `tar -cf - -C <job folder> output qcw-state` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/remote_common.py#L124-L168)) | once, again only if the copy is cut off |
| Cancel | `scancel <id>` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L548-L558)) | once per cancel |
| New start time or lower priority | `scontrol update JobId=<id> StartTime=now+<seconds>` or `Nice=<0 to 10000>` ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L560-L604)) | once per change |
| Image build | see [Apptainer](#the-apptainer-image-build) and [enroot](#the-enroot-image-build) | once per build |

The workbench sends no `srun` or `salloc` from the login node (an enroot job's own script runs `srun` inside its allocation), starts no long-running process on the login node, and refuses `--array` and `--requeue` in extra `#SBATCH` lines ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/jobs/targets.py#L57-L62)).

## The polling schedule

All scheduler commands for a target pass through one poll gate ([`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hub.py#L200-L214)), so ten queued jobs cost the same `squeue` as one.

- The interval returns to the minimum after a change, submission, cancel or failed poll, and the next poll still waits the minimum from the last one ([`remote/polling.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/polling.py#L126-L137)).
- A failed poll counts, and the time of the last poll is saved to disk, so a restarted service does not poll early ([`remote/polling.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/polling.py#L1-L19)).
- Finished jobs are not polled, and a target with no unfinished jobs gets no poll ([`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L360-L364)).
- A new job counts as pending until the minimum interval has passed, so a submission does not trigger an immediate `squeue` ([`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L370-L380)).
- Image-build checks take turns with job polls through the same gate ([`remote/images.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/images.py#L1526-L1597)).
- If agent-labelled and unlabelled jobs leave the queue in the same poll, the workbench sends one `sacct` for each group, because they may use different connections ([`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/executors/slurm.py#L435-L450)).

Two invariant tests check the gate, including while an image builds ([`test_invariants.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/tests/invariants/test_invariants.py#L1218)). Submissions, cancels, edits and the **Check the automation host** button, which runs one `squeue` there, go outside the gate because the researcher starts them ([`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hub.py#L598-L681)).

### Raising the interval

The intervals are part of the researcher's target settings, so you cannot set them from the cluster, but you can ask users to raise them. `qcw targets add-slurm --poll-seconds 300` sets the minimum, and the maximum to the larger of that value and 600 s ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/cli/admin_cmds.py#L746-L757)), and `qcw targets set --remote-file` changes `poll_seconds` (120 to 3600) and `max_poll_seconds` (120 to 7200) for an existing target.

## The command line and AI agents

The `qcw` command line talks only to the local service over HTTP ([`cli/client.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/cli/client.py#L318-L361)) and imports no SSH code. Jobs submitted from the command line wait for the researcher's approval in the workbench window when they go over the researcher's limits on job count, molecule size or target ([`jobs/approval.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/jobs/approval.py#L1-L21)). The service takes a file lock, so one service runs per data folder ([`service/lock.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/service/lock.py)), and a second data folder or a second target for the same cluster gets its own gate and connection. Agent-labelled jobs use only the researcher's interactive login, never an automation host ([`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hub.py#L756-L782)).

## SSH connections and logins

The workbench uses asyncssh 2.24.1 and runs every command on its own channel of one connection per target, so the cluster sees one login per connection ([`remote/session.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/session.py); test `test_the_workbench_holds_one_authenticated_interactive_connection_per_target` in [`test_remote_links.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/tests/invariants/test_remote_links.py#L42)).

- **Keys:** the target's key file, with its passphrase asked in the workbench window, or else the `IdentityFile` entries of `~/.ssh/config` and the default `~/.ssh/id_*` files. The SSH agent and `~/.ssh/config` (for example `ProxyJump`) are used unless `use_agent` or `use_ssh_config` is off ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/session.py#L301-L310)).
- **Methods:** public key, then keyboard-interactive, then password. Prompts, including Duo and device codes, appear in the workbench window, each method is tried once per login, and a prompt expires after 300 s ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/session.py#L144-L202)).
- **Host keys:** the workbench checks the host key before login and accepts only that key. It shows an unknown key's SHA-256 fingerprint, refuses a changed or `@revoked` key, and reads `~/.ssh/known_hosts` beside its own file ([`remote/hostkeys.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hostkeys.py)).
- **Unattended logins:** reconnects and automation-host logins never answer a prompt. When a researcher turns reconnection on, the workbench retries only an unreachable host, after 30 s, 60 s, 120 s, 300 s and then every 600 s, and after a refused login, a prompt or a host-key problem it waits for the researcher ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hub.py#L464-L480)).

User certificates are untested. From the code and asyncssh's source, they should work from `<key>-cert.pub` beside a default or `IdentityFile` key (not beside a key file the target names), from a `CertificateFile` line in `~/.ssh/config`, or from the SSH agent. The workbench ignores host certificates and `@cert-authority` lines ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/hostkeys.py#L94)).

## The Apptainer image build

This section applies only when a researcher chooses the engine image for a target.

`qcw targets image build` puts the engine on the cluster as a SIF file, using only the researcher's interactive login. It gets the image published for the cluster's architecture from the GitHub Container Registry (GHCR) where it can, and uploads it from the researcher's computer otherwise ([`remote/images.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/images.py#L1118-L1155)). The target gets the gpu image when its jobs ask for GPUs, and the cpu image otherwise; `--image-variant` on `add-slurm` chooses another.

When the login probe got an answer from GHCR, or could not check because `curl` is missing, the workbench submits `<root>/images/build-<token>.sh` with `sbatch --parsable`, and the job runs this command on a compute node ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/images.py#L597-L635)):

```sh
apptainer pull --disable-cache <root>/images/qcw-engine-<12 hex>.sif.partial docker://ghcr.io/quachem/engine@sha256:<manifest digest>
```

When the compute node cannot reach GHCR, the job exits with a code that tells the workbench to upload the image instead:

1. `docker save` writes the image to a file on the researcher's computer.
2. `df -Pk <root>/images` must show about twice the archive's size plus 1 GB free.
3. The archive streams to `<root>/images/qcw-engine-<12 hex>.tar.partial`, and `sha256sum` checks it on the login node, for up to 600 s.
4. A build job runs `apptainer build --force <sif>.partial docker-archive://<root>/images/qcw-engine-<12 hex>.tar`.

Either way, the script renames the SIF into place, writes `<sif>.digest` with the image ID from the release record or the upload, deletes the archive and writes `build-<token>.exit`. The workbench checks the job through the poll gate, then reruns the login probe and `sha256sum` on the SIF.

The build uses no definition file, `--fakeroot`, `sudo` or `--sandbox`, runs under the researcher's account, and leaves `APPTAINER_TMPDIR` and `APPTAINER_CACHEDIR` at your defaults. It has not yet run against a real Apptainer installation. A researcher can skip it and name an existing SIF with `--image`. The workbench deletes only its own partial files and the archive, never job folders, so your scratch purge rules apply.

## The enroot image build

This section applies only when a researcher chooses the engine image for a target.

For a target with `--runtime enroot`, `qcw targets image build` puts the engine on the cluster as a `.sqsh` file. The login node needs neither `enroot` nor `mksquashfs`, but the compute nodes need both.

1. A Slurm job runs `qcw-fetch-image.sh`, which the workbench sends with it. The script downloads the image's layers and config from GHCR with `curl`, checks each one's SHA-256 against the manifest digest and image ID in the release record, and unpacks the layers on the node's local disk (`$SLURM_TMPDIR`, or `/tmp`) ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/images.py#L710-L746)).
2. When the node cannot reach GHCR, the workbench uploads the image instead: `docker create` and `docker export` write the image's files to one flat archive, which goes to `<root>/images/qcw-engine-<12 hex>.rootfs.tar.partial` with the same disk and `sha256sum` checks as for Apptainer, together with a file of the image's environment, and a build job unpacks it ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/images.py#L659-L707)).
3. The job empties `etc/fstab`, writes the environment to `etc/environment` and the image ID to `/qcw-image`, and runs `mksquashfs <folder> <sqsh>.partial -noappend -all-root -comp zstd -processors 4 -mem 4G`.
4. The script renames the file into place, writes `<sqsh>.digest`, and removes the unpacked folder and the downloads or uploads, also when the job is cancelled.

Each engine version adds a file of about 4 to 5 GB, and the workbench does not delete old images.

## The batch job

Each job's script sets the name `qcw-<job id>`, one node, one task, `--no-requeue`, the researcher's CPUs, time and memory, and `--gres=gpu:<n>` for GPU jobs ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/jobscript.py#L364-L406)). On an Apptainer target it runs `apptainer run --containall --cleanenv --net --network none`, with `--nv` for GPU jobs ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/jobscript.py#L174-L199)), and the engine makes no network calls. With the cluster's own software, the default, there is no container line: the script loads the modules, activates the environment, checks `SHA256SUMS` and runs `python -m qchem_workbench.runner` on the job folder. On an enroot target the script runs `srun --cpus-per-task=<n> --container-image=<sqsh> --container-mounts=<job folder>:/bundle,<root>/cache:/cache --container-workdir=/bundle --container-readonly --no-container-mount-home --no-container-remap-root --container-unshare=net`, mounting `/etc/slurm` too when it exists for the site's task prolog, and the job first checks that `/qcw-image` names its image, because Pyxis runs the command on the node itself when the container fails to start ([source](https://github.com/quachem/quachem-workbench/blob/v0.12.0/src/qchem_workbench/remote/jobscript.py#L202-L233)). Slurm writes output to `<job folder>/qcw-state/slurm-<id>.out`, and the build's to `<root>/images/build-<token>.out`.

## Open OnDemand

A researcher can use your Open OnDemand website in place of SSH ([their guide](/docs/open-ondemand/)). You install nothing. If your rules do not allow programs to use the website, please tell your users.

- **Sign-in:** the workbench opens Chrome or Edge at your website, and the researcher signs in there with their second step. The same browser session then goes on in a hidden browser on their computer. It is kept in memory, never written to disk, and ends when they disconnect or the workbench stops ([`remote/portal_browser.py`](https://github.com/quachem/quachem-workbench/blob/main/src/qchem_workbench/remote/portal_browser.py)).
- **Commands:** the workbench opens the website's terminal page, which gives a shell on the login node, and sends it one command at a time. The commands and the [polling schedule](#the-polling-schedule) are those listed above ([`remote/portal_session.py`](https://github.com/quachem/quachem-workbench/blob/main/src/qchem_workbench/remote/portal_session.py)).
- **Files:** the workbench sends files through the website's upload page into `~/.quachem-portal`, and deletes each one after the command that reads it. Results come back through the terminal.
- **Limits:** AI agents cannot open a sign-in, and the workbench does not reconnect by itself.

It has been tested only on test portals, Open OnDemand 3.1, 4.0, 4.1 and 4.2 in front of a small Slurm test cluster.

The Slurm REST API is [under consideration](/roadmap/#considered).

## What has been tested

- **Containerised Slurm 23.11.4** runs in CI on every push to `main` and tests submission, polling, `sacct` reconciliation, cancels, time limits, dropped connections and the job-folder fallback ([workflow](https://github.com/quachem/quachem-workbench/blob/v0.12.0/.github/workflows/slurm-cluster.yml)). Its `apptainer` is a stand-in, so Apptainer and the image build are untested ([decision record](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/decisions.md#the-containerised-slurm-test-cluster)).
- **A university cluster (Slurm 26.05.6):** its `squeue`, `sacct` and `scontrol` output, recorded on 27 November 2026, parses unchanged ([evidence](https://github.com/quachem/quachem-workbench/tree/v0.12.0/docs/evidence/2026-11-27-university-cluster-slurm-output)). On 3 December 2026 the workbench built the engine image there with enroot and ran a water single point and an optimisation with frequencies on its CPUs, and the energies matched local runs to 6e-14 Eh ([manual check 10](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/evidence/plan-3-manual-checks.md)). GPU jobs through enroot are untested. On 12 December 2026 a job ran on a university cluster with the cluster's own PySCF 2.14.0 with no image ([evidence](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/evidence/2026-12-12-cluster-software-check/README.md)), and on 21 December 2026 one ran with the uv setup ([evidence](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/evidence/2026-12-21-uv-setup-cluster/README.md)). On 30 December 2026 the whole setup from an address ran on a university cluster, from the login to a finished water job ([evidence](https://github.com/quachem/quachem-workbench/blob/v0.12.0/docs/evidence/2026-12-30-cluster-setup/README.md)).
- **An in-process fake cluster** tests the `scontrol` fallback, keyboard-interactive and Duo logins, and automation hosts ([`tests/remote_fakes.py`](https://github.com/quachem/quachem-workbench/blob/v0.12.0/tests/remote_fakes.py)).

If your site has a rule the workbench breaks, please open a [bug report](https://github.com/quachem/quachem-workbench/issues/new?template=bug-report.yml).
