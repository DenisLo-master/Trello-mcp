import type { TrelloToolContext } from './trelloToolContext'
import type {
  TrelloArchiveCardToolInput,
  TrelloDeleteCardToolInput,
  TrelloListCardsToolInput,
  TrelloUpdateCardToolInput,
  TrelloUpdateCheckItemToolInput,
} from './trelloToolSchemas'

export type GuardResult = {
  ok: boolean
  message?: string
}

export const hasText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

export const normalizeText = (value: string): string => value.trim()

export const isBoardAllowed = (
  boardId: string,
  context: TrelloToolContext
): boolean => {
  const policy = context.config.boardPolicy
  return policy.allowAllBoards || policy.allowedBoardIds.includes(boardId)
}

export const validateBoardAllowed = (
  boardId: string,
  context: TrelloToolContext
): GuardResult => {
  if (!isBoardAllowed(boardId, context)) {
    return { ok: false, message: `Board ${boardId} is not allowed for this Trello MCP client.` }
  }
  return { ok: true }
}

export const validateListCardsInput = (
  input: TrelloListCardsToolInput
): GuardResult => {
  if (!hasText(input.boardId) && !hasText(input.listId)) {
    return { ok: false, message: 'boardId or listId is required before listing Trello cards.' }
  }
  return { ok: true }
}

export const validateUpdateCardInput = (
  input: TrelloUpdateCardToolInput
): GuardResult => {
  const changedFieldCount = [
    input.name,
    input.desc,
    input.due,
    input.start,
    input.dueComplete,
    input.idLabels,
    input.idMembers,
    input.pos,
  ].filter(value => typeof value !== 'undefined').length

  if (!changedFieldCount) {
    return { ok: false, message: 'At least one explicit card field is required before updating a Trello card.' }
  }
  return { ok: true }
}

export const validateUpdateCheckItemInput = (
  input: TrelloUpdateCheckItemToolInput
): GuardResult => {
  if (typeof input.name === 'undefined' && typeof input.state === 'undefined') {
    return { ok: false, message: 'name or state is required before updating a Trello check item.' }
  }
  return { ok: true }
}

export const validateArchiveCardInput = (
  input: TrelloArchiveCardToolInput,
  context: TrelloToolContext
): GuardResult => {
  if (!context.config.permissions.archiveCard) {
    return { ok: false, message: 'Card archive is disabled for this Trello MCP client.' }
  }
  if (input.cardId !== input.confirmCardId) {
    return { ok: false, message: 'confirmCardId must exactly match cardId before archiving a Trello card.' }
  }
  if (!hasText(input.reason)) {
    return { ok: false, message: 'A reason is required before archiving a Trello card.' }
  }
  return { ok: true }
}

export const validateDeleteCardInput = (
  input: TrelloDeleteCardToolInput,
  context: TrelloToolContext
): GuardResult => {
  if (!context.config.permissions.deleteCard) {
    return { ok: false, message: 'Card delete is disabled for this Trello MCP client.' }
  }
  if (input.cardId !== input.confirmCardId) {
    return { ok: false, message: 'confirmCardId must exactly match cardId before permanently deleting a Trello card.' }
  }
  if (!hasText(input.reason)) {
    return { ok: false, message: 'A reason is required before permanently deleting a Trello card.' }
  }
  return { ok: true }
}
