# Firebase Trello MCP Architecture

Updated: 2026-05-22

## Runtime

- Firebase Functions v2 HTTPS function: `trelloMcp`.
- Node 20, TypeScript, `@modelcontextprotocol/sdk`.
- MCP transport: Streamable HTTP.

## Client Isolation

Each MCP client receives a connector bearer token:

```text
tmcp_<clientId>_<secret>
```

Firestore stores only the token hash. The client record resolves:

- client name and enabled state;
- Secret Manager ref for Trello credentials;
- board policy;
- per-tool permissions;
- response/operation limits.

## Secret Model

Secret Manager payload:

```json
{
  "trelloApiKey": "...",
  "trelloToken": "..."
}
```

Tool outputs and logs must never include raw connector tokens or Trello
credentials.

## Board Policy

Board policy is enforced before returning board data and before mutating cards
or lists:

- `allowAllBoards: true` permits all boards visible to the Trello token.
- `allowedBoardIds` restricts access to exact boards.
- list/card mutations resolve board ownership before writing.

## Destructive Operations

Archive and delete are separate tools:

- `trello_archive_card`
- `trello_delete_card`

Both require:

- per-client permission;
- exact `cardId`;
- exact repeated `confirmCardId`;
- non-empty reason.

No bulk destructive tools are included.
