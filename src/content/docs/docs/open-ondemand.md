---
title: Clusters with an Open OnDemand website
description: Sign in to your cluster's Open OnDemand website once, and run jobs there without SSH.
---

Many clusters have an Open OnDemand website, where you sign in with a browser, move files and open a terminal. Quachem can use that website in place of SSH. You sign in, and the workbench on your computer submits your jobs, follows them and copies the results back.

This has been tested only on test portals: Open OnDemand 3.1, 4.0, 4.1 and 4.2, in front of a small test cluster, with a stand-in job that runs no calculation. No university's website has been tried yet.

## Before you start

- Check your cluster's rules. Some sites do not allow programs to use their website, and some turn off its terminal or its uploads, which the workbench needs.
- Install Chrome or Edge, if your computer has neither.
- Install the extra package, then start the workbench again:

  ```sh
  uv tool install "quachem[portal]"
  ```

## Set up the cluster

1. Open **Targets and queues**, click **Add a target** and choose **Slurm cluster: find the settings for me**.
2. Enter a name for the cluster. Under **Address**, enter the website's address, which starts with `https://`. Enter your user name on the cluster.
3. Click **Connect and look**. A browser window opens at the website.
4. Sign in there as you always do, with your second step. The window closes by itself once you are signed in.
5. Read the proposed settings, try them with the short test job and click **Save this cluster**, as [over SSH](/docs/remote-targets/#set-up-a-cluster-from-its-address).

The cluster is then a target like any other, and you can choose it on the **New job** form. After you save it, the workbench offers to set up PySCF there if it is not ready ([how that works](/docs/how-quachem-runs-on-your-cluster/#set-up-a-cluster)).

From the command line:

```sh
qcw targets discover start hpc --portal https://ondemand.example.edu --user you --wait 300
```

## Your sign-in

- You type your password into the website itself. The workbench never sees it.
- The browser window has a fresh profile, so it does not have your saved passwords.
- The workbench keeps the sign-in in memory. It ends when you click **Disconnect**, when the workbench stops or when the website ends it. Jobs on the cluster keep running, and the workbench collects their results after you click **Connect** and sign in again.
- The workbench runs its commands in the website's terminal and sends files through its Files page, as your user and with your permissions.
- An AI agent cannot open a sign-in. It can prepare jobs, and its jobs for a new cluster wait for [your approval](/docs/command-line-and-agents/#ai-agents).

## Check your website

To find out whether the workbench works with your cluster's website:

```sh
qcw portal check https://ondemand.example.edu
```

You sign in, and the command runs a short command there, sends a small file there and back, and asks Slurm to check a job script without submitting it. It prints whether each step passed.

If your website has a version that is not in the list above, the workbench tries it with what it knows about the newest one. When the check passes, you can add the version for everyone:

1. Run `qcw portal check https://ondemand.example.edu --save ondemand.toml`, which writes a description of the version.
2. Run `qcw portal share ondemand.toml`. It shows you the file and, once you agree, opens GitHub with the file filled in. You send it there as a pull request from your own GitHub account.

The description holds the website's page names and version number. It does not name your cluster, and it cannot contain code. The [guide in the repository](https://github.com/quachem/quachem-workbench/blob/main/docs/guides/open-ondemand.md) says how to correct a description when the check fails.

## Limits to know

- Every sign-in needs you, so the workbench cannot reconnect by itself, and an automation host is not available.
- The workbench does not answer a terminal that asks for a password of its own.
- The workbench refuses a website whose security certificate is out of date or not trusted, and says so.
