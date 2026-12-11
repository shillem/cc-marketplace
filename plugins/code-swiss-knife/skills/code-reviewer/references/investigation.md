# Investigation

Read the complete changed functions and their surrounding context, and map what the change touches, including consumers beyond the diff.

After mapping, apply the cue section below for each requested focus; a broad review uses all of them. The cues are prompts for investigating relevant paths, not a checklist to mention in the report. Their "report only when" thresholds are the coordinator's bar; return borderline candidates you cannot refute and name the missing evidence.

Phrase each candidate as a concrete scenario, and generate plausible candidates before ruling any out:

```text
Runtime or contract: Under [condition], the changed path does [behavior], producing [wrong result] for [affected party].
Regression protection: [Meaningful regression] can ship because [current controls do not detect it].
Maintenance or docs: [Current structural or guidance defect] is likely to cause [specific divergence, wrong change, or wrong user action].
```

Try to disprove each candidate by tracing guards, validation, cleanup, and ownership along the affected paths. Do not treat a polished explanation or a confidence label as evidence. Report candidates not refuted by inspection; the coordinator runs final verification.

## Behavior

- Trace changed branches, defaults, early returns, fallbacks, error handling, retries, cancellation, and cleanup; scrutinize broad catches, swallowed exceptions, and empty handlers.
- Check empty, missing, duplicate, repeated, minimum, maximum, stale, reordered, and unknown values where the changed path accepts them.
- Follow partial failure in multi-step work: what remains if an earlier write or side effect succeeds and a later step fails?
- Check repeated or concurrent execution for races, duplicate effects, stale state, and non-idempotent retries.
- Follow async work past disposal, timeout, cancellation, shutdown, or ownership changes.
- Check resource lifetime for transactions, locks, files, timers, listeners, subscriptions, buffers, and temporary data, and keep caches, derived state, indexes, and generated output consistent after changes.
- Look for observable performance regressions such as repeated I/O, N+1 work, unbounded collection, missing limits, blocking work, or retry storms.
- For user-facing changes, inspect relevant keyboard, assistive-technology, locale, layout, browser, and platform behavior.

## Contract

- Identify changed public APIs, serialized data, schemas, storage formats, CLI flags, events, plugin interfaces, environment requirements, and integration payloads.
- Find existing callers, old persisted data, stale configuration, and external consumers that rely on the previous shape or semantics.
- Check whether required values, ranges, ownership, and invariants are enforced at the boundary rather than merely documented or cast.
- Check safe defaults, unknown enum or status values, version skew, migration ordering, rollback behavior, and generated artifacts.
- Inspect dependency and configuration changes for incompatible versions.

## Security

- Follow untrusted values into SQL, commands, paths, rendering, deserialization, redirects, webhooks, outbound requests, archives, and uploads.
- Check authorization at the resource and tenant boundary that owns the operation; do not assume an outer caller always enforces it.
- Check cookies, sessions, tokens, CORS, redirect policy, and transport settings when network or authentication boundaries change.
- Inspect dependency and configuration changes for vulnerable versions, exposed debug surfaces, and insecure defaults.
- Look for secrets or sensitive data in logs, errors, telemetry, diagnostics, or output, or crossing persistence, transport, or third-party boundaries.

## Test

- For a bug fix, identify a test that would fail on the original defect.
- For important changed behavior, determine whether a test fails when the behavior is removed, reversed, or silently skipped.
- Inspect deleted, skipped, loosened, or re-snapshotted tests and confirm intended behavior—not a silenced failure—justifies the change.
- Check negative and boundary paths for validation, permissions, parsing, migrations, side effects, retries, cleanup, and dependency failures.
- Prefer observable outcomes over internal calls, mock interactions, snapshots, or implementation-specific ordering.
- Check fixtures and tests for dependence on clocks, random values, global state, network access, environment, caches, or execution order.
- Report a protection gap only when a meaningful regression can realistically ship unnoticed. Recommend the earliest reliable control: usually an integration test across boundaries or a unit test for isolated logic. When deterministic tests are unsuitable, name a benchmark, load check, deployment check, or other concrete substitute rather than waiving protection.

## Simplicity

- Look for a new second source of truth, copied validation, parallel normalization, repeated conditions, or feature logic in the wrong owner.
- Challenge new flags, nullable states, modes, wrappers, registries, factories, adapters, and compatibility branches that serve only one current case.
- Check whether removed or replaced behavior left dead branches, old names, stale flags, or transitional code.
- Report complexity only when it creates a concrete risk: future changes will likely happen in the wrong place, duplicated behavior can diverge, or control flow and side effects become materially difficult to trace.
- Prefer fixes that address the underlying cause and preserve unrelated behavior. Remove unnecessary logic, reuse the appropriate owner, strengthen the relevant boundary, or consolidate actual duplication when that resolves the problem.

## Documentation

- Cross-check changed comments, examples, commands, screenshots, defaults, payloads, and error descriptions against the implementation.
- Search for stale guidance when behavior, configuration, permissions, migrations, dependencies, or public contracts change.
- Check whether users, operators, or integrators need upgrade, rollback, troubleshooting, or compatibility instructions.
- Report missing documentation only when a named audience could take the wrong action or make the wrong decision without it.
