# Trello API Notes

Updated: 2026-05-22

Sources: official Atlassian/Trello REST documentation.

## Auth

- Base URL: `https://api.trello.com/1`.
- This connector uses OAuth-style request authorization:
  `Authorization: OAuth oauth_consumer_key="...", oauth_token="..."`.
- Trello REST pages for the needed resources commonly state that Forge and
  OAuth2 apps cannot access those resources. Do not design this connector around
  Atlassian OAuth2 for board/card REST operations.

## Rate Limits

Official Trello rate limits include:

- 300 requests per 10 seconds per API key.
- 100 requests per 10 seconds per token.

The connector maps HTTP `429` to a clear rate-limit error and preserves
rate-limit headers in structured content when available.

## Endpoint Mapping

- `GET /members/me/boards` -> `trello_list_boards`
- `GET /boards/{id}` -> `trello_get_board`
- `GET /boards/{id}/lists` -> `trello_list_lists`
- `GET /boards/{id}/cards/{filter}` -> `trello_list_cards` by board
- `GET /lists/{id}/cards` -> `trello_list_cards` by list
- `GET /cards/{id}` -> `trello_get_card`
- `POST /cards` -> `trello_create_card`
- `PUT /cards/{id}` -> `trello_update_card`, `trello_move_card`,
  `trello_archive_card`
- `DELETE /cards/{id}` -> `trello_delete_card`
- `POST /cards/{id}/checklists` -> `trello_create_checklist`
- `POST /checklists/{id}/checkItems` -> `trello_create_check_item`
- `PUT /cards/{id}/checkItem/{idCheckItem}` -> `trello_update_check_item`
- `POST /cards/{id}/actions/comments` -> `trello_add_comment`
