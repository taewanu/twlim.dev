---
title: The harness is the product
stage: seed
planted: 2026-06-12
tended: 2026-12-25
topics: [Building with AI]
---

_How matching the agentic orchestration pattern to each PR, and enforcing hard limits in the harness, made a self-hosted AI reviewer faster, cheaper, and worth trusting._

I ship changes quickly, often on my own. I wanted a second pair of eyes I could count on before I merged. So I built [PR Review Agent](https://github.com/taewanu/pr-review-agent) to review my pull requests from my laptop.

## From a single-prompt reviewer to a GitHub App

I started with one prompt in Claude Code. In [PR #95](https://github.com/taewanu/pr-review-agent/pull/95), the agent found a bug in its own code. Grouping replies could delete a draft review on someone else's PR. I added a test and fixed it.

A stalled `git fetch` once froze the whole reviewer. I gave network calls a time limit.

At first the agent posted as me. Its comments looked like mine, and it couldn't add a check to the PR. In v0.5.0 I gave it its own GitHub App.

I kept changing the prompt, but the writing stopped getting better. I moved rules about wording and layout into code. I left what to say to a separate editor.

## Choosing the right pattern per PR

The harness picks only the patterns each PR needs from [Google's Agent Orchestration Patterns codelab](https://codelabs.developers.google.com/agent-orchestration-patterns-antigravity?hl=en#0), not all five. Specialists work in parallel, and independent verifiers check what they find. An optional Council adds a second code reviewer only when the changes are risky.

The harness checks which files changed and runs local rules first. If the rules find no risk, a model can check just the changes before I spend more on a security review.

One reviewer looks for bugs. Another checks what the author promised, if there's a promise to check. I keep that promise out of the bug review so it doesn't steer what the reviewer sees.

[![Review workflow from routing through parallel Finders and independent Verifiers to GitHub](/assets/garden/review-workflow.svg)](/assets/garden/review-workflow.svg)

That cuts noise. But more reviewers can read the same files and spend more tokens. Even when they work in parallel, I still have to wait for their findings to be checked.

## Cutting token cost and latency in code, not prompts

I put a limit on what the reviewers can read. Bounded Exploration gives them a local MCP server instead of a shell. It lets them read and search code. On supported Codex and `agy` runs, the whole review shares 8 tool calls and 16 KiB of returned text.

With that limit, it helps to know where to look. The Context Map points to tests and to code that calls or is called by the changed code. The reviewers don't have to search from scratch.

On routine PRs, Selective Verification can drop a minor finding the changes disprove. If nothing is left to check, I skip the extra model call.

## Proving it before flipping the default

I replay old PRs with `--at-sha`. It uses the exact commits from that review. I can also give it a saved copy of the PR and linked issues. Nothing gets posted.

The [offline test](https://github.com/taewanu/pr-review-agent/tree/main/eval#controlled-rollout-comparison-offline) uses saved inputs and scripted replies. It passed all six rollout checks. It caught every known bug in the test, and 84.38% of the findings were both valid and distinct.

Then I timed live runs with `agy`. [PR #152](https://github.com/taewanu/pr-review-agent/pull/152) took 49 seconds. [PR #210](https://github.com/taewanu/pr-review-agent/pull/210) took 24 seconds. Compared with about seven minutes before, that's roughly 9× to 18× faster.
