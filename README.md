# Trello MCP

Standalone remote MCP connector for Trello, published on Firebase and designed
to serve multiple independent Trello projects through separate MCP client
tokens.

Suggested GitHub description:

```text
Standalone Firebase-hosted Trello MCP connector for multi-client board automation.
```

## Goal

Expose safe, agent-friendly Trello tools for reading boards/lists/cards,
creating and updating cards, moving cards, working with checklists/comments, and
explicitly archiving or deleting cards when the configured client is allowed to
do so.

## Model

One deployed Firebase endpoint can serve many independent projects:

```text
Project A -> same endpoint + tmcp_project-a_<secret> -> allowed boards A
Project B -> same endpoint + tmcp_project-b_<secret> -> allowed boards B
```

Trello API credentials are stored in Google Secret Manager. MCP clients receive
only connector tokens and never receive raw Trello credentials.

## Endpoint

```text
POST/GET https://<region>-<firebase-project-id>.cloudfunctions.net/trelloMcp
```

## Tools

```text
trello_health
trello_list_boards
trello_get_board
trello_list_lists
trello_list_cards
trello_get_card
trello_create_card
trello_update_card
trello_archive_card
trello_delete_card
trello_create_checklist
trello_create_check_item
trello_update_check_item
trello_add_comment
```

## Install And Verify

```bash
npm --prefix functions install
npm --prefix functions run test -- --runInBand
npm --prefix functions run typecheck
npm --prefix functions run build
```

## Local Emulator

```bash
npm --prefix functions run serve
```

## Deploy

```bash
firebase deploy --only functions
```

## License

This is a public source-available repository. You may use and deploy the
unmodified software with your own Trello, Firebase, and MCP client
configuration. You may not modify, redistribute, or publish derivative versions
without written permission.

See [LICENSE](LICENSE).
