#!/usr/bin/env node
const { spawnSync } = require('child_process')
const { parseArgs } = require('./client-utils')

const main = () => {
  const args = parseArgs()
  const forwarded = process.argv.slice(2).filter(arg => arg !== '--dry-run')
  const command = args['dry-run'] ? ['run', 'client:create', '--', ...forwarded, '--dry-run'] : ['run', 'client:create', '--', ...forwarded]
  const result = spawnSync('npm', command, { stdio: 'inherit', cwd: process.cwd() })
  process.exit(result.status || 0)
}

main()
