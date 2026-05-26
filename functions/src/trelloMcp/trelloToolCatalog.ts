export type TrelloToolCatalogEntry = {
  name: string
  title: string
  description: string
  readOnly: boolean
  destructive?: boolean
}

const TOOL_CATALOG: TrelloToolCatalogEntry[] = [
  {
    name: 'trello_health',
    title: 'Trello connector health',
    description: 'Read-only metadata tool. Confirms that the Trello MCP connector is reachable and configured.',
    readOnly: true,
  },
  {
    name: 'trello_list_boards',
    title: 'List Trello boards',
    description: 'Read-only tool for listing Trello boards allowed for the authenticated MCP client.',
    readOnly: true,
  },
  {
    name: 'trello_get_board',
    title: 'Get Trello board',
    description: 'Read-only tool for retrieving one allowed Trello board by exact board id.',
    readOnly: true,
  },
  {
    name: 'trello_list_lists',
    title: 'List Trello lists',
    description: 'Read-only tool for listing lists on an exact allowed Trello board id.',
    readOnly: true,
  },
  {
    name: 'trello_list_cards',
    title: 'List Trello cards',
    description: 'Read-only tool for listing Trello cards by exact board id or list id with bounded limits.',
    readOnly: true,
  },
  {
    name: 'trello_get_card',
    title: 'Get Trello card',
    description: 'Read-only tool for retrieving one Trello card by exact card id.',
    readOnly: true,
  },
  {
    name: 'trello_create_card',
    title: 'Create Trello card',
    description: 'Write tool. Creates one Trello card in an exact list id.',
    readOnly: false,
  },
  {
    name: 'trello_update_card',
    title: 'Update Trello card',
    description: 'Write tool. Updates explicit card fields for an exact card id; no-op updates are rejected.',
    readOnly: false,
  },
  {
    name: 'trello_archive_card',
    title: 'Archive Trello card',
    description: 'Guarded destructive tool. Archives one exact Trello card only when enabled and confirmed.',
    readOnly: false,
    destructive: true,
  },
  {
    name: 'trello_delete_card',
    title: 'Delete Trello card',
    description: 'Guarded destructive tool. Permanently deletes one exact Trello card only when enabled and confirmed.',
    readOnly: false,
    destructive: true,
  },
  {
    name: 'trello_create_checklist',
    title: 'Create Trello checklist',
    description: 'Write tool. Creates a checklist and optional bounded items on an exact card id.',
    readOnly: false,
  },
  {
    name: 'trello_create_check_item',
    title: 'Create Trello check item',
    description: 'Write tool. Creates one check item on an exact checklist id.',
    readOnly: false,
  },
  {
    name: 'trello_update_check_item',
    title: 'Update Trello check item',
    description: 'Write tool. Updates one exact check item by exact card id and check item id.',
    readOnly: false,
  },
  {
    name: 'trello_add_comment',
    title: 'Add Trello comment',
    description: 'Write tool. Adds a comment to an exact Trello card id.',
    readOnly: false,
  },
]

export const getTrelloToolCatalog = (): TrelloToolCatalogEntry[] =>
  TOOL_CATALOG.map(tool => ({ ...tool }))
