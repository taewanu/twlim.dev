---
title: Two skills I use with Claude Code
stage: seed
planted: 2026-11-02
tended: 2026-11-02
topics: [Building with AI]
---

Two Claude Code skills help me choose designs and spot usability problems. Skills are reusable instructions Claude Code can follow for a particular task. Most of mine are still in progress.

## visual-ui-compare

[visual-ui-compare](https://github.com/taewanu/skills/blob/main/plugins/tw/skills/visual-ui-compare/SKILL.md) puts design options side by side in a browser instead of describing them in text. To compare animations, I adjust sliders. The skill then applies my choice to the code.

I used this skill to choose the country selector in Sounds Abroad.

## step-back-as-user

[step-back-as-user](https://github.com/taewanu/skills/blob/main/plugins/tw/skills/step-back-as-user/SKILL.md) walks through one task from a user's perspective and reports where they get stuck. It diagnoses the problem without proposing a redesign.

Before my first commit to this site, the skill found that readers on phones had no way back to the list after reaching the end of a note.

## Install

Install my Claude Code plugin to get both skills:

```
/plugin marketplace add taewanu/skills
/plugin install tw@taewanu
```
