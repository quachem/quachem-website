---
title: The command line and AI agents
description: Run batches with qcw, read results as JSON, and let an AI agent submit jobs that you approve.
---

The `qcw` command line does everything the interface does, through the same workbench service. Add `--json` to any command to print JSON for a script or AI agent.

## Run one job and wait

Download the example [water-opt-freq.toml](https://github.com/quachem/quachem-workbench/blob/main/examples/water-opt-freq.toml), then run it:

```sh
qcw run water-opt-freq.toml
```

The command starts the service if needed, submits the job and waits for the result.

## Write an input file

An input file is TOML. Each `[[molecule]]` block is one job, and the jobs of one file form a job set:

```toml
[calculation]
task = "single-point"

[[molecule]]
name = "methanol"
smiles = "CO"

[[molecule]]
name = "formaldehyde"
smiles = "C=O"
```

A file that names no method uses the provisional default, r2SCAN-3c. `qcw methods` lists the methods and defaults with their sources. A `[calculation.uv_vis]` section asks for excited states, as the UV-Vis step of the New job form does ([UV-Vis spectra](/docs/uv-vis-spectra/)), and a `[calculation.nmr]` section asks for NMR shifts ([Checking a structure by NMR](/docs/check-a-structure-by-nmr/)). [Transition states and barriers](/docs/transition-states-and-barriers/), [crystals](/docs/crystals-and-slabs/#from-the-command-line) and [QM/MM](/docs/qm-mm-on-a-protein/) have their own job files.

## Submit a batch and follow it

1. Submit without waiting:

   ```sh
   qcw submit batch.toml --project "First steps" --set-name "single points" --json
   ```

   `--start-at 2026-12-01T20:00` delays the start, for example to run overnight.

2. List the jobs: `qcw jobs list --project "First steps"`.
3. Wait for them: `qcw jobs wait <job id> <job id>`.
4. Read a result: `qcw jobs result <job id>`.
5. Show the set: `qcw sets show <set id>`.
6. Write a UV-Vis spectrum: `qcw jobs spectrum <job id> --kind uv-vis --out spectrum.csv`.

A job that uses something the validation suite has not yet checked, such as a metal or an NMR shift, prints a note such as "Metals are unvalidated. Please check your work." when you submit it, and its JSON lists the notes in the `unvalidated` field. `qcw unvalidated batch.toml` lists the notes before you submit.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | Internal error |
| 2 | Input or usage error |
| 3 | A job failed |
| 4 | Engine unavailable |
| 5 | Service unavailable |
| 6 | Timed out |
| 7 | Disk full |
| 8 | Settings file or keyring error |
| 9 | Every job the command follows waits for your approval |
| 130 | Interrupted |

With `--json`, an error prints a `qcw.error.v1` document. `qcw schemas` lists every published schema.

## AI agents

1. Have the agent read the guide written for it: `qcw guide`.
2. Give its jobs an actor label with `QCW_ACTOR=my-agent` or `--actor`, which the workbench saves with each job.
3. Set approval limits, such as the largest molecule, on the **Approvals** page. Jobs above a limit wait there for you, and the bell at the top of the window lists them. You can approve or reject a job there, on its own page or from its row in the job lists, and the command line cannot approve jobs or change the limits.
4. Every [script](/docs/script-jobs/) an agent submits waits for your approval. In the non-interactive mode, `qcw run` and `qcw jobs wait` exit with code 9 once every job they follow waits for approval, and `--wait-for-approval` keeps them waiting.

The command line has an interactive mode for a person at a console and a non-interactive mode for agents and scripts, with the same commands, options and JSON. In the interactive mode, a command may ask before a consequential step. For example, `qcw start` offers to restart a running service whose code folder is gone or differs. A command runs in the non-interactive mode when it has an actor label, `--no-input` (or `QCW_NO_INPUT=1`) or `--json`, or when it has no console. In that mode no command asks a question. It uses the safe default and says which option changes it, or it stops with a message that names the missing option. Every command accepts `--actor` and `--no-input` before or after its name.

A cloud-hosted agent sends what it reads to its model provider, so use a local model for unpublished or restricted work.

## Edit a structure from the command line

```sh
qcw edit run methanol.xyz -c "distance 2, 6, 0.97" -c "pointgroup" --out methanol-edited.xyz
```

`qcw edit commands` lists the 3D editor's commands, which also work on [proteins and crystals](/docs/edit-proteins-and-crystals/).
