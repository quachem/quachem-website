---
title: Getting started
description: Install the latest release of Quachem Workbench and open it in your browser.
---

The workbench is an early preview. You install its latest release with one command.

The project tests the installation on Windows, Linux and an Apple silicon Mac by installing the app, opening it and running a demonstration job. Calculations have been run by hand on Windows 11 with Docker Desktop (WSL2 backend) and an NVIDIA GPU, and on an Apple silicon Mac with Docker Desktop. Nobody has yet followed these steps by hand on Linux. Each release publishes engine images for 64-bit Intel and AMD computers and for arm64 computers such as Apple silicon Macs. GPU jobs need an NVIDIA GPU on an Intel or AMD computer, and on arm64 computers such as Macs jobs run on the CPU. There is also a GPU image for NVIDIA GH200 nodes, which has not yet run a job on a GH200, so GH200 results are unvalidated. Please check your work. CI runs the engine tests that need no GPU on amd64 and arm64 Linux, and a water calculation on a Mac gave the same result as on an Intel or AMD computer.

## What you need

- [uv](https://docs.astral.sh/uv/getting-started/installation/), which installs the workbench. It also downloads Python if your computer does not have a suitable version.
- [Docker](https://www.docker.com/), which runs the calculation engine on your own computer. On Windows this is Docker Desktop with the WSL2 backend.
- An NVIDIA GPU is optional. Without one, jobs run on the CPU.

You do not need a C compiler, because the engine and its compiled libraries are built inside a container.

## Install

1. Install the app:

   ```sh
   uv tool install quachem
   ```

   This installs the [quachem package](https://pypi.org/project/quachem/) and the `qcw` command. If your terminal cannot find `qcw`, run `uv tool update-shell` and open a new terminal.

2. Get the engine image:

   ```sh
   qcw engine build
   ```

   The command downloads the engine image that the release publishes on the GitHub Container Registry for your computer, the gpu image if it has an NVIDIA GPU and the cpu image otherwise, and checks its image ID against the release record. The engine has its own version, so a new release needs a new download only when its release notes say so.

3. Check which GPU the engine can use:

   ```sh
   qcw engine info
   ```

   The command prints the GPU that the engine can use, if there is one, and how the engine will run on it.

To work on the code, or to run a version between releases, [install from source](/docs/developers/contributing/).

## Open the workbench

1. Start it:

   ```sh
   qcw start
   ```

   The command prints the address of the workbench service, and your browser opens the Jobs page with you already signed in.

2. Leave the terminal open. The workbench prints a line there each time a job is submitted, starts or finishes.

3. If you close the browser tab, run `qcw open` in a second terminal to open the workbench again.

4. To stop the workbench, press Ctrl+C in the first terminal. If jobs are running, the workbench tells you what will happen to them, and you press Ctrl+C again within 5 seconds to stop it.

## Update to a new release

1. Stop the workbench with Ctrl+C.
2. Install the newest release, get its engine image, and start the workbench again:

   ```sh
   uv tool upgrade quachem
   qcw engine build
   qcw start
   ```

If you installed an earlier release from its source code, install the app as described above, and run `qcw` in place of `uv run qcw`. Your projects and settings are kept.

The [release notes](https://github.com/quachem/quachem-workbench/releases) say whether the engine image changed. If you run the engine image on a workstation or a cluster, also run `qcw targets image build <target>`. The update does not change your projects or settings.

## GPU memory

Each GPU job uses at most a share of the GPU's memory. On your own computer the provisional default leaves the larger of 2 GB and a quarter of the card for the desktop, so a job on an 8 GB card uses at most 6 GB. To change the share, run `qcw targets set local --gpu-memory 4` (in GB) or edit the target on the **Targets and queues** page, and `--default-gpu-memory` returns to the default. Several small jobs can share one GPU: `qcw targets set local --max-concurrent 3 --jobs-per-gpu 3` runs three at once and divides the memory between them. On other targets a job gets 90% of the card. A job that needs more than its share fails with a message that names the share. The share does not apply to [script jobs](/docs/script-jobs/), which start GPU4PySCF themselves.

## Try it without the engine

You can explore the interface before the engine image is built:

```sh
qcw start --demo
```

A target is a place where jobs run, and the demo adds one named `stub` that runs no calculation. Jobs sent to it finish in a few seconds with placeholder values, and each of their results carries the banner "Stand-in data: no calculation was run". Use the demo to learn the screens, and never report its numbers, because they are placeholders.

## Keep your data apart while you try things

The workbench saves its settings and job index in a data folder. To try it without touching your normal data, set the `QCW_HOME` environment variable to another folder before you start it, for example `export QCW_HOME=~/qcw-tryout` in Git Bash.

## If something goes wrong

Please open a [bug report](https://github.com/quachem/quachem-workbench/issues/new?template=bug-report.yml) with the steps you followed, your operating system and your GPU.

Next: [your first calculation](/docs/first-calculation/).
