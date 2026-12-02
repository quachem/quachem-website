---
title: For cluster administrators
description: Which commands Quachem Workbench runs on a Slurm login node, how often, over how many SSH connections, and what its Apptainer image build needs.
---

Quachem Workbench submits a researcher's calculations to Slurm over SSH, from a service on the researcher's own computer. This page lists what that service runs on the login node. Its links point at the code of the [current release](https://github.com/quachem/quachem-workbench/releases), so their line numbers match the code a researcher installs.

## Less load on the scheduler

One aim of the workbench is to reduce the load that researchers' programs put on a cluster. More people now let AI agents or scripts submit several jobs at once, and each of those programs would otherwise poll the scheduler on its own. The workbench's service polls once per target for all of the researcher's unfinished jobs, with one `squeue -u` and one `sacct -j` for the jobs that left the queue, at most every 120 s and backing off to 600 s while nothing changes ([the polling schedule](#the-polling-schedule)). Agents and scripts submit and read jobs through the `qcw` command line, which talks only to that service, so they never run Slurm commands themselves. A command-line submission above the researcher's limits waits for approval in the workbench window ([the command line and AI agents](#the-command-line-and-ai-agents)).

The workbench leaves scheduling to Slurm. It hands a delayed start to Slurm with `sbatch --begin` ([commands](#commands-on-the-login-node)), gives each job the time limit the researcher set ([the batch job](#the-batch-job)), and keeps no more jobs with Slurm at once than the target's limit, which the researcher sets ([the numbers](#the-numbers)). It builds the engine image in a Slurm job on a compute node ([the image build](#the-apptainer-image-build)).

## The numbers

| Setting | Value | Source |
|---|---|---|
| Shortest interval between polls of a target | 120 s, the default and the lowest value allowed | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/jobs/targets.py#L183) |
| Back-off | the interval doubles after each poll that finds no change | [`remote/polling.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/polling.py#L126-L130) |
| Longest interval | 600 s by default, settable from 120 s to 7200 s | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/jobs/targets.py#L186) |
| Scheduler commands per poll | one `squeue`, then one `sacct` for jobs that left the queue | [`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L367-L404) |
| SSH connections per target | one interactive login, plus one to an automation host if configured | [`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hub.py#L1-L16) |
| SSH keepalive | every 30 s, dead after 4 missed replies | [`remote/session.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/session.py#L43-L44) |
| Command timeout | 60 s; a timeout closes only that channel | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/jobs/targets.py#L190) |
| Jobs held by Slurm at once | the target's limit (`--max-concurrent`, 4 when the target is added with `qcw targets add-slurm`), one `sbatch` per job | [`cli/admin_cmds.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/cli/admin_cmds.py#L578) |
| Automatic reconnection | off by default | [`jobs/targets.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/jobs/targets.py#L182) |
| Image build job | 4 CPUs, 8 GB, 2 hours, in the target's partition and account | [`remote/images.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/images.py#L85) |

The 600 s maximum, the keepalive and the build job's resources are provisional. The decision record gives the reasons for [the polling limits](https://github.com/quachem/quachem-workbench/blob/v0.4.0/docs/decisions.md#polling-slurm-and-reconciling-after-a-drop), [the keepalive](https://github.com/quachem/quachem-workbench/blob/v0.4.0/docs/decisions.md#host-keys-prompts-and-keepalive) and [running the image build as a Slurm job](https://github.com/quachem/quachem-workbench/blob/v0.4.0/docs/decisions.md#engine-images-on-remote-targets).

## Commands on the login node

Each command is a fixed list of words with no shell syntax ([`remote/commands.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/commands.py)). `<root>` is the researcher's folder on the cluster, and `<job folder>` is `<root>/jobs/<job id>`.

| When | Command | How often |
|---|---|---|
| After login | one `bash -lc` probe that loads the modules and reports `id -un`, `nproc`, which of `sbatch squeue sacct scancel scontrol tar apptainer docker setsid nvidia-smi` are on `PATH`, the GPUs and the SIF file's size and digest ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/commands.py#L206-L228)) | once per login and after an image build |
| Submission | `mkdir -p <job folder>`, `tar -xf - -C <job folder>`, `sbatch --parsable [--begin=now+<seconds>] <job folder>/job.sh` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L232-L241)) | once per job |
| Poll | `squeue -u <user> -h -o %i:%j:%T:%r` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L374)) | at most once per interval, for all tracked jobs |
| Jobs that left the queue | `sacct -j <id>,<id>,... -X -n -P -o JobID,JobName,State,ExitCode,Reason` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L407)) | in the same poll |
| Accounting disabled | `scontrol -o show job <id>` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L413-L421)) | in the same poll, per job |
| Running job | `tail -c +<byte> <job folder>/output/progress.jsonl` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/remote_common.py#L138-L178)) | at most once per poll |
| Finished job, or one neither Slurm nor accounting knows | `tar -cf - -C <job folder> output qcw-state` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/remote_common.py#L92-L136)) | once, again only if the copy is cut off |
| Cancel | `scancel <id>` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L493-L503)) | once per cancel |
| New start time or lower priority | `scontrol update JobId=<id> StartTime=now+<seconds>` or `Nice=<0 to 10000>` ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L505-L549)) | once per change |
| Image build | see [below](#the-apptainer-image-build) | once per build |

The workbench sends no `srun` or `salloc`, starts no long-running process on the login node, and refuses `--array` and `--requeue` in extra `#SBATCH` lines ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/jobs/targets.py#L50-L59)).

## The polling schedule

All scheduler commands for a target pass through one poll gate ([`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hub.py#L193-L207)), so ten queued jobs cost the same `squeue` as one.

- The interval returns to the minimum after a change, submission, cancel or failed poll, and the next poll still waits the minimum from the last one ([`remote/polling.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/polling.py#L126-L137)).
- A failed poll counts, and the time of the last poll is saved to disk, so a restarted service does not poll early ([`remote/polling.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/polling.py#L1-L19)).
- Finished jobs are not polled, and a target with no unfinished jobs gets no poll ([`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L317-L321)).
- A new job counts as pending until the minimum interval has passed, so a submission does not trigger an immediate `squeue` ([`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L327-L337)).
- Image-build checks take turns with job polls through the same gate ([`remote/images.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/images.py#L827-L857)).
- If agent-labelled and unlabelled jobs leave the queue in the same poll, the workbench sends one `sacct` for each group, because they may use different connections ([`executors/slurm.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/executors/slurm.py#L388-L403)).

Two invariant tests check the gate, including while an image builds ([`test_invariants.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/tests/invariants/test_invariants.py#L1045)). Submissions, cancels, edits and the **Check the automation host** button, which runs one `squeue` there, go outside the gate because the researcher starts them ([`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hub.py#L590-L673)).

### Raising the interval

The intervals are part of the researcher's target settings, so you cannot set them from the cluster, but you can ask users to raise them. `qcw targets add-slurm --poll-seconds 300` sets the minimum, and the maximum to the larger of that value and 600 s ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/cli/admin_cmds.py#L550-L557)), and `qcw targets set --remote-file` changes `poll_seconds` (120 to 3600) and `max_poll_seconds` (120 to 7200) for an existing target.

## The command line and AI agents

The `qcw` command line talks only to the local service over HTTP ([`cli/client.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/cli/client.py#L318-L361)) and imports no SSH code. Jobs submitted from the command line wait for the researcher's approval in the workbench window when they go over the researcher's limits on job count, molecule size or target ([`jobs/approval.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/jobs/approval.py#L1-L16)). The service takes a file lock, so one service runs per data folder ([`service/lock.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/service/lock.py)), and a second data folder or a second target for the same cluster gets its own gate and connection. Agent-labelled jobs use only the researcher's interactive login, never an automation host ([`remote/hub.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hub.py#L734-L760)).

## SSH connections and logins

The workbench uses asyncssh 2.24.1 and runs every command on its own channel of one connection per target, so the cluster sees one login per connection ([`remote/session.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/session.py); test `test_the_workbench_holds_one_authenticated_interactive_connection_per_target` in [`test_remote_links.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/tests/invariants/test_remote_links.py#L42)).

- **Keys:** the target's key file, with its passphrase asked in the workbench window, or else the `IdentityFile` entries of `~/.ssh/config` and the default `~/.ssh/id_*` files. The SSH agent and `~/.ssh/config` (for example `ProxyJump`) are used unless `use_agent` or `use_ssh_config` is off ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/session.py#L272-L280)).
- **Methods:** public key, then keyboard-interactive, then password. Prompts, including Duo and device codes, appear in the workbench window, each method is tried once per login, and a prompt expires after 300 s ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/session.py#L123-L173)).
- **Host keys:** the workbench checks the host key before login and accepts only that key. It shows an unknown key's SHA-256 fingerprint, refuses a changed or `@revoked` key, and reads `~/.ssh/known_hosts` beside its own file ([`remote/hostkeys.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hostkeys.py)).
- **Unattended logins:** reconnects and automation-host logins never answer a prompt. When a researcher turns reconnection on, the workbench retries only an unreachable host, after 30 s, 60 s, 120 s, 300 s and then every 600 s, and after a refused login, a prompt or a host-key problem it waits for the researcher ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hub.py#L456-L472)).

User certificates are untested. From the code and asyncssh's source, they should work from `<key>-cert.pub` beside a default or `IdentityFile` key (not beside a key file the target names), from a `CertificateFile` line in `~/.ssh/config`, or from the SSH agent. The workbench ignores host certificates and `@cert-authority` lines ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/hostkeys.py#L94)).

## The Apptainer image build

`qcw targets image build` puts the engine on the cluster as a SIF file, using only the researcher's interactive login ([`remote/images.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/images.py#L682-L749)).

1. `docker save` writes the image to a file on the researcher's computer.
2. `df -Pk <root>/images` must show about twice the archive's size plus 1 GB free.
3. The archive streams to `<root>/images/qcw-engine-<12 hex>.tar.partial`, and `sha256sum` checks it on the login node, for up to 600 s.
4. The workbench renames the archive, submits `<root>/images/build-<token>.sh` with `sbatch --parsable`, and the job runs this command on a compute node ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/images.py#L331-L366)):

   ```sh
   apptainer build --force <root>/images/qcw-engine-<12 hex>.sif.partial docker-archive://<root>/images/qcw-engine-<12 hex>.tar
   ```

5. The script renames the SIF into place, writes `<sif>.digest`, deletes the archive and writes `build-<token>.exit`. The workbench checks the job through the poll gate, then reruns the login probe and `sha256sum` on the SIF.

The build uses no definition file, `--fakeroot`, `sudo` or `--sandbox`, runs under the researcher's account, and leaves `APPTAINER_TMPDIR` and `APPTAINER_CACHEDIR` at your defaults. It has not yet run against a real Apptainer installation, and the Apptainer 1.5 guide ([build](https://apptainer.org/docs/user/latest/build_a_container.html), [Docker and OCI](https://apptainer.org/docs/user/latest/docker_and_oci.html), read 28 November 2026) does not say what privileges a `docker-archive` build needs. A researcher can skip it and name an existing SIF with `--image`. The workbench deletes only its own partial files and the archive, never job folders, so your scratch purge rules apply.

## The batch job

Each job's script sets the name `qcw-<job id>`, one node, one task, `--no-requeue`, the researcher's CPUs, time and memory, and `--gres=gpu:<n>` for GPU jobs ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/jobscript.py#L135-L172)). It runs `apptainer run --containall --cleanenv --net --network none`, with `--nv` for GPU jobs ([source](https://github.com/quachem/quachem-workbench/blob/v0.4.0/src/qchem_workbench/remote/jobscript.py#L76-L93)), and the engine makes no network calls. Slurm writes output to `<job folder>/qcw-state/slurm-<id>.out`, and the build's to `<root>/images/build-<token>.out`.

## Open OnDemand and the Slurm REST API

The workbench uses SSH only, and the [roadmap](/roadmap/#considered) lists both as under consideration.

## What has been tested

- **Containerised Slurm 23.11.4** runs in CI on every push to `main` and tests submission, polling, `sacct` reconciliation, cancels, time limits, dropped connections and the job-folder fallback ([workflow](https://github.com/quachem/quachem-workbench/blob/v0.4.0/.github/workflows/slurm-cluster.yml)). Its `apptainer` is a stand-in, so Apptainer and the image build are untested ([decision record](https://github.com/quachem/quachem-workbench/blob/v0.4.0/docs/decisions.md#the-containerised-slurm-test-cluster)).
- **A university cluster (Slurm 26.05.6):** its `squeue`, `sacct` and `scontrol` output, recorded on 27 November 2026, parses unchanged ([evidence](https://github.com/quachem/quachem-workbench/tree/v0.4.0/docs/evidence/2026-11-27-university-cluster-slurm-output)). No jobs were submitted, and its Pyxis and enroot setup has no Apptainer, so the engine cannot run there today.
- **An in-process fake cluster** tests the `scontrol` fallback, keyboard-interactive and Duo logins, and automation hosts ([`tests/remote_fakes.py`](https://github.com/quachem/quachem-workbench/blob/v0.4.0/tests/remote_fakes.py)).

If your site has a rule the workbench breaks, please open a [bug report](https://github.com/quachem/quachem-workbench/issues/new?template=bug-report.yml).
