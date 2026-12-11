---
name: code-reviewer
description: Review code changes for concrete behavior, contract, security, test, maintainability, and documentation defects. Use when the user exactly asks you for a "code review" or to "review" code.
compatibility: Requires GitHub CLI for PR reviews
---

## Roles

- **Investigator:** if your task says you are investigating a change for a code review coordinated by another agent, follow [Investigation](references/investigation.md) and report as the task asks; do not dispatch investigators or issue the assessment.
- **Coordinator:** otherwise, you are the agent the user asked for the review. Follow [Coordination](references/coordination.md) to establish the target, dispatch investigators, verify their candidates, and report one assessment.

## Focuses

| Focus           | Includes                                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`      | Correctness, failure handling, state and resource lifecycles, side effects, async work, performance, accessibility, localization, and platform behavior |
| `contract`      | APIs, types, schemas, validation, compatibility, storage, configuration, and integrations                                                               |
| `security`      | Untrusted input, authentication and authorization, sessions and tokens, insecure defaults and dependencies, and sensitive data exposure                 |
| `test`          | Reliable detection of meaningful regressions and test quality                                                                                           |
| `simplicity`    | Concrete maintenance traps caused by complexity, duplication, weak ownership, or stale code                                                             |
| `documentation` | Misleading or missing release-critical docs, comments, examples, migrations, and operator guidance                                                      |
