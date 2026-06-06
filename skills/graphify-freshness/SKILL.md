---
name: graphify-freshness
description: "Keep the Graphify knowledge graph in sync with the codebase. Run `graphify update .` after editing code in a session, install git hooks for automatic post-commit rebuilds, and use `graphify watch .` during active development to rebuild continuously. A stale graph gives wrong answers."
---

# graphify-freshness

A stale `graph.json` is worse than no graph — it gives confident wrong answers. Keep the graph current using the right strategy for your workflow.

## After editing code in a session

```bash
graphify update .
```

Re-extracts only changed files. Pure AST analysis — no LLM call, no API cost. Run this after any session where you modified source files before the next codebase question.

Use `--force` if a refactor deleted many files and the rebuild would have fewer nodes than the current graph:

```bash
graphify update . --force
```

## Continuous mode for active development

```bash
graphify watch .
```

Watches the directory for file changes and automatically triggers `graphify update .` on save. Run this in a background terminal during long coding sessions. Exit with `Ctrl+C` — the graph persists.

## Git hooks (recommended for team workflows)

```bash
graphify hook install    # installs post-commit and post-checkout hooks
graphify hook status     # verify hooks are active
graphify hook uninstall  # remove hooks
```

After `hook install`, every `git commit` and `git checkout` automatically triggers `graphify update .`. The graph stays fresh without manual intervention.

**Merge conflict handling:** `graphify claude install` sets up a custom git merge driver for `graph.json`. Merge conflicts in the graph file are resolved by union-merging both sides — you never need to hand-resolve graph.json conflicts.

## Cron / CI check

```bash
graphify check-update .
```

Cron-safe: exits 0 and prints nothing if the graph is fresh; exits non-zero and prints a notification if semantic re-extraction is pending (e.g., after significant code changes that AST update missed). Use in CI or a scheduled job to detect when a full `graphify .` is needed.

## Freshness decision tree

```
Did you edit source files this session?
  Yes → graphify update .
  No  → graph is still valid

Are you working on this repo daily?
  Yes → graphify hook install (set and forget)
  No  → run graphify update . at the start of each session

Is this a team repo committed to git?
  Yes → commit graphify-out/ and use hook install
        (teammates get a fresh graph on checkout)
  No  → gitignore graphify-out/ and rebuild locally as needed
```

## What triggers a full rebuild vs. incremental

| Change type | Command |
|---|---|
| New files added | `graphify update .` |
| Files edited | `graphify update .` |
| Files deleted or moved | `graphify update . --force` |
| Major refactor | `graphify .` (full rebuild) |
| Re-clustering only | `graphify . --cluster-only` |
