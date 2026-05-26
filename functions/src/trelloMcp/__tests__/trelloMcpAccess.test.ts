import {
  createTrelloMcpAccessToken,
  hashTrelloMcpAccessToken,
  resolveTrelloMcpAccess,
  verifyTrelloMcpAccessToken,
} from '../trelloMcpAccess'

describe('trello MCP access', () => {
  it('parses and verifies connector tokens', () => {
    const token = createTrelloMcpAccessToken('project-a')
    const access = resolveTrelloMcpAccess({ authorization: `Bearer ${token}` })

    expect(access.ok).toBe(true)
    expect(access.tokenParts?.clientId).toBe('project-a')
    expect(verifyTrelloMcpAccessToken({
      rawToken: token,
      expectedHash: hashTrelloMcpAccessToken(token),
    })).toBe(true)
  })

  it('rejects missing bearer header', () => {
    const access = resolveTrelloMcpAccess({})

    expect(access.ok).toBe(false)
    expect(access.statusCode).toBe(401)
  })
})
