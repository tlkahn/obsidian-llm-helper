# Mark Subtree

Select the current heading and all its descendant content (sub-headings, body text), stopping at the next same-level or higher-level heading.

Inspired by Emacs `markdown-mark-subtree` from [markdown-mode](https://github.com/jrblevin/markdown-mode).

## Algorithm

1. Reverse-scan `metadataCache.headings` to find the heading at or before the cursor.
2. Forward-scan from that heading to find the next heading with `level <= current level`.
3. `editor.setSelection()` from the heading's line start to the line before that boundary (or end of document).

## Files

| File | Role |
|------|------|
| `src/subtree.ts` | Pure function `findSubtreeRange(headings, cursorLine, lastLine)` — no Obsidian dependency |
| `src/main.ts` | `markSubtree()` method wires the pure function to `metadataCache` and `Editor` |
| `tests/subtree.test.ts` | 9 test cases covering boundaries, nesting, edge cases |

## Command

| Field | Value |
|-------|-------|
| ID | `mark-subtree` |
| Name | Mark Subtree |
| Type | `editorCallback` |

## Design decisions

- The core algorithm is extracted into a pure function with its own `Heading` interface (`{ level, line }`) rather than depending on Obsidian's `HeadingCache`. This keeps it unit-testable without mocking Obsidian APIs.
- The `main.ts` glue layer maps `HeadingCache[]` to `Heading[]` at the call site.
- When the cursor is before any heading or there are no headings, the command is a no-op (returns `null`).

## Reference

- Design document: `在 Obsidian 插件中实现「选中子树」功能.md`
- [MetadataCache API](https://docs.obsidian.md/Reference/TypeScript+API/MetadataCache)
- [Editor.setSelection API](https://docs.obsidian.md/Reference/TypeScript+API/Editor/setSelection)
