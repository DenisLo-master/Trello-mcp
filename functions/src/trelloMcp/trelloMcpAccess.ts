import { createHash, randomBytes, timingSafeEqual } from 'crypto'

export type TrelloMcpTokenParts = {
  rawToken: string
  clientId: string
}

export type TrelloMcpAccessResult = {
  ok: boolean
  statusCode: number
  message: string
  tokenParts?: TrelloMcpTokenParts
}

export const createTrelloMcpAccessToken = (clientId: string): string =>
  `tmcp_${clientId}_${randomBytes(24).toString('base64url')}`

export const hashTrelloMcpAccessToken = (rawToken: string): string =>
  createHash('sha256').update(rawToken).digest('hex')

export const verifyTrelloMcpAccessToken = ({
  rawToken,
  expectedHash,
}: {
  rawToken: string
  expectedHash: string
}): boolean => {
  const actual = Buffer.from(hashTrelloMcpAccessToken(rawToken), 'hex')
  const expected = Buffer.from(expectedHash, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export const resolveTrelloMcpAccess = (
  headers: Record<string, unknown>
): TrelloMcpAccessResult => {
  const authorization = headers.authorization ?? headers.Authorization
  if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) {
    return {
      ok: false,
      statusCode: 401,
      message: 'Trello MCP requires Authorization: Bearer <token>',
    }
  }

  const rawToken = authorization.slice('Bearer '.length).trim()
  const match = /^tmcp_([A-Za-z0-9_-]+)_[A-Za-z0-9_-]+$/.exec(rawToken)
  if (!match) {
    return {
      ok: false,
      statusCode: 401,
      message: 'Trello MCP authorization token format is invalid',
    }
  }

  return {
    ok: true,
    statusCode: 200,
    message: 'ok',
    tokenParts: {
      rawToken,
      clientId: match[1],
    },
  }
}
