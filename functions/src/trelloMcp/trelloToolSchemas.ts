import { z } from 'zod'

const trelloId = z.string().trim().min(1).max(128)
const nonEmptyString = z.string().trim().min(1)
const optionalText = z.string().max(16384).optional()
const posSchema = z.union([z.literal('top'), z.literal('bottom'), z.number()]).optional()

export const healthSchema = {
  includeClient: z.boolean().optional(),
}

export const listBoardsSchema = {
  includeClosed: z.boolean().default(false).optional(),
}

export const getBoardSchema = {
  boardId: trelloId.describe('Exact Trello board id.'),
  includeLists: z.boolean().default(false).optional(),
}

export const listListsSchema = {
  boardId: trelloId.describe('Exact Trello board id.'),
  includeClosed: z.boolean().default(false).optional(),
}

export const listCardsSchema = {
  boardId: trelloId.optional().describe('Exact Trello board id. Required unless listId is provided.'),
  listId: trelloId.optional().describe('Exact Trello list id. Required unless boardId is provided.'),
  filter: z.enum(['open', 'closed', 'all']).default('open').optional(),
  limit: z.number().int().positive().max(100).default(50).optional(),
}

export const getCardSchema = {
  cardId: trelloId.describe('Exact Trello card id.'),
  includeChecklists: z.boolean().default(true).optional(),
  includeComments: z.boolean().default(false).optional(),
  includeMembers: z.boolean().default(true).optional(),
}

export const createCardSchema = {
  listId: trelloId.describe('Exact Trello list id where the card will be created.'),
  name: nonEmptyString.max(512).describe('Card title/name.'),
  desc: optionalText.describe('Optional card description.'),
  due: z.string().nullable().optional(),
  start: z.string().nullable().optional(),
  dueComplete: z.boolean().optional(),
  idLabels: z.array(trelloId).max(20).optional(),
  idMembers: z.array(trelloId).max(50).optional(),
  pos: posSchema,
}

export const updateCardSchema = {
  cardId: trelloId.describe('Exact Trello card id.'),
  name: nonEmptyString.max(512).optional(),
  desc: z.string().max(16384).nullable().optional(),
  due: z.string().nullable().optional(),
  start: z.string().nullable().optional(),
  dueComplete: z.boolean().optional(),
  idLabels: z.array(trelloId).max(20).optional(),
  idMembers: z.array(trelloId).max(50).optional(),
  pos: posSchema,
}

export const moveCardSchema = {
  cardId: trelloId.describe('Exact Trello card id.'),
  listId: trelloId.describe('Exact target Trello list id.'),
  pos: posSchema,
}

export const archiveCardSchema = {
  cardId: trelloId.describe('Exact Trello card id to archive.'),
  confirmCardId: trelloId.describe('Repeat the exact cardId to confirm archive intent.'),
  reason: nonEmptyString.max(1000),
}

export const deleteCardSchema = {
  cardId: trelloId.describe('Exact Trello card id to permanently delete.'),
  confirmCardId: trelloId.describe('Repeat the exact cardId to confirm delete intent.'),
  reason: nonEmptyString.max(1000),
}

export const createChecklistSchema = {
  cardId: trelloId.describe('Exact Trello card id.'),
  name: nonEmptyString.max(512),
  items: z.array(nonEmptyString.max(512)).max(30).optional(),
}

export const createCheckItemSchema = {
  checklistId: trelloId.describe('Exact Trello checklist id.'),
  name: nonEmptyString.max(512),
  pos: posSchema,
}

export const updateCheckItemSchema = {
  cardId: trelloId.describe('Exact Trello card id.'),
  checkItemId: trelloId.describe('Exact Trello check item id.'),
  name: nonEmptyString.max(512).optional(),
  state: z.enum(['complete', 'incomplete']).optional(),
}

export const addCommentSchema = {
  cardId: trelloId.describe('Exact Trello card id.'),
  text: nonEmptyString.max(16384),
}

export type TrelloHealthToolInput = z.infer<z.ZodObject<typeof healthSchema>>
export type TrelloListBoardsToolInput = z.infer<z.ZodObject<typeof listBoardsSchema>>
export type TrelloGetBoardToolInput = z.infer<z.ZodObject<typeof getBoardSchema>>
export type TrelloListListsToolInput = z.infer<z.ZodObject<typeof listListsSchema>>
export type TrelloListCardsToolInput = z.infer<z.ZodObject<typeof listCardsSchema>>
export type TrelloGetCardToolInput = z.infer<z.ZodObject<typeof getCardSchema>>
export type TrelloCreateCardToolInput = z.infer<z.ZodObject<typeof createCardSchema>>
export type TrelloUpdateCardToolInput = z.infer<z.ZodObject<typeof updateCardSchema>>
export type TrelloMoveCardToolInput = z.infer<z.ZodObject<typeof moveCardSchema>>
export type TrelloArchiveCardToolInput = z.infer<z.ZodObject<typeof archiveCardSchema>>
export type TrelloDeleteCardToolInput = z.infer<z.ZodObject<typeof deleteCardSchema>>
export type TrelloCreateChecklistToolInput = z.infer<z.ZodObject<typeof createChecklistSchema>>
export type TrelloCreateCheckItemToolInput = z.infer<z.ZodObject<typeof createCheckItemSchema>>
export type TrelloUpdateCheckItemToolInput = z.infer<z.ZodObject<typeof updateCheckItemSchema>>
export type TrelloAddCommentToolInput = z.infer<z.ZodObject<typeof addCommentSchema>>
