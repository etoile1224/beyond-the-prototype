# Full-stack table

> One row per feature, with one column per layer the feature passes through. When a feature is added or changed, its row changes in the same commit.
> Use: before changing a feature, find its row — it lists every layer the change has to reach.
> The columns below are an example for a product with screens, a server, a database and real-time updates. Rename them to the layers your product actually has, and drop the ones it does not have.

| Area | Feature | Screen (UI file / state module) | Server (endpoint or handler) | Data (table.field) | Real-time (message type) | Gate (plan / role) |
|---|---|---|---|---|---|---|
| <Editor> | <Row drag-reorder> | `<ui file>` `<state module>` | `<endpoint or handler>` | `<table.field>` | `<message>` | <editor+> |
| | | | | | | |

<!-- A feature with an empty cell either lives in one layer only (say so) or is missing a layer (find out which). -->
