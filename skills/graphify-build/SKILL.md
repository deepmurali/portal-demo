---
name: graphify-build
description: "Build or rebuild the Graphify knowledge graph before exploring unfamiliar code, after pulling new changes, or at the start of a new session when graphify-out/ is absent or stale. Prefer `graphify . --update` for incremental refreshes; use the full `graphify .` only when the graph is missing or the codebase changed substantially."
---

# graphify-build

Build the knowledge graph before diving into the codebase. A graph gives you god-node awareness, community clusters, and cross-file relationships upfront — instead of discovering them file by file.

## When to build

| Situation | Command |
|---|---|
| `graphify-out/` doesn't exist | `graphify .` |
| First session after a pull / merge | `graphify . --update` |
| Major refactor or many files moved | `graphify .` (full rebuild) |
| A few files changed since last build | `graphify . --update` |
| Need richer inferred edges | `graphify . --mode deep` |
| Want to re-cluster without re-extracting | `graphify . --cluster-only` |

## Full build

```bash
graphify .
```

Runs the full extraction pipeline on the current directory. Produces three outputs in `graphify-out/`:

- **`graph.json`** — queryable graph for `graphify query`, `path`, and `explain`
- **`GRAPH_REPORT.md`** — plain-language summary of god nodes, communities, and surprising connections
- **`graph.html`** — interactive visualization (open in browser)
- **`wiki/index.md`** — structured navigation index (if generated)

## Incremental update (preferred for active sessions)

```bash
graphify . --update
```

Re-extracts only new or changed files. No LLM call needed — AST-only. Much faster than a full rebuild. Use this after editing code during a session.

## Flags

```bash
graphify . --mode deep        # richer INFERRED edges, slower
graphify . --no-viz           # skip graph.html, faster
graphify . --directed         # preserve edge direction (source → target)
graphify . --cluster-only     # rerun community detection on existing graph.json
graphify . --force            # overwrite even if rebuild has fewer nodes (use after deletes)
```

## Decision rule

- **No `graphify-out/`** → run `graphify .` before doing anything else
- **`graphify-out/` exists but stale** → run `graphify . --update`
- **Graph exists and is fresh** → skip to `graphify-query` or `graphify-orient`
- **After a major refactor** → run `graphify . --force` to reset the graph
