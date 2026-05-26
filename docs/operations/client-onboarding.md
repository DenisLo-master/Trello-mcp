# Client Onboarding

Updated: 2026-05-22

## Create Firebase Project Config

```bash
cp .firebaserc.example .firebaserc
```

Edit `.firebaserc` and set the Firebase project id.

## Create A Trello MCP Client

```bash
npm --prefix functions run client:create -- \
  --client-id project-a \
  --name "Project A" \
  --trello-api-key your_trello_api_key \
  --trello-token your_trello_token \
  --allowed-boards board_id_1,board_id_2 \
  --default-boards board_id_1 \
  --allow-archive
```

Add `--allow-delete` only for projects where permanent card deletion should be
available.

The script prints a connector token once:

```text
tmcp_project-a_<secret>
```

Use that token in MCP clients. Do not paste Trello credentials into MCP clients.

## List Clients

```bash
npm --prefix functions run client:list
```

## Revoke Client

```bash
npm --prefix functions run client:revoke -- --client-id project-a
```

## Connect MCP Client

```text
Name: Trello
URL: https://europe-west1-<firebase-project-id>.cloudfunctions.net/trelloMcp
Authentication: Bearer token
Token: tmcp_project-a_<secret>
```
