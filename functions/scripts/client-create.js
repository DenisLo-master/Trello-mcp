#!/usr/bin/env node
const admin = require('firebase-admin')
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager')
const {
  createAccessToken,
  hashAccessToken,
  parseArgs,
  parseList,
  readFirebaseProjectId,
} = require('./client-utils')

const main = async () => {
  const args = parseArgs()
  const projectId = args.project || readFirebaseProjectId()
  const clientId = args['client-id']
  const name = args.name || clientId
  const trelloApiKey = args['trello-api-key']
  const trelloToken = args['trello-token']
  const dryRun = args['dry-run'] === true

  if (!projectId || !clientId || !trelloApiKey || !trelloToken) {
    throw new Error('Usage: client:create --client-id <id> --trello-api-key <key> --trello-token <token> [--name <name>] [--allowed-boards a,b] [--default-boards a,b] [--allow-all-boards] [--allow-archive] [--allow-delete] [--project <firebase-project>] [--dry-run]')
  }

  const rawToken = createAccessToken(clientId)
  const tokenHash = hashAccessToken(rawToken)
  const secretId = `trello-mcp-${clientId}-credentials`
  const secretName = `projects/${projectId}/secrets/${secretId}`
  const record = {
    clientId,
    name,
    enabled: true,
    tokenHash,
    trelloCredentialsSecretName: secretName,
    boardPolicy: {
      allowAllBoards: args['allow-all-boards'] === true,
      allowedBoardIds: parseList(args['allowed-boards']),
      defaultBoardIds: parseList(args['default-boards']),
    },
    permissions: {
      read: true,
      createCard: true,
      updateCard: true,
      moveCard: true,
      comments: true,
      checklists: true,
      archiveCard: args['allow-archive'] === true,
      deleteCard: args['allow-delete'] === true,
    },
    limits: {
      maxCardsPerResponse: Number(args['max-cards'] || 100),
      maxChecklistItemsPerCall: Number(args['max-checklist-items'] || 30),
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  if (dryRun) {
    console.log(JSON.stringify({ projectId, record: { ...record, tokenHash: '[hash]' }, rawToken }, null, 2))
    return
  }

  admin.initializeApp({ projectId })
  const secretClient = new SecretManagerServiceClient()
  try {
    await secretClient.createSecret({
      parent: `projects/${projectId}`,
      secretId,
      secret: { replication: { automatic: {} } },
    })
  } catch (error) {
    if (!String(error.message).includes('already exists')) {
      throw error
    }
  }
  await secretClient.addSecretVersion({
    parent: secretName,
    payload: {
      data: Buffer.from(JSON.stringify({ trelloApiKey, trelloToken })),
    },
  })
  await admin.firestore().collection(process.env.TRELLO_MCP_CLIENTS_COLLECTION || 'trelloMcpClients').doc(clientId).set(record)

  console.log(`Created Trello MCP client ${clientId}`)
  console.log(`Connector token: ${rawToken}`)
  console.log('Copy this token now. It is not stored in plaintext.')
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})
