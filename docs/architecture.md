# How the workspace fits together

The full project uses a React dashboard, an Express API on Node.js, and MongoDB for planning records. A separate Python controller manages proposed changes. A TypeScript bridge lets an MCP client request a handoff and submit edits.

```mermaid
flowchart LR
    Owner[Project owner] --> Dashboard[React dashboard]
    Dashboard --> API[Express API]
    API --> Planner[(Planning records)]
    API --> Controller[Change controller]
    Agent[Coding agent] --> Bridge[MCP bridge]
    Bridge --> Controller
    Controller --> Review{Owner review required?}
    Review -->|Yes| Decision[Owner decision]
    Decision -->|Approve| Checks[Validation]
    Decision -->|Decline| Keep[Keep previous checkpoint]
    Review -->|No| Checks
    Checks -->|Pass| Snapshot[Verified checkpoint]
    Checks -->|Fail| Keep
```

This diagram starts with an in-scope proposal. A stale revision or a locked path can stop a request before review.

## What the dashboard records

| Record | Meaning |
| --- | --- |
| Milestone | A planning status. Editing it does not assign a worker. |
| File or folder lock | A restriction on proposed changes processed by the controller. |
| Review | The proposed change and the owner's decision. |
| Verified checkpoint | A managed snapshot that passed the configured checks. |
| Saved checkpoint | A named reference to an existing snapshot. |

## Why the distinction matters

A folder called `src/cart` can be locked while `src/cartography` remains available. The display helper checks path segments so these two folders appear correctly. The controller makes the actual decision independently of what the browser displays.

The scope of a lock is the managed workflow. Direct editor and shell writes are outside that boundary. A successful syntax check also leaves a question open. Does the calculation produce the expected amount? That requires a behavioral test.

## Repository scope

This public snapshot is intended for learning about the interface. It contains display helpers and sample tests only. The operational implementation, research materials and real project data are excluded.
