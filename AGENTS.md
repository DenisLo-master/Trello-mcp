# Trello MCP Project Agent Adapter

## Shared Team Package

Use the shared FL product agent team package as the read-only workflow engine:

`/Users/fl-station/Development/fl-product-agent-team/SKILL.md`

The package owns reusable product pipeline roles, gates, role behavior, runtime
sub-agent visualization, and team instructions.

## Shared Package Boundary

Do not edit `/Users/fl-station/Development/fl-product-agent-team` while working
from this repository. If shared team behavior needs to change, return a
`PACKAGE_CHANGE_REQUIRED` request and make the actual edit only after the user
opens or explicitly targets the FL Product Agent Team repository.

## Current Project State

This repository is in `important` implementation mode for a standalone Trello
MCP. The user approved Firebase publication, multi-project/multi-board support,
archive/delete support, and development.

After the user approves scope and development is allowed, use the external
Developer Team by default whenever it is available. This applies even when the
user does not explicitly ask to activate DevTeam for that specific task. The
coordinator may do local discovery and orchestration, but implementation,
testing, QA, review, and docs work should be delegated through the shared
Product Agent Team roles according to the selected task mode and pipeline.

## Project-Specific Rules

- Default response language: Russian, unless the user asks otherwise.
- Treat Trello credentials, MCP access tokens, Firebase credentials, and any API
  tokens as secrets. Never log or commit real secrets.
- Build this as a standalone Trello project. Do not use Kaiten as product
  context, product dependency, terminology source, or behavioral requirement.
- Firebase publication is the default target.
- Support multiple independent projects through separate MCP client tokens.
- Each client may have its own Trello credentials, allowed board ids, default
  board ids, and mutation permissions.
- Keep implementation plans centered on exact IDs for mutating operations:
  board id, list id, card id, checklist id, check item id, label id, member id.
- Archive and delete operations are allowed, but must require exact ids and an
  explicit confirmation field in the tool input.
- Project plans live in `docs/plans`.
- Canonical product context lives in `docs/context`.
- Architecture decisions live in `docs/architecture`.
- Technical/API contracts live in `docs/technical`.
- Operations/runbooks live in `docs/operations`.

## Product Context

- Canonical context index: `docs/context/PROJECT_CONTEXT_INDEX.md`.
- Current initiation plan: `docs/plans/trello-mcp-initiation.md`.
- Do not treat `docs/plans` as long-term canonical knowledge.
