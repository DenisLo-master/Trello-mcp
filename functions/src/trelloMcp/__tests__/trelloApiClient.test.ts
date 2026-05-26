import { createTrelloApiClient, type TrelloFetch } from '../trelloApiClient'

const createResponse = (body: unknown, status = 200): Response =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

describe('trello API client', () => {
  it('uses OAuth-style Authorization header and creates cards in a list', async () => {
    const calls: Array<{ input: string, init?: RequestInit }> = []
    const fetchImpl: TrelloFetch = async (input, init) => {
      calls.push({ input, init })
      return createResponse({ id: 'card-a', name: 'New card', idBoard: 'board-a', idList: 'list-a' })
    }
    const client = createTrelloApiClient({ apiKey: 'key-a', token: 'token-a', fetchImpl })

    const response = await client.createCard({ listId: 'list-a', name: 'New card' })

    expect(response.statusCode).toBe(200)
    expect(calls[0].input).toBe('https://api.trello.com/1/cards')
    expect(calls[0].init?.method).toBe('POST')
    expect((calls[0].init?.headers as Record<string, string>).Authorization).toContain('oauth_consumer_key="key-a"')
    expect(String(calls[0].init?.body)).toContain('idList=list-a')
  })

  it('maps 429 responses clearly', async () => {
    const fetchImpl: TrelloFetch = async () => new Response('rate limited', {
      status: 429,
      headers: { 'retry-after': '10' },
    })
    const client = createTrelloApiClient({ apiKey: 'key-a', token: 'token-a', fetchImpl })

    const response = await client.listBoards({})

    expect(response.statusCode).toBe(429)
    expect(response.message).toContain('rate limit')
  })
})
