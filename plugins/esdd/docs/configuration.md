# Configuration

## Environment Variables

### ESDD_PATH

Override the default ESDD directory location.

```bash
# Default
.ai/esdd/

# Custom
export ESDD_PATH=.esdd/
```

By default, ESDD stores everything under `.ai/esdd/` relative to your project root. Set `ESDD_PATH` to change this.

## Project Configuration

### config.yaml

Created during `init` at `.ai/esdd/config.yaml`:

```yaml
workflow: spec-global
domains:
  - name: auth
    description: Authentication and session management
  - name: billing
    description: Payment processing and invoicing
```

**Fields:**

| Field      | Description                           |
| ---------- | ------------------------------------- |
| `workflow` | Default workflow for new changes      |
| `domains`  | Named project areas with descriptions |

### Per-Change Configuration

Each change can override the project workflow. When you use `--workflow` with `/esdd new`, a `change.yaml` is created in the change directory:

```yaml
# .ai/esdd/changes/add-auth/change.yaml
workflow: spec-local
```

## Domains

Domains are named areas of your project that organize specifications. Only the spec workflows use them. They are added as changes are archived.

### What domains represent

A domain is a bounded context — a distinct area of functionality with its own requirements:

```yaml
domains:
  - name: auth
    description: Authentication, authorization, and session management
  - name: billing
    description: Subscriptions, invoicing, and payment processing
  - name: notifications
    description: Email, push, and in-app notification delivery
```

### How domains are used

1. **During planning** — Specs are scoped per domain, so each domain gets its own spec file (e.g., `specs/auth.md`)
2. **During archiving** — Delta specs are merged into accumulated domain specs at `.ai/esdd/domains/<domain>.md`
3. **As persistent context** — Accumulated specs give agents understanding of your system that carries across changes

### Domain growth

Domains emerge from changes. When a `spec-global` change introduces specs for a new domain, the archive process adds it to `config.yaml` automatically.

## Directory Structure

After initialization:

```
.ai/esdd/
  config.yaml                     # Project config
  changes/                        # Active changes
    add-user-auth/
      change.yaml                 # Per-change workflow override
      proposal.md                 # Plan artifacts
      specs/
        auth.md
      design.md
      tasks.md
  archive/                        # Completed changes
    2026-03-15-add-billing/
      ...
  templates/                      # (Optional) Project-specific artifact templates
  domains/                        # Accumulated domain specs (spec-global only)
    auth.md                       # Grows with each archived change
    billing.md
```

## Artifact Overrides

You can override artifact properties from `schema.yaml` by adding an `artifacts` section to your `config.yaml`. This lets you customize behavior without forking the plugin.

```yaml
artifacts:
  s-proposal:
    plan:
      review: false
      instruction: |
        Custom proposal instruction...
  s-design:
    plan:
      review: false
      instruction: |
        Custom design instruction...
```

### What you can override

Each artifact supports these properties:

| Property                    | Effect                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `description`               | What the artifact contains; shown to agents that read it as an input                                  |
| `output`                    | Output filename or pattern                                                                            |
| `plan.review`               | Stop to review this artifact and any written since the last review; `false` continues to the next one |
| `plan.instruction`          | Replace the planning instruction entirely                                                             |
| `plan.instruction_addendum` | Append to the base planning instruction                                                               |
| `apply.instruction`         | Replace the apply-phase instruction                                                                   |
| `archive.instruction`       | Replace the archive-phase instruction                                                                 |
| `archive.registers_domains` | Add each archived file with a `description` to `domains`; only for multi-file artifacts               |
| `template`                  | Use a specific template file from `.ai/esdd/templates/`                                               |

### Instruction merge strategy

Instructions follow a three-tier priority:

1. **Explicit override** (`instruction`) — replaces the base entirely
2. **Addendum** (`instruction_addendum`) — appends to the base instruction
3. **Base** — the built-in instruction from `schema.yaml`

### Merge behavior

Overrides use a **two-level merge**. At the artifact level, your config properties are spread over the schema defaults. When both sides have an object for the same key (like `plan`), those objects are also merged — so you can override individual properties without losing siblings:

```yaml
# Only overrides review — instruction is preserved from schema.yaml
artifacts:
  s-proposal:
    plan:
      review: false
```

## Custom Templates

Place project-specific artifact templates in `.ai/esdd/templates/`. Templates there are automatically discovered and used alongside the built-in ones, letting you customize the structure of generated artifacts to match your project's conventions.

## Custom Workflows

Beyond the three built-in workflows, you can define your own in `config.yaml`:

```yaml
workflow: my-default
workflows:
  my-default:
    plan:
      - s-proposal
      - g-tasks
    apply:
      - g-tasks
```

Built-in artifact types for custom workflows: `c-plan`, `c-contracts`, `s-proposal`, `s-specs`, `s-design`, `g-tasks`. You can also define new artifact types in `artifacts`. The order in the `plan` array determines the generation sequence and dependency chain.

Each planning artifact receives the existing files from all preceding artifacts. Built-in artifacts describe only their own sections and inputs, so most recombinations work unchanged. Three contracts connect them:

- **Domains** — specs create one file per domain listed in the preceding artifact's `Domains` section, so a workflow with specs needs an artifact before them that provides it
- **Spec format** — file names, frontmatter `description`, delta headers and `Requirement`/`Scenario` headings, which archive reads
- **Task format** — `## N.` groups and `- [ ] N.M` tasks, which the CLI and apply read

Custom artifacts, templates and instruction overrides must keep the contracts they take part in. The CLI validates configuration structure, not compatibility between artifact contents.
