import { expect, mock, test } from 'claude-code/testing'

type Seed = { porcelain: string; projectRules?: string; bundledRules?: string }

// Each hook here stands for the engine beneath the plugin.
const engine = (on: Parameters<Parameters<typeof test>[1]>[1], seed: Seed) => {
  const submitted: { text: string; asUser?: true }[] = []
  // Older Claude Code sends the prompt on a timer once the command returns.
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'commit' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', () => ({
    value: { exitCode: 0, stdout: seed.porcelain, stderr: '' },
  }))
  on('fs.read', (_, e) => {
    // The engine hands the path on resolved, with the host's separators.
    const path = e.path.replaceAll('\\', '/')
    if (path.endsWith('.claude/commit-rules.md')) {
      return seed.projectRules ? { value: seed.projectRules } : { deny: 'ENOENT' }
    }
    if (path.endsWith('/rules/commit-rules.md') && seed.bundledRules) return { value: seed.bundledRules }

    return { deny: `ENOENT ${path}` }
  })
  on('prompt.submit', (_, e) => {
    submitted.push({ text: e.text, asUser: e.origin.kind === 'plugin' ? e.origin.asUser : undefined })

    return { text: e.text }
  })

  return { submitted, clock }
}

const start = ($: Parameters<Parameters<typeof test>[1]>[0]) =>
  $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })

test('a clean tree commits nothing', async ($, on) => {
  const { submitted, clock } = engine(on, { porcelain: '', bundledRules: 'Use feat:/fix: prefixes.' })
  await start($)

  const { text } = await $.command.run({ command: 'commit', args: '' })
  await clock.settle()

  expect(text).toBe('Nothing to commit: the working tree is clean.')
  expect(submitted).toEqual([])
})

test('changes go to Claude with the bundled rules and the notes', async ($, on) => {
  const { submitted, clock } = engine(on, { porcelain: ' M app/page.tsx\n', bundledRules: 'Use feat:/fix: prefixes.' })
  await start($)

  const { text } = await $.command.run({ command: 'commit', args: 'mention the hero' })
  await clock.settle()

  expect(text).toBe('Committing with the rules from the commit-rules plugin…')
  expect(submitted.length).toBe(1)
  expect(submitted[0].asUser).toBe(true)
  expect(submitted[0].text).toContain('Use feat:/fix: prefixes.')
  expect(submitted[0].text).toContain('Extra notes from me for this commit: mention the hero')
})

test("a project's own rules win over the bundled ones", async ($, on) => {
  const { submitted, clock } = engine(on, {
    porcelain: '?? new.ts\n',
    projectRules: 'Project rule: write in Portuguese.',
    bundledRules: 'Use feat:/fix: prefixes.',
  })
  await start($)

  await $.command.run({ command: 'commit', args: '' })
  await clock.settle()

  expect(submitted[0].text).toContain('Project rule: write in Portuguese.')
  expect(submitted[0].text).not.toContain('Use feat:/fix: prefixes.')
})

test('no rules anywhere says where to put them', async ($, on) => {
  const { submitted, clock } = engine(on, { porcelain: ' M a.ts\n' })
  await start($)

  const { text } = await $.command.run({ command: 'commit', args: '' })
  await clock.settle()

  expect(text).toContain('No commit rules found')
  expect(submitted).toEqual([])
})
