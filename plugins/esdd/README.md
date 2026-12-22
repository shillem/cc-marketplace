# ESDD — Express Spec-Driven Development

**Agree on what a change must do and why, then build and verify it against that agreement.**

A Claude Code plugin for planning a change with your agent before it writes code.

In ESDD, a spec is that agreement: a short, reviewable description of what must be true once the change is done. The [workflow](#workflows) you choose decides what form it takes and whether it lives on after the change.

## Why Spec-Driven Development

AI coding agents excel with precise, written direction but struggle with ambiguity. Conversational prompting ("vibe coding") creates an encoding/decoding gap between what you intend and what the agent produces. Intent stays implicit, context gets lost across iterations, and ambiguity compounds — the wider the gap, the more rework you get.

This gap manifests in four structural limits:

- **Task scope limits** — agents break on multi-file, multi-hour work. Quality degrades as scope expands, producing code that compiles but doesn't solve the right problem.
- **Repository blindness** — agents don't know your conventions, approved libraries, or architectural decisions. They infer patterns from whatever code they find, including legacy code no one follows anymore.
- **Feature context blindness** — agents can't infer requirements, edge cases, acceptance criteria, or integration points from a prompt alone. They build features that work technically but don't fit the system.
- **Uncontrolled autonomy** — without checkpoints, agents make architecture-level decisions silently and return opaque bulk updates with no traceability.

**The core insight:** agreeing on _what must hold_ before writing code creates natural review gates where small document reviews catch big problems before thousands of lines of code are generated.

ESDD narrows the encoding/decoding gap by addressing each limit directly:

- **Enforced decomposition** — complex work becomes a pipeline of small, scoped artifacts. Tasks are organized as deliverable-focused vertical slices that cut through the stack end-to-end, with testable checkpoints between each group.
- **Project context** — planning starts from your existing code and project instructions, preventing agents from generating generic code based on training data rather than your actual conventions.
- **Explicit requirements** — what must be true, including edge cases and failures, is written down before implementation. Agents write tests from it and verify the finished change against it.
- **Review gates** — certain artifacts trigger interactive review during planning. ESDD surfaces key decisions, assumptions, and scope questions for you to validate before moving on. The agent shows you what it's thinking before writing a single line of code.

### What "Express" means

Full spec-driven workflows can feel heavyweight. Monolithic planning prompts pack hundreds of instructions into a single context window, exceeding the ~150-200 instruction budget that LLMs can reliably follow. Steps get skipped unpredictably. Reviewing a thousand-line plan isn't leverage — it's just different work.

ESDD keeps the leverage while cutting the ceremony:

- **Control flow over prompts** — instead of one mega-prompt hoping the agent follows every step, ESDD uses actual control flow to route agents through focused phases with smaller instruction sets
- **Lean review surfaces** — you review short documents before any code exists. Code review is lighter because the approach and expected behavior are already agreed
- **Configurable workflows** — choose whether specs end with the change or accumulate over time, and adjust artifacts, instructions and templates per project. Small changes keep each artifact short

## Quick Start

```
/esdd               # Show command usage and key flags
/esdd init          # Set up ESDD for your project
/esdd new           # Plan a new change
/esdd apply         # Implement the planned tasks
/esdd verify        # Check implementation against intent
/esdd archive       # Archive change
```

If you forget a command's shape, run `/esdd` without an action to see a compact reference with usage and key flags.

## How It Works

### Artifacts

ESDD produces structured documents during planning. Each artifact has a specific purpose and builds on the ones before it.

The default `contract` workflow produces three:

| Artifact      | Purpose                                                                   |     Review     |
| ------------- | ------------------------------------------------------------------------- | :------------: |
| **Plan**      | Why the change is needed, what it covers and how it will be made          | With contracts |
| **Contracts** | What must hold, why it matters and what tests must prove                  |      Yes       |
| **Tasks**     | Implementation checklist grouped into deliverable-focused vertical slices |       No       |

A contract looks like this:

```markdown
## An invitation can be redeemed at most once

**Why:** A forwarded invitation would let strangers join the customer's workspace.

**Prove:** Integration test through the redeem endpoint, with the real database

- Redeeming a used invitation is refused and adds no member
- Two simultaneous redemptions add exactly one member
```

The reason tells the agent which cases matter and what each test must assert. The `spec-*` workflows produce [different artifacts](docs/workflows.md#spec-chain).

Artifacts marked with interactive review are **review artifacts** — ESDD pauses to surface decisions and ask for your input before moving on (unless `--fast` is used). This is where you steer: correcting a plan is much cheaper than correcting the code built from it.

For changes involving persisted state, background work, retries, external systems, time-dependent behavior, or versioned configuration, planning and verification also cover applicable failure modes such as repeated execution, partial failure, concurrent modification, stale state, boundary times, and compatibility.

See [Artifacts Reference](docs/artifacts.md) for full details.

## Workflows

ESDD ships with three built-in workflows. `contract` is the default:

| Workflow      | Plan                              | Apply | Archive | Required behavior                                        |
| ------------- | --------------------------------- | ----- | ------- | -------------------------------------------------------- |
| `contract`    | plan → contracts → tasks          | tasks | —       | Agreed as contracts, then preserved by tests             |
| `spec-global` | proposal → specs → design → tasks | tasks | specs   | Merge into domain specs that persist across changes      |
| `spec-local`  | proposal → specs → design → tasks | tasks | —       | Serve the current change and stay with it in the archive |

### What happens to the spec

With `contract`, the tests written from the contracts preserve the behavior, so there is no spec to maintain. The contracts stay in the archived change as a record.

The `spec-*` workflows write requirements per **domain**, a named area of your system such as `auth` or `billing`. `spec-global` merges them into `.ai/esdd/domains/` when a change is archived, building a description of the system that agents can read in later changes. `spec-local` leaves them in the archived change.

See [Workflows](docs/workflows.md) for when and why to use each.

## Commands

| Command    | Usage                                                  | Purpose                                       | Key flags              |
| ---------- | ------------------------------------------------------ | --------------------------------------------- | ---------------------- |
| `init`     | `/esdd init`                                           | Initialize ESDD for the project               | —                      |
| `new`      | `/esdd new [change-name] [--fast] [--workflow <name>]` | Create and plan a new change                  | `--fast`, `--workflow` |
| `continue` | `/esdd continue [change-name] [--fast]`                | Resume planning an incomplete change          | `--fast`               |
| `apply`    | `/esdd apply [change-name] [--fast]`                   | Implement planned tasks group by group        | `--fast`               |
| `verify`   | `/esdd verify [change-name]`                           | Verify implementation matches what was agreed | —                      |
| `archive`  | `/esdd archive [change-name] [--skip-verify]`          | Archive change                                | `--skip-verify`        |
| `view`     | `/esdd view`                                           | Show project status dashboard                 | —                      |

See [Commands Reference](docs/commands.md) for full details.

## Configuration

**Environment variables**  
`ESDD_PATH` — Override the default `.ai/esdd` directory location

**Project files**  
`.ai/esdd/config.yaml` — Project workflow, plus domain definitions for the `spec-*` workflows  
`.ai/esdd/domains/` — Accumulated domain specifications (`spec-global` only)  
`<change>/change.yaml` — Per-change configuration (workflow, created automatically)

See [Configuration](docs/configuration.md) for full setup details.

## License

MIT
