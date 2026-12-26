# Governed System

**A local workspace for reviewing changes proposed by AI coding agents.**

When a new coding session starts, three questions matter. What work was accepted? Which files should stay unchanged? What is the next approved task? Governed System brings those answers together in the NexusMCP dashboard.

![NexusMCP dashboard showing a sample storefront, its milestones, four recent records and a locked tests folder](docs/overview.png)

*The dashboard is shown with fictional storefront data. All names, checks and revisions in the image are examples.*

## Follow a change

Suppose a developer asks an agent to update the delivery fee in a shopping cart. The existing tests must stay unchanged.

1. **Set the scope.** The developer locks the tests folder and identifies the current verified checkpoint.
2. **Inspect the proposal.** A proposal that edits a locked test is blocked. A revised proposal that changes only the fee calculation can proceed to review.
3. **Review the diff.** The owner checks exactly what changed. Declining preserves the previous checkpoint. Approval sends the candidate through the configured checks.
4. **Hand off the result.** An accepted change creates a verified checkpoint. The next worker sees the updated state and waits if no task is assigned.

The project distinguishes a Git commit, a verified checkpoint and a saved bookmark. A bookmark gives an existing checkpoint a useful name without changing any code.

## Run the public sample

This repository contains a small, dependency-free part of the dashboard. It turns example file lists and event records into views for the interface. The full application and its enforcement services remain private.

With Node.js 22 or newer, run the following from the repository root.

```sh
node --test test/model.test.mjs
```

The tests demonstrate folder lock inheritance, checkpoint ordering and the link between a proposal and its review outcome. No database, credentials or package installation is needed.

| File | What to look for |
| --- | --- |
| [Dashboard display helpers](src/model.js) | How file trees, checkpoints, activity and review history are derived from records |
| [Example tests](test/model.test.mjs) | Three small cases with synthetic inputs |
| [Architecture and scope](docs/architecture.md) | How the full project separates planning, review and accepted code |

The sample reads data passed to it in memory. It cannot lock files, authorize changes or connect to an agent.
