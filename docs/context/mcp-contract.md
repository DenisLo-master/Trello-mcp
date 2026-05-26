# MCP Contract Draft

Updated: 2026-05-22

## Draft Tool Set

Read-only tools:

- `trello_health`
- `trello_list_boards`
- `trello_get_board`
- `trello_list_board_lists`
- `trello_list_cards`
- `trello_get_card`
- `trello_search_cards`

Write tools, non-destructive:

- `trello_create_card`
- `trello_update_card`
- `trello_move_card`
- `trello_add_comment`
- `trello_create_checklist`
- `trello_create_check_item`
- `trello_update_check_item`
- `trello_add_label_to_card`
- `trello_add_member_to_card`

Deferred until explicit approval:

- delete/archive tools;
- bulk mutation tools;
- attachment upload tools;
- webhook management.

## Response Shape Principles

- Return concise human-readable text and structured JSON data.
- Include Trello ids, names, URLs, closed/archive state, list/board context, and
  changed fields.
- Redact secrets and never echo raw Trello tokens.
- For partial failures, return the created/updated objects plus explicit failure
  details.

## Mutation Guard Principles

- Require exact ids for all mutations.
- Reject empty titles, ambiguous card targets, and no-op updates.
- Keep destructive actions out of the initial contract.
- Prefer bounded array sizes for batch-like nested creation.
