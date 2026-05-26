# Live Smoke

Updated: 2026-05-22

Use only a disposable Trello board/card for live smoke.

## Suggested Smoke

1. Create a client with one allowed test board.
2. Connect an MCP client to `trelloMcp`.
3. Call `trello_health` with `includeClient: true`.
4. Call `trello_list_boards`.
5. Call `trello_list_lists` for the test board.
6. Create a card in a test list.
7. Read the created card.
8. Update the card name or description.
9. Add a comment.
10. Create a checklist and a check item.
11. Archive the disposable card if `allowArchiveCard` is enabled.
12. Delete only a disposable card if `allowDeleteCard` is enabled and explicitly
    intended.

Never run delete smoke against a real project card.
