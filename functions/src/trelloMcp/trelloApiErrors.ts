import type { TrelloRateLimitInfo } from './trelloApiTypes'

export const resolveTrelloErrorMessage = (
  statusCode: number,
  rawBody?: unknown,
  rateLimit?: TrelloRateLimitInfo
): string => {
  const suffix = typeof rawBody === 'string' && rawBody.trim() ? `: ${rawBody}` : ''
  if (statusCode === 401) {
    return `Trello authentication failed${suffix}`
  }
  if (statusCode === 403) {
    return `Trello denied access for the configured token${suffix}`
  }
  if (statusCode === 404) {
    return `Trello resource was not found or is not accessible${suffix}`
  }
  if (statusCode === 429) {
    const retryText = rateLimit?.retryAfter ? ` Retry after ${rateLimit.retryAfter} seconds.` : ''
    return `Trello rate limit exceeded.${retryText}`
  }
  return `Trello API request failed with status ${statusCode}${suffix}`
}

export const toTrelloExceptionMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return `Trello API request failed: ${error.message}`
  }
  return 'Trello API request failed with an unknown error'
}
