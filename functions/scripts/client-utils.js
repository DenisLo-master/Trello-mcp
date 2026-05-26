const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const parseArgs = (argv = process.argv.slice(2)) => {
  const args = {}
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index]
    if (!value.startsWith('--')) {
      continue
    }
    const key = value.slice(2)
    const next = argv[index + 1]
    if (!next || next.startsWith('--')) {
      args[key] = true
    } else {
      args[key] = next
      index += 1
    }
  }
  return args
}

const readFirebaseProjectId = (rootDir = path.resolve(__dirname, '../..')) => {
  const explicit = process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT
  if (explicit) {
    return explicit
  }
  const firebasercPath = path.join(rootDir, '.firebaserc')
  if (!fs.existsSync(firebasercPath)) {
    return null
  }
  const parsed = JSON.parse(fs.readFileSync(firebasercPath, 'utf8'))
  return parsed.projects && parsed.projects.default ? parsed.projects.default : null
}

const createAccessToken = (clientId) =>
  `tmcp_${clientId}_${crypto.randomBytes(24).toString('base64url')}`

const hashAccessToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex')

const parseList = (value) => {
  if (!value) {
    return []
  }
  return String(value)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
}

module.exports = {
  parseArgs,
  readFirebaseProjectId,
  createAccessToken,
  hashAccessToken,
  parseList,
}
