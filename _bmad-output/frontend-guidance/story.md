# BMAD story · Modern Web Guidance for frontend work

## Story

As the project owner, I want every agent working on Vyotish’s frontend to consult GoogleChrome’s Modern Web Guidance so implementation and review account for browser support, accessibility, and practical fallbacks.

## Acceptance criteria

- Agents can discover the requirement from Astro-Meta and from a standalone Astro-Frontend checkout.
- BMAD planning records the relevant guide or the reason none applies. Implementation and review use the guide to decide browser support, fallbacks, and verification.
- The official skill and guide lookup work with the project’s Bun workflow.

## Pre-implementation review

Astro-Meta already runs BMAD through its project decisions, stories, and reviews. Add the lookup to those stages and place the runnable instructions in Astro-Frontend so agents have the same entry point in both checkout layouts. Store the official skill at project scope and pin the matching CLI release for reproducible lookup. The integration affects agent tooling and documentation.

## Verification

- Astro-Meta's agent instructions and decision D15 point to the same Astro-Frontend instructions used in standalone checkouts.
- The pinned Bun CLI returned `responsive-table` for a sample frontend search and retrieved the guide with telemetry disabled.
- The project skill and license match the upstream npm release.
