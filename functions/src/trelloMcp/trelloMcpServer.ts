import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { createTrelloApiClient } from './trelloApiClient'
import type { TrelloMcpConfig } from './trelloApiTypes'
import type { TrelloToolContext } from './trelloToolContext'
import {
  addCommentSchema,
  archiveCardSchema,
  createCardSchema,
  createCheckItemSchema,
  createChecklistSchema,
  deleteCardSchema,
  getBoardSchema,
  getCardSchema,
  healthSchema,
  listBoardsSchema,
  listCardsSchema,
  listListsSchema,
  moveCardSchema,
  updateCardSchema,
  updateCheckItemSchema,
} from './trelloToolSchemas'
import {
  handleTrelloGetBoard,
  handleTrelloGetCard,
  handleTrelloListBoards,
  handleTrelloListCards,
  handleTrelloListLists,
} from './trelloReadTools'
import {
  handleTrelloAddComment,
  handleTrelloArchiveCard,
  handleTrelloCreateCard,
  handleTrelloCreateCheckItem,
  handleTrelloCreateChecklist,
  handleTrelloDeleteCard,
  handleTrelloMoveCard,
  handleTrelloUpdateCard,
  handleTrelloUpdateCheckItem,
} from './trelloMutationTools'
import { createToolTextResult } from './trelloResponseBuilders'

type CreateTrelloMcpServerOptions = {
  config: TrelloMcpConfig
  context?: TrelloToolContext
}

export const createTrelloMcpServer = ({
  config,
  context,
}: CreateTrelloMcpServerOptions): McpServer => {
  const server = new McpServer({
    name: 'trello-mcp',
    version: '0.1.0',
  })
  const toolContext = context ?? {
    config,
    api: createTrelloApiClient({
      apiKey: config.trelloApiKey,
      token: config.trelloToken,
    }),
  }

  server.registerTool('trello_health', {
    title: 'Trello connector health',
    description: 'Read-only metadata tool. Use it to confirm that the Trello MCP connector is reachable and configured for the authenticated client.',
    inputSchema: healthSchema,
    annotations: { readOnlyHint: true },
  }, async input => createToolTextResult('Trello MCP connector is reachable.', {
    authMode: 'firestore-registry multi-client trello-key-token',
    clientId: input.includeClient ? config.clientId : undefined,
    clientName: input.includeClient ? config.clientName : undefined,
    boardPolicy: input.includeClient ? config.boardPolicy : undefined,
    permissions: input.includeClient ? config.permissions : undefined,
  }))

  server.registerTool('trello_list_boards', {
    title: 'List Trello boards',
    description: 'Read-only tool for listing Trello boards allowed for the authenticated MCP client.',
    inputSchema: listBoardsSchema,
    annotations: { readOnlyHint: true },
  }, async input => handleTrelloListBoards(input, toolContext))

  server.registerTool('trello_get_board', {
    title: 'Get Trello board',
    description: 'Read-only tool for retrieving one allowed Trello board by exact board id.',
    inputSchema: getBoardSchema,
    annotations: { readOnlyHint: true },
  }, async input => handleTrelloGetBoard(input, toolContext))

  server.registerTool('trello_list_lists', {
    title: 'List Trello lists',
    description: 'Read-only tool for listing lists on an exact allowed Trello board id.',
    inputSchema: listListsSchema,
    annotations: { readOnlyHint: true },
  }, async input => handleTrelloListLists(input, toolContext))

  server.registerTool('trello_list_cards', {
    title: 'List Trello cards',
    description: 'Read-only tool for listing Trello cards by exact board id or list id with bounded limits.',
    inputSchema: listCardsSchema,
    annotations: { readOnlyHint: true },
  }, async input => handleTrelloListCards(input, toolContext))

  server.registerTool('trello_get_card', {
    title: 'Get Trello card',
    description: 'Read-only tool for retrieving one Trello card by exact card id.',
    inputSchema: getCardSchema,
    annotations: { readOnlyHint: true },
  }, async input => handleTrelloGetCard(input, toolContext))

  server.registerTool('trello_create_card', {
    title: 'Create Trello card',
    description: 'Write tool. Creates one Trello card in an exact list id.',
    inputSchema: createCardSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloCreateCard(input, toolContext))

  server.registerTool('trello_update_card', {
    title: 'Update Trello card',
    description: 'Write tool. Updates explicit card fields for an exact card id; no-op updates are rejected.',
    inputSchema: updateCardSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloUpdateCard(input, toolContext))

  server.registerTool('trello_move_card', {
    title: 'Move Trello card',
    description: 'Write tool. Moves one exact Trello card to one exact target list id.',
    inputSchema: moveCardSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloMoveCard(input, toolContext))

  server.registerTool('trello_archive_card', {
    title: 'Archive Trello card',
    description: 'Guarded destructive tool. Archives one exact Trello card only when enabled and confirmed.',
    inputSchema: archiveCardSchema,
    annotations: { readOnlyHint: false, destructiveHint: true },
  }, async input => handleTrelloArchiveCard(input, toolContext))

  server.registerTool('trello_delete_card', {
    title: 'Delete Trello card',
    description: 'Guarded destructive tool. Permanently deletes one exact Trello card only when enabled and confirmed.',
    inputSchema: deleteCardSchema,
    annotations: { readOnlyHint: false, destructiveHint: true },
  }, async input => handleTrelloDeleteCard(input, toolContext))

  server.registerTool('trello_create_checklist', {
    title: 'Create Trello checklist',
    description: 'Write tool. Creates a checklist and optional bounded items on an exact card id.',
    inputSchema: createChecklistSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloCreateChecklist(input, toolContext))

  server.registerTool('trello_create_check_item', {
    title: 'Create Trello check item',
    description: 'Write tool. Creates one check item on an exact checklist id.',
    inputSchema: createCheckItemSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloCreateCheckItem(input, toolContext))

  server.registerTool('trello_update_check_item', {
    title: 'Update Trello check item',
    description: 'Write tool. Updates one exact check item by exact card id and check item id.',
    inputSchema: updateCheckItemSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloUpdateCheckItem(input, toolContext))

  server.registerTool('trello_add_comment', {
    title: 'Add Trello comment',
    description: 'Write tool. Adds a comment to an exact Trello card id.',
    inputSchema: addCommentSchema,
    annotations: { readOnlyHint: false, destructiveHint: false },
  }, async input => handleTrelloAddComment(input, toolContext))

  return server
}
