import type {
  TrelloApiResponse,
  TrelloBoard,
  TrelloCard,
  TrelloChecklist,
  TrelloList,
} from './trelloApiTypes'

export type TrelloToolResult = {
  content: Array<{ type: 'text', text: string }>
  structuredContent?: Record<string, unknown>
  isError?: boolean
}

export const createToolTextResult = (
  text: string,
  structuredContent: Record<string, unknown> = {}
): TrelloToolResult => ({
  content: [{ type: 'text', text }],
  structuredContent,
})

export const createToolErrorResult = (
  text: string,
  structuredContent: Record<string, unknown> = {}
): TrelloToolResult => ({
  content: [{ type: 'text', text }],
  structuredContent,
  isError: true,
})

export const createApiErrorToolResult = <T>(
  response: TrelloApiResponse<T>
): TrelloToolResult => createToolErrorResult(
  response.message ?? `Trello API request failed with status ${response.statusCode}`,
  { statusCode: response.statusCode, rateLimit: response.rateLimit }
)

export const formatBoard = (board: TrelloBoard): string =>
  `Board ${board.id}: ${board.name}${board.closed ? ' (closed)' : ''}${board.url ? ` ${board.url}` : ''}`

export const formatList = (list: TrelloList): string =>
  `List ${list.id}: ${list.name}${list.closed ? ' (closed)' : ''} on board ${list.idBoard}`

export const formatCard = (card: TrelloCard): string =>
  `Card ${card.id}: ${card.name}${card.closed ? ' (closed)' : ''} [board ${card.idBoard}, list ${card.idList}]${card.url ? ` ${card.url}` : ''}`

export const formatChecklist = (checklist: TrelloChecklist): string =>
  `Checklist ${checklist.id}: ${checklist.name}${checklist.idCard ? ` on card ${checklist.idCard}` : ''}`

export const formatChangedFields = (fieldNames: string[]): string =>
  fieldNames.length ? fieldNames.join(', ') : 'none'
