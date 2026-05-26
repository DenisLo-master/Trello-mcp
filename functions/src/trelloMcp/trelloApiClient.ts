import {
  resolveTrelloErrorMessage,
  toTrelloExceptionMessage,
} from './trelloApiErrors'
import type {
  TrelloAction,
  TrelloApiClient,
  TrelloApiResponse,
  TrelloBoard,
  TrelloCard,
  TrelloCheckItem,
  TrelloChecklist,
  TrelloCreateCardParams,
  TrelloList,
  TrelloRateLimitInfo,
  TrelloUpdateCardParams,
} from './trelloApiTypes'

export type TrelloFetch = (input: string, init?: RequestInit) => Promise<Response>

type CreateTrelloApiClientOptions = {
  apiKey: string
  token: string
  baseUrl?: string
  fetchImpl?: TrelloFetch
}

type RequestOptions = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  path: string
  query?: Record<string, unknown>
  body?: Record<string, unknown>
}

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '')

const isDefined = (value: unknown): boolean => {
  if (typeof value === 'undefined' || value === null) {
    return false
  }
  if (typeof value === 'string' && value.trim().length === 0) {
    return false
  }
  if (Array.isArray(value) && !value.length) {
    return false
  }
  return true
}

const pickDefined = (
  entries: Array<[string, unknown]>
): Record<string, unknown> => entries.reduce<Record<string, unknown>>((accumulator, [key, value]) => {
  if (!isDefined(value)) {
    return accumulator
  }
  return { ...accumulator, [key]: Array.isArray(value) ? value.join(',') : value }
}, {})

const buildUrl = ({
  baseUrl,
  path,
  query = {},
}: {
  baseUrl: string
  path: string
  query?: Record<string, unknown>
}): string => {
  const url = new URL(`${trimTrailingSlash(baseUrl)}${path}`)
  Object.entries(query)
    .filter(([, value]) => isDefined(value))
    .forEach(([key, value]) => {
      url.searchParams.set(key, String(value))
    })
  return url.toString()
}

const parseResponseBody = async (response: Response): Promise<unknown> => {
  const rawText = await response.text()
  if (!rawText) {
    return null
  }
  try {
    return JSON.parse(rawText)
  } catch {
    return rawText
  }
}

const getRateLimitInfo = (response: Response): TrelloRateLimitInfo => ({
  apiKeyLimit: response.headers.get('x-rate-limit-api-key-max'),
  apiKeyRemaining: response.headers.get('x-rate-limit-api-key-remaining'),
  tokenLimit: response.headers.get('x-rate-limit-api-token-max'),
  tokenRemaining: response.headers.get('x-rate-limit-api-token-remaining'),
  retryAfter: response.headers.get('retry-after'),
})

const toArray = <T>(value: unknown): T[] => Array.isArray(value) ? value as T[] : []

const requestTrello = async ({
  apiKey,
  token,
  baseUrl,
  fetchImpl,
  request,
}: {
  apiKey: string
  token: string
  baseUrl: string
  fetchImpl: TrelloFetch
  request: RequestOptions
}): Promise<TrelloApiResponse<unknown>> => {
  const body = request.body ? new URLSearchParams(
    Object.entries(request.body)
      .filter(([, value]) => isDefined(value))
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(',') : String(value)])
  ).toString() : undefined

  const response = await fetchImpl(buildUrl({ baseUrl, path: request.path, query: request.query }), {
    method: request.method,
    headers: {
      Accept: 'application/json',
      Authorization: `OAuth oauth_consumer_key="${apiKey}", oauth_token="${token}"`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body,
  })
  const responseBody = await parseResponseBody(response)
  const rateLimit = getRateLimitInfo(response)

  if (!response.ok) {
    return {
      statusCode: response.status,
      data: null,
      message: resolveTrelloErrorMessage(response.status, responseBody, rateLimit),
      rateLimit,
    }
  }

  return {
    statusCode: response.status,
    data: responseBody,
    rateLimit,
  }
}

const cardParamsToBody = (
  params: TrelloCreateCardParams | TrelloUpdateCardParams
): Record<string, unknown> => pickDefined([
  ['idList', 'listId' in params ? params.listId : undefined],
  ['name', params.name],
  ['desc', params.desc],
  ['closed', 'closed' in params ? params.closed : undefined],
  ['due', params.due],
  ['start', params.start],
  ['dueComplete', params.dueComplete],
  ['idLabels', params.idLabels],
  ['idMembers', params.idMembers],
  ['pos', params.pos],
])

export const createTrelloApiClient = ({
  apiKey,
  token,
  baseUrl = 'https://api.trello.com/1',
  fetchImpl = fetch as TrelloFetch,
}: CreateTrelloApiClientOptions): TrelloApiClient => {
  const request = async (requestOptions: RequestOptions): Promise<TrelloApiResponse<unknown>> => {
    return requestTrello({ apiKey, token, baseUrl, fetchImpl, request: requestOptions })
  }

  return {
    listBoards: async ({ includeClosed = false }) => {
      try {
        const response = await request({
          method: 'GET',
          path: '/members/me/boards',
          query: pickDefined([
            ['filter', includeClosed ? 'all' : 'open'],
            ['fields', 'id,name,url,shortUrl,closed,idOrganization'],
          ]),
        })
        return { ...response, data: response.data ? toArray<TrelloBoard>(response.data) : null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    getBoard: async ({ boardId }) => {
      try {
        const response = await request({
          method: 'GET',
          path: `/boards/${encodeURIComponent(boardId)}`,
          query: { fields: 'id,name,url,shortUrl,closed,idOrganization' },
        })
        return { ...response, data: response.data as TrelloBoard | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    listLists: async ({ boardId, includeClosed = false }) => {
      try {
        const response = await request({
          method: 'GET',
          path: `/boards/${encodeURIComponent(boardId)}/lists`,
          query: pickDefined([
            ['filter', includeClosed ? 'all' : 'open'],
            ['fields', 'id,name,closed,idBoard,pos'],
          ]),
        })
        return { ...response, data: response.data ? toArray<TrelloList>(response.data) : null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    getList: async ({ listId }) => {
      try {
        const response = await request({
          method: 'GET',
          path: `/lists/${encodeURIComponent(listId)}`,
          query: { fields: 'id,name,closed,idBoard,pos' },
        })
        return { ...response, data: response.data as TrelloList | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    listCards: async ({ boardId, listId, filter = 'open', limit = 50 }) => {
      try {
        const basePath = listId ?
          `/lists/${encodeURIComponent(listId)}/cards` :
          `/boards/${encodeURIComponent(boardId ?? '')}/cards/${filter}`
        const response = await request({
          method: 'GET',
          path: basePath,
          query: pickDefined([
            ['fields', 'id,name,desc,closed,url,shortUrl,idBoard,idList,idLabels,idMembers,due,start,dueComplete,pos'],
            ['limit', limit],
          ]),
        })
        return { ...response, data: response.data ? toArray<TrelloCard>(response.data).slice(0, limit) : null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    getCard: async ({ cardId, includeChecklists = true, includeComments = false, includeMembers = true }) => {
      try {
        const response = await request({
          method: 'GET',
          path: `/cards/${encodeURIComponent(cardId)}`,
          query: pickDefined([
            ['fields', 'id,name,desc,closed,url,shortUrl,idBoard,idList,idLabels,idMembers,due,start,dueComplete,pos'],
            ['checklists', includeChecklists ? 'all' : 'none'],
            ['members', includeMembers],
            ['member_fields', 'id,username,fullName'],
            ['actions', includeComments ? 'commentCard' : undefined],
            ['actions_limit', includeComments ? 25 : undefined],
          ]),
        })
        return { ...response, data: response.data as TrelloCard | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    createCard: async (params) => {
      try {
        const response = await request({ method: 'POST', path: '/cards', body: cardParamsToBody(params) })
        return { ...response, data: response.data as TrelloCard | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    updateCard: async (params) => {
      try {
        const response = await request({
          method: 'PUT',
          path: `/cards/${encodeURIComponent(params.cardId)}`,
          body: cardParamsToBody(params),
        })
        return { ...response, data: response.data as TrelloCard | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    createChecklist: async ({ cardId, name }) => {
      try {
        const response = await request({
          method: 'POST',
          path: `/cards/${encodeURIComponent(cardId)}/checklists`,
          body: { name },
        })
        return { ...response, data: response.data as TrelloChecklist | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    createCheckItem: async ({ checklistId, name, pos }) => {
      try {
        const response = await request({
          method: 'POST',
          path: `/checklists/${encodeURIComponent(checklistId)}/checkItems`,
          body: { name, pos },
        })
        return { ...response, data: response.data as TrelloCheckItem | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    updateCheckItem: async ({ cardId, checkItemId, name, state }) => {
      try {
        const response = await request({
          method: 'PUT',
          path: `/cards/${encodeURIComponent(cardId)}/checkItem/${encodeURIComponent(checkItemId)}`,
          body: { name, state },
        })
        return { ...response, data: response.data as TrelloCheckItem | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    addComment: async ({ cardId, text }) => {
      try {
        const response = await request({
          method: 'POST',
          path: `/cards/${encodeURIComponent(cardId)}/actions/comments`,
          body: { text },
        })
        return { ...response, data: response.data as TrelloAction | null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
    deleteCard: async ({ cardId }) => {
      try {
        const response = await request({
          method: 'DELETE',
          path: `/cards/${encodeURIComponent(cardId)}`,
        })
        return { ...response, data: response.statusCode >= 200 && response.statusCode < 300 ? { deleted: true } : null }
      } catch (error) {
        return { statusCode: 500, data: null, message: toTrelloExceptionMessage(error) }
      }
    },
  }
}
