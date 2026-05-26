#!/usr/bin/env node
const admin = require('firebase-admin')
const { parseArgs, readFirebaseProjectId } = require('./client-utils')

const main = async () => {
  const args = parseArgs()
  const projectId = args.project || readFirebaseProjectId()
  if (!projectId) {
    throw new Error('Firebase project id is required. Use --project or .firebaserc.')
  }
  admin.initializeApp({ projectId })
  const snapshot = await admin.firestore().collection(process.env.TRELLO_MCP_CLIENTS_COLLECTION || 'trelloMcpClients').get()
  snapshot.docs.forEach(doc => {
    const data = doc.data()
    console.log(JSON.stringify({
      clientId: doc.id,
      name: data.name,
      enabled: data.enabled,
      boardPolicy: data.boardPolicy,
      permissions: data.permissions,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    }, null, 2))
  })
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})
