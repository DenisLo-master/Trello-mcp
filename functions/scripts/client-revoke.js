#!/usr/bin/env node
const admin = require('firebase-admin')
const { parseArgs, readFirebaseProjectId } = require('./client-utils')

const main = async () => {
  const args = parseArgs()
  const projectId = args.project || readFirebaseProjectId()
  const clientId = args['client-id']
  if (!projectId || !clientId) {
    throw new Error('Usage: client:revoke --client-id <id> [--project <firebase-project>]')
  }
  admin.initializeApp({ projectId })
  await admin.firestore()
    .collection(process.env.TRELLO_MCP_CLIENTS_COLLECTION || 'trelloMcpClients')
    .doc(clientId)
    .set({ enabled: false, revokedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, { merge: true })
  console.log(`Revoked Trello MCP client ${clientId}`)
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})
