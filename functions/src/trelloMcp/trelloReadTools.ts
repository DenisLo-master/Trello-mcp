import {
  createApiErrorToolResult,
  createToolErrorResult,
  createToolTextResult,
  formatBoard,
  formatCard,
  formatList,
  type TrelloToolResult,
} from './trelloResponseBuilders'
import {
  validateBoardAllowed,
  validateListCardsInput,
} from './trelloMutationGuards'
import type { TrelloToolContext } from './trelloToolContext'
import type {
  TrelloGetBoardToolInput,
  TrelloGetCardToolInput,
  TrelloListBoardsToolInput,
  TrelloListCardsToolInput,
  TrelloListListsToolInput,
} from './trelloToolSchemas'

export const handleTrelloListBoards = async (
  input: TrelloListBoardsToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const response = await context.api.listBoards({ includeClosed: input.includeClosed })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  const boards = context.config.boardPolicy.allowAllBoards ?
    response.data :
    response.data.filter(board => context.config.boardPolicy.allowedBoardIds.includes(board.id))

  return createToolTextResult(
    boards.length ? boards.map(formatBoard).join('\n') : 'No allowed Trello boards found for this client.',
    { boards }
  )
}

export const handleTrelloGetBoard = async (
  input: TrelloGetBoardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const guard = validateBoardAllowed(input.boardId, context)
  if (!guard.ok) {
    return createToolErrorResult(guard.message ?? 'Board is not allowed.')
  }

  const boardResponse = await context.api.getBoard({ boardId: input.boardId })
  if (boardResponse.statusCode !== 200 || !boardResponse.data) {
    return createApiErrorToolResult(boardResponse)
  }

  if (!input.includeLists) {
    return createToolTextResult(formatBoard(boardResponse.data), { board: boardResponse.data })
  }

  const listsResponse = await context.api.listLists({ boardId: input.boardId })
  if (listsResponse.statusCode !== 200 || !listsResponse.data) {
    return createApiErrorToolResult(listsResponse)
  }

  return createToolTextResult(
    `${formatBoard(boardResponse.data)}\n\nLists:\n${listsResponse.data.map(formatList).join('\n') || 'No lists.'}`,
    { board: boardResponse.data, lists: listsResponse.data }
  )
}

export const handleTrelloListLists = async (
  input: TrelloListListsToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const guard = validateBoardAllowed(input.boardId, context)
  if (!guard.ok) {
    return createToolErrorResult(guard.message ?? 'Board is not allowed.')
  }

  const response = await context.api.listLists({ boardId: input.boardId, includeClosed: input.includeClosed })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  return createToolTextResult(
    response.data.length ? response.data.map(formatList).join('\n') : 'No Trello lists found for this board.',
    { lists: response.data }
  )
}

export const handleTrelloListCards = async (
  input: TrelloListCardsToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const inputGuard = validateListCardsInput(input)
  if (!inputGuard.ok) {
    return createToolErrorResult(inputGuard.message ?? 'boardId or listId is required.')
  }

  if (input.boardId) {
    const boardGuard = validateBoardAllowed(input.boardId, context)
    if (!boardGuard.ok) {
      return createToolErrorResult(boardGuard.message ?? 'Board is not allowed.')
    }
  }

  if (input.listId) {
    const listResponse = await context.api.getList({ listId: input.listId })
    if (listResponse.statusCode !== 200 || !listResponse.data) {
      return createApiErrorToolResult(listResponse)
    }
    const boardGuard = validateBoardAllowed(listResponse.data.idBoard, context)
    if (!boardGuard.ok) {
      return createToolErrorResult(boardGuard.message ?? 'List board is not allowed.')
    }
  }

  const limit = Math.min(input.limit ?? 50, context.config.maxCardsPerResponse)
  const response = await context.api.listCards({
    boardId: input.boardId,
    listId: input.listId,
    filter: input.filter,
    limit,
  })
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  return createToolTextResult(
    response.data.length ? response.data.map(formatCard).join('\n') : 'No Trello cards found for the provided filters.',
    { cards: response.data, limit }
  )
}

export const handleTrelloGetCard = async (
  input: TrelloGetCardToolInput,
  context: TrelloToolContext
): Promise<TrelloToolResult> => {
  const response = await context.api.getCard(input)
  if (response.statusCode !== 200 || !response.data) {
    return createApiErrorToolResult(response)
  }

  const boardGuard = validateBoardAllowed(response.data.idBoard, context)
  if (!boardGuard.ok) {
    return createToolErrorResult(boardGuard.message ?? 'Card board is not allowed.')
  }

  return createToolTextResult(formatCard(response.data), { card: response.data })
}
