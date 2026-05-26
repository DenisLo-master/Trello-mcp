# Trello Domain Map

Updated: 2026-05-22

## Core Entities

- Workspace: Trello organization/workspace containing boards.
- Board: project surface containing lists, cards, labels, members, custom fields.
- List: column-like container where cards live.
- Card: work item with name, description, members, labels, due dates, comments,
  checklists, attachments, and activity.
- Checklist: checklist attached to a card.
- Check item: item inside a checklist.
- Label: board-scoped classification attached to cards.
- Member: Trello user attached to boards and cards.
- Comment/action: card discussion and activity record.
- Attachment: file or URL attached to a card.

## Trello API Notes From Official Docs

- Auth examples use `key` and `token` query parameters.
- Listing board cards is available through `GET /1/boards/{id}/cards`.
- Board nested resources can be fetched either through URL routes such as
  `/1/boards/{boardId}/cards` or query parameters such as
  `/1/boards/{boardId}?cards=all`.
- Card creation is centered on creating a card in an exact list id.
- Card checklists are available through `GET /1/cards/{id}/checklists` and can
  be created on a card.

## Safety Implications

- Read tools can accept board/list filters.
- Write tools should require exact Trello ids.
- Search can assist discovery but should not authorize mutations.
- Deletes and bulk moves need separate explicit approval before entering scope.
