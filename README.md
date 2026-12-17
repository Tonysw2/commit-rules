# commit-rules

A Claude Code plugin that adds a `/commit` command. It checks with git that there are changes, then has Claude commit them following the Conventional Commits rules in `rules/commit-rules.md` (type, optional scope, imperative description, body, footer, breaking changes), without mentioning Claude or AI in the message.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install commit-rules --marketplace Tonysw2/commit-rules
```

Answer `y` to add the marketplace, then pick a scope. From a shell: `claude plugin install commit-rules --marketplace Tonysw2/commit-rules`.

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `Tonysw2/commit-rules`, then Add plugin.

## Use

Stage your changes, then run `/commit`. Anything after the command is passed as a note, e.g. `/commit mention the hero redesign`. It never pushes.

A project can use its own rules: put them in `.claude/commit-rules.md` in the repository.

## License

MIT. The rules are adapted from qoomon's Conventional Commit Messages cheatsheet (MIT, Copyright (c) 2026 Bengt Brodersen); see `rules/LICENSE-conventional-commits.md`.
