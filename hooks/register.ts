import type { EngineInterface, Register } from 'claude-code'

const COMMAND = 'commit'
// A project can keep its own rules; otherwise the ones shipped with the plugin apply.
const PROJECT_RULES = '.claude/commit-rules.md'
const BUNDLED_RULES = 'rules/commit-rules.md'

type Rules = { text: string; from: string }

const readRules = async ($: EngineInterface): Promise<Rules | undefined> => {
  const places = [
    { path: PROJECT_RULES, from: PROJECT_RULES },
    { path: `${$.plugin.root}/${BUNDLED_RULES}`, from: 'the commit-rules plugin' },
  ]
  for (const { path, from } of places) {
    const text = await $.fs.read(path).catch(() => undefined)
    if (typeof text === 'string' && text.trim() !== '') return { text: text.trim(), from }
  }

  return undefined
}

const instructions = (rules: Rules, notes: string) =>
  [
    'Commit the current changes in this repository, following the commit rules below exactly.',
    '',
    `<commit-rules source="${rules.from}">`,
    rules.text,
    '</commit-rules>',
    '',
    'How to do it:',
    '1. Run `git status`, `git diff` and `git diff --staged` to see what changed.',
    '2. Stage files the way the rules say. If the rules say nothing about staging, commit only what is already staged; if nothing is staged, stop and tell me instead of committing.',
    '3. Write the commit message exactly as the rules require: format, language, length, prefixes, body, and any rule about co-author or attribution lines. If the rules call for several commits, make them.',
    '4. Run `git commit`, then show me `git log -1 --stat` (or the log of every commit you made).',
    'Do not push, amend, rebase or skip git hooks unless the rules explicitly say to.',
    ...(notes ? ['', `Extra notes from me for this commit: ${notes}`] : []),
  ].join('\n')

const say = (text: string) => ({ text, isTextDisplayOnly: true as const })

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: 'Commit changes following your commit rules',
      argumentHint: '[notes for this commit]',
    })

    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    const status = await $.process
      .run(['git', 'status', '--porcelain'])
      .catch(() => undefined)
    if (!status) return say('/commit could not run git. Is git installed and on PATH?')
    if (status.exitCode !== 0) {
      return say(`/commit needs a git repository: ${status.stderr.trim() || 'git status failed'}`)
    }
    if (status.stdout.trim() === '') return say('Nothing to commit: the working tree is clean.')

    const rules = await readRules($)
    if (!rules) {
      return say(
        `No commit rules found. Add them to ${PROJECT_RULES} in this project, or to ${BUNDLED_RULES} in the plugin folder (${$.plugin.root}).`,
      )
    }

    const text = instructions(rules, e.args.trim())
    const isQueued = await $.prompt
      .submit({ text, asUser: true, consent: 'Typed /commit' })
      .then(
        () => true,
        () => false,
      )
    // Claude Code before 2.1.345 refuses a submit inside a command.run hook
    // (it would wait on this very turn): send it once the hook has returned.
    if (!isQueued) {
      $.clock.after(0, () => {
        $.prompt
          .submit({ text, asUser: true })
          .catch(() => $.ui.toast('/commit could not hand the commit to Claude.'))
      })
    }

    return say(`Committing with the rules from ${rules.from}…`)
  })
}
