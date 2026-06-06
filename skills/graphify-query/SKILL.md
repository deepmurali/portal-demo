---
name: graphify-query
description: "Route codebase questions through the Graphify knowledge graph instead of grep or raw file reads. When graphify-out/graph.json exists, use `graphify query`, `graphify path`, or `graphify explain` first — these return a scoped subgraph, usually far smaller than reading source files one by one."
---

# graphify-query

When `graphify-out/graph.json` exists, always attempt a graph query before reaching for `grep`, `rg`, `find`, or reading source files to answer an architectural question. The graph returns a targeted subgraph — typically 5–20 nodes — instead of raw file contents.

## The three query commands

### `graphify query "<question>"` — general codebase questions

```bash
graphify query "where is authentication handled"
graphify query "what calls the AIChatPanel component"
graphify query "how does navigation work between pages"
graphify query "which files import from index.css"
```

Returns a BFS-traversed subgraph of nodes relevant to the question. Use `--dfs` for depth-first traversal when you want to follow a single chain rather than a broad neighborhood.

### `graphify path "<A>" "<B>"` — relationship between two things

```bash
graphify path "Dashboard.jsx" "AIChatPanel.jsx"
graphify path "Login" "localStorage"
graphify path "Overview" "Policies"
```

Returns the shortest path between two nodes in the graph. Use this to understand how two components or modules are connected without reading every file in between.

### `graphify explain "<concept>"` — focused deep-dive

```bash
graphify explain "page transition"
graphify explain "stat card animation"
graphify explain "cash value chart"
```

Returns the node for that concept plus all its immediate neighbors and edge labels. Better than `query` when you already know the exact thing you want to understand.

## Decision rule: graph vs. raw files

| Task | Use |
|---|---|
| Understand architecture or relationships | `graphify query` first |
| Find where something is defined | `graphify query` or `graphify explain` |
| Trace a connection between two modules | `graphify path` |
| Read code to modify or debug it | Raw file read (after graph narrows the target) |
| Graph lacks the detail needed | Fall back to raw files |

**Do not use `graphify query` to get code to copy or modify.** The graph returns structure, not source. Once the graph tells you which file to look at, read that file directly.

## When graph.json doesn't exist yet

Run `graphify .` first (see `graphify-build`), then query. If you're mid-session and the graph is absent, use grep as a fallback — don't block on building the graph for a one-off lookup.

## Flags

```bash
graphify query "..." --dfs              # depth-first instead of BFS
graphify query "..." --context imports  # filter to edges of a specific type
graphify explain "..." --graph path/to/graph.json  # use a non-default graph file
```
