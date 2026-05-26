import { SecretManagerServiceClient } from '@google-cloud/secret-manager'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import type {
  TrelloApiResponse,
  TrelloBoardPolicy,
  TrelloMcpConfig,
  TrelloMcpPermissions,
} from './trelloApiTypes'
import {
  resolveTrelloMcpAccess,
  verifyTrelloMcpAccessToken,
} from './trelloMcpAccess'

export type TrelloMcpClientRegistryRecord = {
  clientId?: string
  name?: string | null
  enabled?: boolean
  tokenHash?: string
  trelloCredentialsSecretName?: string
  boardPolicy?: Partial<TrelloBoardPolicy>
  permissions?: Partial<TrelloMcpPermissions>
  limits?: {
    maxCardsPerResponse?: number
    maxChecklistItemsPerCall?: number
  }
}

export type TrelloCredentialsSecret = {
  trelloApiKey: string
  trelloToken: string
}

export type TrelloMcpClientRegistry = {
  getClient: (clientId: string) => Promise<TrelloMcpClientRegistryRecord | null>
  getSecretValue: (secretName: string) => Promise<string | null>
}

const DEFAULT_CLIENT_COLLECTION = 'trelloMcpClients'

const defaultPermissions: TrelloMcpPermissions = {
  read: true,
  createCard: true,
  updateCard: true,
  moveCard: true,
  comments: true,
  checklists: true,
  archiveCard: false,
  deleteCard: false,
}

const defaultBoardPolicy: TrelloBoardPolicy = {
  allowAllBoards: false,
  allowedBoardIds: [],
  defaultBoardIds: [],
}

const ensureFirebaseApp = (): void => {
  if (!getApps().length) {
    initializeApp()
  }
}

const toSecretVersionName = (secretName: string): string => {
  if (secretName.includes('/versions/')) {
    return secretName
  }
  return `${secretName}/versions/latest`
}

const parseSecret = (value: string): TrelloCredentialsSecret | null => {
  try {
    const parsed = JSON.parse(value) as Partial<TrelloCredentialsSecret>
    if (typeof parsed.trelloApiKey === 'string' && typeof parsed.trelloToken === 'string') {
      return {
        trelloApiKey: parsed.trelloApiKey,
        trelloToken: parsed.trelloToken,
      }
    }
  } catch {
    return null
  }
  return null
}

export const createFirestoreTrelloMcpClientRegistry = ({
  collectionName = process.env.TRELLO_MCP_CLIENTS_COLLECTION ?? DEFAULT_CLIENT_COLLECTION,
  secretClient = new SecretManagerServiceClient(),
}: {
  collectionName?: string
  secretClient?: SecretManagerServiceClient
} = {}): TrelloMcpClientRegistry => ({
  getClient: async (clientId: string): Promise<TrelloMcpClientRegistryRecord | null> => {
    ensureFirebaseApp()
    const snapshot = await getFirestore().collection(collectionName).doc(clientId).get()
    if (!snapshot.exists) {
      return null
    }
    return snapshot.data() as TrelloMcpClientRegistryRecord
  },
  getSecretValue: async (secretName: string): Promise<string | null> => {
    const [version] = await secretClient.accessSecretVersion({
      name: toSecretVersionName(secretName),
    })
    return version.payload?.data?.toString() ?? null
  },
})

export const resolveTrelloMcpClientConfig = async ({
  headers,
  registry = createFirestoreTrelloMcpClientRegistry(),
}: {
  headers: Record<string, unknown>
  registry?: TrelloMcpClientRegistry
}): Promise<TrelloApiResponse<TrelloMcpConfig>> => {
  const access = resolveTrelloMcpAccess(headers)
  if (!access.ok || !access.tokenParts) {
    return { statusCode: access.statusCode, data: null, message: access.message }
  }

  const client = await registry.getClient(access.tokenParts.clientId)
  if (!client || client.enabled !== true || !client.tokenHash) {
    return { statusCode: 403, data: null, message: 'Trello MCP client is invalid or disabled' }
  }

  if (!verifyTrelloMcpAccessToken({
    rawToken: access.tokenParts.rawToken,
    expectedHash: client.tokenHash,
  })) {
    return { statusCode: 403, data: null, message: 'Trello MCP authorization token is invalid' }
  }

  if (!client.trelloCredentialsSecretName) {
    return { statusCode: 503, data: null, message: 'Trello MCP client is missing Trello credential secret' }
  }

  const secretValue = await registry.getSecretValue(client.trelloCredentialsSecretName)
  const secret = secretValue ? parseSecret(secretValue) : null
  if (!secret) {
    return { statusCode: 503, data: null, message: 'Trello credentials secret is unavailable or invalid' }
  }

  const boardPolicy: TrelloBoardPolicy = {
    ...defaultBoardPolicy,
    ...client.boardPolicy,
    allowedBoardIds: client.boardPolicy?.allowedBoardIds ?? defaultBoardPolicy.allowedBoardIds,
    defaultBoardIds: client.boardPolicy?.defaultBoardIds ?? defaultBoardPolicy.defaultBoardIds,
  }
  const permissions: TrelloMcpPermissions = {
    ...defaultPermissions,
    ...client.permissions,
  }

  return {
    statusCode: 200,
    data: {
      clientId: access.tokenParts.clientId,
      clientName: client.name ?? null,
      trelloApiKey: secret.trelloApiKey,
      trelloToken: secret.trelloToken,
      boardPolicy,
      permissions,
      maxCardsPerResponse: client.limits?.maxCardsPerResponse ?? 100,
      maxChecklistItemsPerCall: client.limits?.maxChecklistItemsPerCall ?? 30,
      toJSON: () => ({
        clientId: access.tokenParts?.clientId,
        clientName: client.name ?? null,
        trelloApiKey: '[redacted]',
        trelloToken: '[redacted]',
        boardPolicy,
        permissions,
      }),
    },
  }
}
