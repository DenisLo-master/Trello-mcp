import {
  validateArchiveCardInput,
  validateDeleteCardInput,
  validateUpdateCardInput,
} from '../trelloMutationGuards'
import type { TrelloToolContext } from '../trelloToolContext'

const createContext = (overrides: Partial<TrelloToolContext['config']['permissions']> = {}): TrelloToolContext => ({
  api: {} as TrelloToolContext['api'],
  config: {
    clientId: 'client-a',
    clientName: 'Client A',
    trelloApiKey: 'redacted',
    trelloToken: 'redacted',
    boardPolicy: { allowAllBoards: false, allowedBoardIds: ['board-a'], defaultBoardIds: ['board-a'] },
    permissions: {
      read: true,
      createCard: true,
      updateCard: true,
      moveCard: true,
      comments: true,
      checklists: true,
      archiveCard: false,
      deleteCard: false,
      ...overrides,
    },
    maxCardsPerResponse: 100,
    maxChecklistItemsPerCall: 30,
    toJSON: () => ({}),
  },
})

describe('trello mutation guards', () => {
  it('rejects no-op card updates', () => {
    expect(validateUpdateCardInput({ cardId: 'card-a' }).ok).toBe(false)
  })

  it('requires archive permission and exact confirmation', () => {
    expect(validateArchiveCardInput({
      cardId: 'card-a',
      confirmCardId: 'card-a',
      reason: 'done',
    }, createContext()).ok).toBe(false)

    expect(validateArchiveCardInput({
      cardId: 'card-a',
      confirmCardId: 'other',
      reason: 'done',
    }, createContext({ archiveCard: true })).ok).toBe(false)

    expect(validateArchiveCardInput({
      cardId: 'card-a',
      confirmCardId: 'card-a',
      reason: 'done',
    }, createContext({ archiveCard: true })).ok).toBe(true)
  })

  it('requires delete permission and exact confirmation', () => {
    expect(validateDeleteCardInput({
      cardId: 'card-a',
      confirmCardId: 'card-a',
      reason: 'cleanup',
    }, createContext()).ok).toBe(false)

    expect(validateDeleteCardInput({
      cardId: 'card-a',
      confirmCardId: 'card-a',
      reason: 'cleanup',
    }, createContext({ deleteCard: true })).ok).toBe(true)
  })
})
