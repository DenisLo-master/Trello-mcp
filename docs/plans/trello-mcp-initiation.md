---
slug: trello-mcp-initiation
title: Trello MCP Initiation
type: plan
status: in-progress
task_mode: important
created: 2026-05-22
updated: 2026-05-22
curator: developer-team
tags:
  - trello
  - mcp
  - firebase
  - important
---

# Trello MCP Initiation

## Current Status

Important-mode implementation approved. Firebase publication,
multi-client/multi-board support, and guarded archive/delete support are in
scope.

## Business Flow

1. Owner publishes Trello MCP as a remote Firebase connector.
2. For each independent project, owner creates a separate MCP client token.
3. Each client token resolves to its own Trello credentials, board policy, and
   permissions.
4. User connects an MCP client to the published endpoint.
5. Agent discovers exact Trello ids through read tools.
6. Agent performs mutations only with exact ids and allowed permissions.
7. Archive/delete tools require exact repeated confirmation and reason.
8. Connector returns concise human text plus structured data.

## Final Outcome

A standalone universal Trello MCP connector is implemented for Firebase, with
safe per-client project isolation, Trello credential storage in Secret Manager,
board allowlists, exact-id mutation guards, and useful card lifecycle tools.

## Acceptance Criteria

- [ ] Service exposes a Firebase HTTPS MCP endpoint named `trelloMcp`.
- [ ] Service supports multiple independent MCP client tokens.
- [ ] One client token cannot access disallowed boards.
- [ ] Trello credentials are never returned to MCP clients.
- [ ] Read tools support boards, lists, and cards.
- [ ] Card create/update/move tools require exact ids.
- [ ] Checklist/comment tools require exact ids.
- [ ] Archive/delete tools require permission, exact repeated id, and reason.
- [ ] Empty/no-op/ambiguous mutations are rejected.
- [ ] Tests cover auth, board policy, schemas, read tools, write tools, and
  destructive guards.
- [ ] README and operations docs explain setup, deploy, and client onboarding.

## Trello API Notes

- Trello REST API base URL: `https://api.trello.com/1`.
- Official authorization supports key/token query parameters, OAuth header, or
  PUT/POST body credentials.
- This connector uses the OAuth-style Authorization header to keep credentials
  out of URLs.
- Card creation uses `POST /cards` with required `idList`.
- Card update uses `PUT /cards/{id}`.
- Card archive is modeled as `PUT /cards/{id}` with `closed=true`.
- Card delete uses `DELETE /cards/{id}`.
- Trello rate limits include 300 requests per 10 seconds per API key and 100
  requests per 10 seconds per token; 429 errors must be mapped clearly.

## Risks

- Trello tokens can expose broad account access if mishandled.
- Fuzzy matching can mutate the wrong card if exact ids are not required.
- Delete is irreversible and must stay behind explicit confirmation.
- Rate limits and partial failures need explicit handling.
- Board allowlist validation requires resolving list/card board ownership before
  write operations.
