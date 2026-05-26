import type { TrelloApiClient, TrelloMcpConfig } from './trelloApiTypes'

export type TrelloToolContext = {
  api: TrelloApiClient
  config: TrelloMcpConfig
}
