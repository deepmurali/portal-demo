---
name: graphify-orient
description: "Read GRAPH_REPORT.md at the start of a session for broad architectural orientation — god nodes, community clusters, surprising connections, and cross-cutting concerns. Use this before exploring unfamiliar code or planning a large change. Do not use GRAPH_REPORT.md for targeted lookups; use `graphify query` instead."
---

# graphify-orient

At the start of a session involving unfamiliar code or broad architectural questions, read `graphify-out/GRAPH_REPORT.md` before touching any source files. It surfaces the codebase's structure in plain language — without requiring you to read dozens of files first.

## When to orient

- Starting work on a codebase you haven't touched in a while
- Planning a refactor that touches multiple modules
- Onboarding to a new area of the repo
- Debugging a cross-cutting issue with unclear ownership

## What GRAPH_REPORT.md contains

| Section | What it tells you |
|---|---|
| **God nodes** | High-degree nodes that many other files depend on — changing these has outsized impact |
| **Community clusters** | Groups of files that are tightly coupled — natural boundaries for scoped work |
| **Surprising connections** | Edges the graph found that cross expected boundaries — often where bugs hide |
| **Suggested questions** | Pre-generated queries that reveal the most about this codebase's structure |

## Reading order

1. **`graphify-out/GRAPH_REPORT.md`** — start here for broad orientation
2. **`graphify-out/wiki/index.md`** — if it exists, use it for structured file navigation instead of raw `ls` or `find`
3. **`graphify query "<specific question>"`** — once oriented, switch to targeted queries
4. **Raw source files** — only after the graph has narrowed which files matter

## God nodes — what they mean in practice

A god node is a file or module with a high edge count — many things import it, call it, or depend on it. For this project:

- Changing a god node can break many unrelated features simultaneously
- God nodes are the first place to look when something breaks across multiple components
- God nodes are the last place to refactor without a clear necessity

Read the god node list in GRAPH_REPORT.md before planning any cross-cutting change.

## Community clusters — scoping your work

Communities are groups of files the graph detected as tightly coupled. Use them to:

- Scope a feature to the right cluster before writing any code
- Identify which cluster owns a bug before reading files
- Understand natural module boundaries for a refactor

## When NOT to use GRAPH_REPORT.md

- For a specific question → use `graphify query "<question>"` (smaller, targeted)
- For a relationship between two files → use `graphify path "<A>" "<B>"`
- For deep-dive on one concept → use `graphify explain "<concept>"`

GRAPH_REPORT.md is for orientation, not investigation. Once you know where to look, switch to the query commands.

## If GRAPH_REPORT.md doesn't exist yet

Run `graphify .` first (see `graphify-build`). The report is generated as part of every full build.
