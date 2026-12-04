# Security Policy

## Project status

pingfyd-runtime is an early-stage project maintained by one person. It is under
active development and has no stable release line. Treat everything here as
pre-release software.

## Supported versions

No version is formally supported. Security fixes, when they happen, land on
the `main` branch only. There are no backports and no maintenance branches.

## Reporting a vulnerability

GitHub private vulnerability reporting is not currently enabled on this
repository. Until it is, report suspected vulnerabilities by email to
ngesk2@gmail.com.

Please include:

- A plain description of the issue and what it lets an attacker do.
- The exact steps, input, or event sequence that reproduces it.
- The commit SHA you tested against.

There is no bug bounty, and no response time is promised. This is a solo
project; reports are read and acted on as capacity allows, in severity order.

## A note on evidence records

The kernel is built to store and replay evidence records. When you report an
issue, do not include real tenant data, real customer records, or anyone's
private information in your report. Use synthetic artifacts and invented
identities. A report that needs real data to make its point can say so, and
we will work out a safe way to proceed.

## Scope

In scope: the commit service under `kernel/commit-service`, the constitutional
specification documents, and the repository infrastructure in this repo.

Out of scope: hosted services run by PingFyd or anyone else, and third-party
dependencies except where this repository's own configuration creates the
exposure.
