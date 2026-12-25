---
title: The harness is the product
stage: seed
planted: 2026-06-12
tended: 2026-12-25
topics: [Building with AI]
---

_How matching the agentic orchestration pattern to each PR, and enforcing hard limits in the harness, made a self-hosted AI reviewer faster, cheaper, and worth trusting._

## Why I built it

I ship changes quickly, often on my own. I wanted a second pair of eyes before I merged. So I built [PR Review Agent](https://github.com/taewanu/pr-review-agent) to review my own repos from my laptop.

I started with one prompt in Claude Code. In [PR #95](https://github.com/taewanu/pr-review-agent/pull/95), the agent found a bug in its own code. Grouping replies could delete a draft review on someone else's PR. I added a test and fixed it. Now I knew it could catch a real bug.

## The struggle before orchestration patterns

At first the agent posted as me. GitHub couldn't tell our comments apart, and a personal account couldn't add a check run. I [switched to a GitHub App](https://github.com/taewanu/pr-review-agent/blob/main/docs/adr/0036-github-app-identity.md) so the bot could post under its own name.

I kept changing the prompt, but the writing stopped getting better. I moved rules about wording and layout into code. A separate editor decided what was worth saying. That still left the question of how many reviewers I needed.

I tried different sets of reviewers, each looking for a different kind of bug. One reviewer found a bug, so I brought that role back. A single catch didn't tell me if it was worth running on every PR. More reviewers could mean more minor comments and a higher bill without more bugs found.

I also tried [single-agent mode](https://github.com/taewanu/pr-review-agent/blob/main/docs/adr/0034-review-mode-and-lens-set-dials.md). That didn't mean one reviewer for the whole PR. It meant running each reviewer directly instead of making another agent start it. On two test cases, that used 27–39% fewer tokens without missing more bugs.

## Choosing the patterns and setting limits

[Google's Agent Orchestration Patterns codelab](https://codelabs.developers.google.com/agent-orchestration-patterns-antigravity?hl=en#0) gave me a menu, not a checklist. I didn't want all five patterns on every PR. I skipped Best-of-N. Running several full reviews just to pick one would repeat the work I wanted to cut.

The harness starts with fixed rules. It checks file paths and runs Semgrep to look for signs of risk. If those checks find nothing and the diff qualifies, a model looks for risk in just the changes.

Code looks for bugs on every PR. Intent checks what the author promised, if there's a promise to check. Security runs when the router calls for it. The chosen Finders run in parallel. [Only the Intent lane sees the author's claims](https://github.com/taewanu/pr-review-agent/blob/main/docs/adr/0038-review-roles-from-contamination-isolation.md), so those claims don't steer the other reviewers.

Each lane has an independent Verifier to check the evidence. The optional Council adds a second Code Finder only on risky changes. One Verifier checks both Code Finders' drafts.

[![Review workflow from routing through parallel Finders and independent Verifiers to GitHub](/assets/garden/review-workflow.svg)](/assets/garden/review-workflow.svg)

Even in parallel, reviewers can waste time reading the same files. I put the limits in code, not in another prompt.

Bounded Exploration gives reviewers a local MCP server instead of a shell. It offers up to five read-only tools, for things like finding and reading files. On supported Codex and `agy` runs, the whole review shares a hard cap of 8 calls and 16 KiB of returned text.

The Context Map shows reviewers where to start. Tree-sitter points to related code and tests. Serena can show where Python and TypeScript functions are called.

Selective Verification can drop a minor finding the changes disprove. If a Finder has no drafts left, its Verifier doesn't run.

## Proving it with numbers

I replay old PRs with `--at-sha`. It uses the exact commits from that review. I can also give it a saved copy of the PR and linked issues. Nothing gets posted.

The [offline test](https://github.com/taewanu/pr-review-agent/tree/main/eval#controlled-rollout-comparison-offline) uses saved inputs and scripted replies. It passed all six rollout gates. It caught every known bug (100% recall). Of the findings, 84.38% were valid and distinct (precision).

I timed live runs with `agy` separately. [PR #152](https://github.com/taewanu/pr-review-agent/pull/152) took 49 seconds. [PR #210](https://github.com/taewanu/pr-review-agent/pull/210) took 24 seconds. Earlier runs took about seven minutes.

The model can find a bug. The harness decides what to ask, how much work to do, and what needs a second look. The harness is the product.
