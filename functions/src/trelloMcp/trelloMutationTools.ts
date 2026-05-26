import {
  createApiErrorToolResult,
  createToolErrorResult,
  createToolTextResult,
  formatCard,
  formatChangedFields,
  formatChecklist,
  type TrelloToolResult,
} from './trelloResponseBuilders'
import {
  normalizeText,
  validateArchiveCardInput,
  validateBoardAllowed,
  validateDeleteCardInput,
  validateUpdateCardInput,
  validateUpdateCheckItemInput,
} from './trelloMutationGuards'
import type { TrelloToolContext } from './trelloToolContext'
import type {
  TrelloAddCommentToolInput,
  TrelloArchiveCardToolInput,
  TrelloCreateCardToolInput,
  TrelloCreateCheckItemToolInput,
  TrelloCreateChecklistToolInput,
  TrelloDeleteCardToolInput,
  TrelloMoveCardToolInput,
  TrelloUpdateCardToolInput,
  TrelloUpdateCheckItemToolInput,
} from './trelloToolSchemas'

const ensureCardAllowed = async (
  cardId: string,
  context: TrelloToolContext
): Promise<TrelloToolResult | null> => {
  const cardResponse = await context.api.getCard({
    cardId,
    includeChecklists: false,
    includeComments: false,
    includeMembers: false,
  })
  if (cardResponse.statusCode !== 200 || !cardResponse.data) {
    return createApiErrorToolResult(cardResponse)
  }
  const boardGuard = validateBoardAllowed(cardResponse.data.idBoard, context)
  if (!boardGuard.ok) {
    return createToolErrorResult(boardGuard.message ?? 'Card board is not allowed.')
  }
  return null
}

const ensureListAllowed = async (
  listId: string,
  context: TrelloToolContext
): Promise<TrelloToolResult | null> => {
  const listResponse = await context.api.getList({ listId })
  if (listResponse.statusCode !== 200 || !listResponse.data) {
    return createApiErrorToolResult(listResponse)
  }
  const boardGuard = validateBoardAllowed(listResponse.data.idBoard, context)
  if (!boardGuard.ok) {
    return createToolErrorResult(boardGuard.message ?? 'List board is not allowed.')
  }
  return null
}

export const handleTrelloCreateCard = async (
  input: TrelloCreateCardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.createCard) {
    return createToolErrorResult('Card creation is disabled for this Trello MCP client.')
  }
  const listError = await ensureListAllowed(input.listId, context)
  if (listError) {
    return listError
  }

  const response = await context.api.createCard({
    ...input,
    name: normalizeText(input.name),
    desc: input.desc,
  })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  return createToolTextResult(`Created Trello ${formatCard(response.data)}.`, { card: response.data })
}

export const handleTrelloUpdateCard = async (
  input: TrelloUpdateCardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.updateCard) {
    return createToolErrorResult('Card updates are disabled for this Trello MCP client.')
  }
  const guard = validateUpdateCardInput(input)
  if (!guard.ok) {
    return createToolErrorResult(guard.message ?? 'At least one explicit field is required.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }

  const response = await context.api.updateCard(input)
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  const changedFields = Object.keys(input).filter(key => key !== 'cardId')
  return createToolTextResult(
    `Updated Trello card ${response.data.id}. Changed fields: ${formatChangedFields(changedFields)}.`,
    { card: response.data }
  )
}

export const handleTrelloMoveCard = async (
  input: TrelloMoveCardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.moveCard) {
    return createToolErrorResult('Card moves are disabled for this Trello MCP client.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }
  const listError = await ensureListAllowed(input.listId, context)
  if (listError) {
    return listError
  }

  const response = await context.api.updateCard({
    cardId: input.cardId,
    listId: input.listId,
    pos: input.pos,
  })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  return createToolTextResult(`Moved Trello ${formatCard(response.data)}.`, { card: response.data })
}

export const handleTrelloArchiveCard = async (
  input: TrelloArchiveCardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const guard = validateArchiveCardInput(input, context)
  if (!guard.ok) {
    return createToolErrorResult(guard.message ?? 'Archive confirmation is invalid.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }

  const response = await context.api.updateCard({ cardId: input.cardId, closed: true })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  return createToolTextResult(`Archived Trello ${formatCard(response.data)}. Reason: ${input.reason}`, {
    card: response.data,
    reason: input.reason,
  })
}

export const handleTrelloDeleteCard = async (
  input: TrelloDeleteCardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const guard = validateDeleteCardInput(input, context)
  if (!guard.ok) {
    return createToolErrorResult(guard.message ?? 'Delete confirmation is invalid.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }

  const response = await context.api.deleteCard({ cardId: input.cardId })
  if (response.statusCode < 200 || response.statusCode >= 300 || !response.data) {
    return createApiErrorToolResult(response)
  }

  return createToolTextResult(`Deleted Trello card ${input.cardId}. Reason: ${input.reason}`, {
    deleted: true,
    cardId: input.cardId,
    reason: input.reason,
  })
}

export const handleTrelloCreateChecklist = async (
  input: TrelloCreateChecklistToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.checklists) {
    return createToolErrorResult('Checklist operations are disabled for this Trello MCP client.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }

  const checklistResponse = await context.api.createChecklist({
    cardId: input.cardId,
    name: normalizeText(input.name),
  })
  if (checklistResponse.statusCode !== 200 || !checklistResponse.data) {
    return createApiErrorToolResult(checklistResponse)
  }

  const itemNames = (input.items ?? []).slice(0, context.config.maxChecklistItemsPerCall)
  const itemResults = await itemNames.reduce<Promise<string[]>>(async (previous, itemName) => {
    const accumulator = await previous
    const itemResponse = await context.api.createCheckItem({
      checklistId: checklistResponse.data?.id ?? '',
      name: normalizeText(itemName),
    })
    if (itemResponse.statusCode !== 200 || !itemResponse.data) {
      return accumulator.concat(`failed:${itemName}`)
    }
    return accumulator.concat(itemResponse.data.name)
  }, Promise.resolve([]))

  return createToolTextResult(
    `Created ${formatChecklist(checklistResponse.data)}. Items: ${itemResults.join(', ') || 'none'}.`,
    { checklist: checklistResponse.data, items: itemResults }
  )
}

export const handleTrelloCreateCheckItem = async (
  input: TrelloCreateCheckItemToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.checklists) {
    return createToolErrorResult('Checklist operations are disabled for this Trello MCP client.')
  }
  const response = await context.api.createCheckItem({
    checklistId: input.checklistId,
    name: normalizeText(input.name),
    pos: input.pos,
  })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }
  return createToolTextResult(`Created Trello check item ${response.data.id}: ${response.data.name}.`, { item: response.data })
}

export const handleTrelloUpdateCheckItem = async (
  input: TrelloUpdateCheckItemToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.checklists) {
    return createToolErrorResult('Checklist operations are disabled for this Trello MCP client.')
  }
  const guard = validateUpdateCheckItemInput(input)
  if (!guard.ok) {
    return createToolErrorResult(guard.message ?? 'name or state is required.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }

  const response = await context.api.updateCheckItem(input)
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }
  return createToolTextResult(`Updated Trello check item ${response.data.id}.`, { item: response.data })
}

export const handleTrelloAddComment = async (
  input: TrelloAddCommentToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  if (!context.config.permissions.comments) {
    return createToolErrorResult('Comments are disabled for this Trello MCP client.')
  }
  const cardError = await ensureCardAllowed(input.cardId, context)
  if (cardError) {
    return cardError
  }

  const response = await context.api.addComment({
    cardId: input.cardId,
    text: normalizeText(input.text),
  })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }
  return createToolTextResult(`Added Trello comment ${response.data.id} to card ${input.cardId}.`, { action: response.data })
}
