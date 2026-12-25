---
title: PR Review Agent build log
stage: seed
planted: 2026-06-12
tended: 2026-12-25
topics: [Building with AI]
---

[PR Review Agent](https://github.com/taewanu/pr-review-agent) reviews pull requests and posts its findings on GitHub. It runs on my laptop. It also reviews its own PRs.

## From a single-prompt reviewer to a GitHub App

I started with one prompt, headless Claude Code, and some Bash and Python. In [PR #95](https://github.com/taewanu/pr-review-agent/pull/95), the agent found a bug in its own reply batching. It could delete a draft review on someone else's PR. I fixed it and added a test. The agent confirmed the fix.

The agent wrote a footer that offered to delete each review. GitHub can't delete a submitted review. I found that by trying it myself. A `launchd` timer also stopped firing without an error. I replaced it with a loop. Then the loop froze on a `git fetch`, so I added network timeouts.

Prompt tuning stopped improving the review's voice. I narrowed the validator to rules about words and structure. The editor handled what the review said.

At first the agent posted from my account. I couldn't tell its comments from mine by who posted them. It couldn't create check runs either. In v0.5.0 it moved to a self-hosted GitHub App. Now it has its own identity and a `review` check. Testing the switch on a real PR caught two bugs that three rounds of review had missed.

I also tried a [single-agent mode](https://github.com/taewanu/pr-review-agent/blob/main/docs/adr/0034-review-mode-and-lens-set-dials.md) that removed a dispatch layer. It used 27–39% fewer tokens at the same recall in that comparison.

## Choosing the right pattern per PR

Changed paths and Semgrep rules route the PR first. Neither calls a model. If those rules find no risk and the diff qualifies, Risk Check looks at the diff alone.

The selected Finders run in parallel. Code always looks for bugs. Intent runs when the PR or a linked issue gives it a concrete claim to check. Security looks for vulnerabilities when the router calls for it. Only the Intent Finder and its Verifier see the author's claims.

On a risky diff, an optional Council adds a second Code Finder. They don't vote. One independent Code Verifier checks drafts from both. Intent and Security have their own independent Verifiers. Each Verifier checks the evidence and removes duplicates within its group.

<Image
  src="/assets/garden/review-workflow.svg"
  alt="Review workflow from routing through parallel Finders and independent Verifiers to GitHub"
  width={1134}
  height={488}
  className="my-5 h-auto rounded-lg border border-underline"
/>

## Cutting token cost and latency in code, not prompts

Bounded Exploration gives Finders and Verifiers a local MCP server instead of a shell. The server exposes up to five read-only tools at a time. Compatible live reviews on Codex and Antigravity CLI (`agy`) share a cap of 8 calls and 16 KiB of returned text. That's a cap on tool output, not on tokens.

The optional Context Map uses Tree-sitter to point to callers, tests, and callees. Serena can add Python and TypeScript call sites. The Context Map gives agents a place to start instead of making them search from scratch.

Selective Verification can drop a Code nit when a newly added JavaScript or TypeScript Boolean constant directly contradicts it. It doesn't do this on risky PRs or when Security runs. If no drafts survive for a Finder, its Verifier doesn't run.

## Proving it before flipping the default

I can replay an old PR with `--at-sha`. It pins the base and head and can use a frozen copy of the PR and linked issue text. It doesn't post to GitHub.

The [offline replay](https://github.com/taewanu/pr-review-agent/tree/main/eval#controlled-rollout-comparison-offline) uses frozen inputs and scripted agent outputs. It passed all six rollout gates at 100% recall and 84.38% precision. That checks the workflow on those fixtures, not how well a live model reviews new PRs.

In separate live `agy` benchmarks, [PR #152](https://github.com/taewanu/pr-review-agent/pull/152) took 49 seconds and [PR #210](https://github.com/taewanu/pr-review-agent/pull/210) took 24 seconds. Earlier runs took about seven minutes.

The [TUI](https://github.com/taewanu/pr-review-agent/blob/main/docs/tui.md) runs the same daemon. I can use it to pick models, review one PR, or watch each step as reviews run. The demo replays three reviews without calling GitHub or any model.
