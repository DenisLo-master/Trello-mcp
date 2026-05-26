# Product Overview

Updated: 2026-05-22

## Intent

Create a standalone, universal MCP connector for Trello, published on Firebase,
so agents can safely inspect and operate on different Trello projects through
separate MCP client tokens.

## MVP Outcome

The MVP lets an authenticated MCP client:

- confirm connector health and current client context;
- list accessible boards or inspect an allowed board;
- read board lists;
- list cards on a board or list;
- read a card with useful details;
- create a card in an exact Trello list;
- update explicit card fields by exact card id;
- move a card to an exact target list id;
- create and update card checklist items;
- add comments;
- archive or delete cards when explicitly permitted and confirmed.

## Non-Goals

- Hidden fuzzy mutations by names instead of ids.
- Bulk destructive operations.
- Attachment upload tools.
- Webhook management.
- Storing Trello API tokens in MCP clients.
- Using any non-Trello project as product context.

## Product Decisions

- Deployment target: Firebase remote MCP.
- Task mode: important.
- Auth model: MCP bearer token resolves per-client Trello API key/token stored
  in Secret Manager.
- Isolation model: each client token can have allowed board ids and independent
  mutation permissions.
