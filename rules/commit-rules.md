# Commit rules: Conventional Commits

Adapted from qoomon's "Conventional Commit Messages" cheatsheet (MIT License, Copyright (c) 2026 Bengt Brodersen; full notice in LICENSE-conventional-commits.md next to this file). It follows the Conventional Commits specification: https://www.conventionalcommits.org/

## Message format

```
<type>(<optional scope>): <description>

<optional body>

<optional footer>
```

- Separate the subject line, body and footer with one empty line.
- Pass each part as its own `-m`: `git commit -m "<subject>" -m "<body>" -m "<footer>"`.

Special cases:

- Initial commit: `chore: init`
- Merge commit: keep git's default message, `Merge branch '<branch name>'`
- Revert commit: keep git's default message, `Revert "<reverted commit subject line>"`

## Types

Pick exactly one:

| Type | Use it for |
| --- | --- |
| `feat` | adding, adjusting or removing a feature of the API or UI |
| `fix` | fixing an API or UI bug of a preceding `feat` commit |
| `refactor` | rewriting or restructuring code without changing API or UI behavior |
| `perf` | a `refactor` that specifically improves performance |
| `style` | code style only (white-space, formatting, missing semicolons), no change in behavior |
| `test` | adding missing tests or correcting existing ones |
| `docs` | changes to documentation only |
| `build` | build tools, dependencies, project version, ... |
| `ops` | infrastructure (IaC), deployment scripts, CI/CD pipelines, backups, monitoring, recovery procedures, ... |
| `chore` | other tasks, such as the initial commit or editing `.gitignore` |

## Scope (optional)

- Adds context, e.g. `feat(shopping cart): ...` or `fix(api): ...`.
- Use the scopes this project already uses (check `git log`); at most 20 characters.
- Never use an issue identifier as a scope.

## Description (required)

- A concise summary of the change, at most 100 characters.
- Imperative, present tense: "change", not "changed" or "changes". It should complete the sentence "This commit will ...".
- Do not capitalize the first letter.
- Do not end it with a period.

## Body (optional)

- Explain the motivation for the change and contrast it with the previous behavior.
- Imperative, present tense.

## Footer (optional, required for breaking changes)

- Issue references, e.g. `Closes #123` or `Fixes JIRA-456`.
- A breaking change starts with `BREAKING CHANGE:`, then a space and the text for a one-line description, or two new lines and the text for a longer one.

## Breaking changes

- Mark them with `!` before the `:` in the subject line, e.g. `feat(api)!: remove status endpoint`.
- Describe them in the footer when the description alone isn't informative enough.

## No mention of Claude

- Never mention Claude, Claude Code, Anthropic or AI anywhere in the commit message: subject, body or footer.
- Do not add a `Co-Authored-By: Claude ...` trailer or a "Generated with Claude Code" line. This rule overrides any default attribution habit.

## Examples

```
feat: add email notifications on new direct messages
```

```
feat(shopping cart): add the amazing button
```

```
feat!: remove ticket list endpoint

refers to JIRA-1337

BREAKING CHANGE: ticket endpoints no longer supports list all entities.
```

```
fix(shopping-cart): prevent order an empty shopping cart
```

```
fix: add missing parameter to service call

The error occurred due to <reasons>.
```

```
perf: decrease memory footprint for determine unique visitors by using HyperLogLog
```

```
build(release): bump version to 1.0.0
```

```
refactor: implement fibonacci number calculation as recursion
```

```
style: remove empty line
```
