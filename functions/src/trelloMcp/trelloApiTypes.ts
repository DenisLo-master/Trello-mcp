export type TrelloMcpPermissions = {
  read: boolean
  createCard: boolean
  updateCard: boolean
  moveCard: boolean
  comments: boolean
  checklists: boolean
  archiveCard: boolean
  deleteCard: boolean
}

export type TrelloBoardPolicy = {
  allowAllBoards: boolean
  allowedBoardIds: string[]
  defaultBoardIds: string[]
}

export type TrelloMcpConfig = {
  clientId: string
  clientName: string | null
  trelloApiKey: string
  trelloToken: string
  boardPolicy: TrelloBoardPolicy
  permissions: TrelloMcpPermissions
  maxCardsPerResponse: number
  maxChecklistItemsPerCall: number
  toJSON: () => Record<string, unknown>
}

export type TrelloApiResponse<T> = {
  statusCode: number
  data: T | null
  message?: string
  rateLimit?: TrelloRateLimitInfo
}

export type TrelloRateLimitInfo = {
  apiKeyLimit?: string | null
  apiKeyRemaining?: string | null
  tokenLimit?: string | null
  tokenRemaining?: string | null
  retryAfter?: string | null
}

export type TrelloBoard = {
  id: string
  name: string
  url?: string
  shortUrl?: string
  closed?: boolean
  idOrganization?: string | null
}

export type TrelloList = {
  id: string
  name: string
  closed?: boolean
  idBoard: string
  pos?: number
}

export type TrelloCard = {
  id: string
  name: string
  desc?: string
  closed?: boolean
  url?: string
  shortUrl?: string
  idBoard: string
  idList: string
  idLabels?: string[]
  idMembers?: string[]
  due?: string | null
  start?: string | null
  dueComplete?: boolean
  pos?: number
  labels?: TrelloLabel[]
  members?: TrelloMember[]
  checklists?: TrelloChecklist[]
  actions?: TrelloAction[]
}

export type TrelloLabel = {
  id: string
  idBoard?: string
  name?: string
  color?: string | null
}

export type TrelloMember = {
  id: string
  username?: string
  fullName?: string
}

export type TrelloChecklist = {
  id: string
  idBoard?: string
  idCard?: string
  name: string
  pos?: number
  checkItems?: TrelloCheckItem[]
}

export type TrelloCheckItem = {
  id: string
  name: string
  state?: 'complete' | 'incomplete'
  pos?: number
  idChecklist?: string
  due?: string | null
  idMember?: string | null
}

export type TrelloAction = {
  id: string
  type?: string
  date?: string
  data?: Record<string, unknown>
  memberCreator?: TrelloMember
}

export type TrelloApiClient = {
  listBoards: (params: { includeClosed?: boolean }) => Promise<TrelloApiResponse<TrelloBoard[]>>
  getBoard: (params: { boardId: string }) => Promise<TrelloApiResponse<TrelloBoard>>
  listLists: (params: { boardId: string, includeClosed?: boolean }) => Promise<TrelloApiResponse<TrelloList[]>>
  getList: (params: { listId: string }) => Promise<TrelloApiResponse<TrelloList>>
  listCards: (params: { boardId?: string, listId?: string, filter?: 'open' | 'closed' | 'all', limit?: number }) => Promise<TrelloApiResponse<TrelloCard[]>>
  getCard: (params: { cardId: string, includeChecklists?: boolean, includeComments?: boolean, includeMembers?: boolean }) => Promise<TrelloApiResponse<TrelloCard>>
  createCard: (params: TrelloCreateCardParams) => Promise<TrelloApiResponse<TrelloCard>>
  updateCard: (params: TrelloUpdateCardParams) => Promise<TrelloApiResponse<TrelloCard>>
  createChecklist: (params: { cardId: string, name: string }) => Promise<TrelloApiResponse<TrelloChecklist>>
  createCheckItem: (params: { checklistId: string, name: string, pos?: 'top' | 'bottom' | number }) => Promise<TrelloApiResponse<TrelloCheckItem>>
  updateCheckItem: (params: { cardId: string, checkItemId: string, name?: string, state?: 'complete' | 'incomplete' }) => Promise<TrelloApiResponse<TrelloCheckItem>>
  addComment: (params: { cardId: string, text: string }) => Promise<TrelloApiResponse<TrelloAction>>
  deleteCard: (params: { cardId: string }) => Promise<TrelloApiResponse<{ deleted: true }>>
}

export type TrelloCreateCardParams = {
  listId: string
  name: string
  desc?: string
  due?: string | null
  start?: string | null
  dueComplete?: boolean
  idLabels?: string[]
  idMembers?: string[]
  pos?: 'top' | 'bottom' | number
}

export type TrelloUpdateCardParams = {
  cardId: string
  name?: string
  desc?: string | null
  closed?: boolean
  listId?: string
  due?: string | null
  start?: string | null
  dueComplete?: boolean
  idLabels?: string[]
  idMembers?: string[]
  pos?: 'top' | 'bottom' | number
}
