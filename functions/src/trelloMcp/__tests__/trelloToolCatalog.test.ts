import { getTrelloToolCatalog } from '../trelloToolCatalog'

describe('trello tool catalog', () => {
  it('contains guarded destructive tools separately', () => {
    const catalog = getTrelloToolCatalog()
    const deleteTool = catalog.find(tool => tool.name === 'trello_delete_card')
    const archiveTool = catalog.find(tool => tool.name === 'trello_archive_card')

    expect(catalog.map(tool => tool.name)).toContain('trello_create_card')
    expect(deleteTool?.destructive).toBe(true)
    expect(archiveTool?.destructive).toBe(true)
  })
})
