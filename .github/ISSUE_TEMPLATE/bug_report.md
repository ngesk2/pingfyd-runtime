---
name: Bug report
about: Report a defect, a divergence, or a broken invariant
title: ""
labels: bug
assignees: ""
---

## What happened

Describe the defect plainly. If replay or reconstruction diverged, say so in the first line.

## Boundary that failed

Which part of the system failed: identity, lineage, event recording, replay, policy, commit service, infrastructure, or documentation.

## Input

The exact input, event sequence, or steps to reproduce. For replay issues, include the declared reconstruction boundary and the law versions in play if known.

## Expected result

The deterministic result the constitution requires.

## Actual result

What the system produced instead. Paste real output or the state hash you observed; do not paraphrase evidence.

## Environment

Node version, Docker version if relevant, operating system, and the commit SHA you ran.
