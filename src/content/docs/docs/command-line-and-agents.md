---
title: The command line and AI agents
description: Run batches with qcw, read results as JSON, and let an AI agent submit jobs that you approve.
---

The `qcw` command line does everything the interface does, through the same workbench service. Add `--json` to any command to print JSON for a script or AI agent.

## Run one job and wait

```sh
uv run qcw run examples/water-opt-freq.toml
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

A file that names no method uses the provisional default, r2SCAN-3c. `uv run qcw methods` lists the methods and defaults with their sources.

## Submit a batch and follow it

1. Submit without waiting:

   ```sh
   uv run qcw submit batch.toml --project "First steps" --set-name "single points" --json
   ```

   `--start-at 2026-12-01T20:00` delays the start, for example to run overnight.

2. List the jobs: `uv run qcw jobs list --project "First steps"`.
3. Wait for them: `uv run qcw jobs wait <job id> <job id>`.
4. Read a result: `uv run qcw jobs result <job id>`.
5. Show the set: `uv run qcw sets show <set id>`.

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
| 130 | Interrupted |

With `--json`, an error prints a `qcw.error.v1` document. `uv run qcw schemas` lists every published schema.

## AI agents

1. Have the agent read the guide written for it: `uv run qcw guide`.
2. Give its jobs an actor label with `QCW_ACTOR=my-agent` or `--actor`, which the workbench saves with each job.
3. Set approval limits, such as the largest molecule, on the **Approvals** page. Jobs above a limit wait there for you, and the command line cannot approve jobs or change the limits.

No command in 0.1.0 asks a question. On the main branch, a command may ask a person at the console before a consequential step, but it never asks with an actor label, `--no-input` (or `QCW_NO_INPUT=1`), `--json` or no console. It then uses the safe default or names the option to pass.

A cloud-hosted agent sends what it reads to its model provider, so use a local model for unpublished or restricted work.

## Edit a structure from the command line

```sh
uv run qcw edit run methanol.xyz -c "distance 2, 6, 0.97" -c "pointgroup" --out methanol-edited.xyz
```

`uv run qcw edit commands` lists the 3D editor's commands.
