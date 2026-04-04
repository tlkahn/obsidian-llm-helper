# obsidian-llm-helper

Obsidian desktop plugin (TypeScript + esbuild). Generates formatted LLM prompts from editor selections and provides structural editing commands.

## Quick reference

```
npm install          # install deps
npm run build        # typecheck + bundle → main.js
npm test             # vitest (single run)
npm run test:watch   # vitest (watch mode)
./install.sh         # build + deploy to vault (default: ~/Documents/Ekuro)
```

## Project layout

```
src/
  main.ts                 # Plugin entry — command registration, Obsidian glue
  subtree.ts              # Pure function: findSubtreeRange (mark-subtree logic)
  prompt-formatter.ts     # Pure function: formatPrompt (selection → LLM prompt text)
  redis-client.ts         # Prompt history persistence via Redis sorted set
  question-input-bar.ts   # Inline question input (CodeMirror 6 panel)
  question-modal.ts       # Fallback modal question input
  history-modal.ts        # Fuzzy search over prompt history
  settings.ts             # Settings tab (Redis host/port)
  types.ts                # Shared interfaces (Selection, HistoryEntry, LLMPromptSettings)
tests/
  prompt-formatter.test.ts
  subtree.test.ts
doc/
  mark-subtree.md         # Implementation note for mark-subtree feature
```

## Commands

| ID | Name | What it does |
|----|------|-------------|
| `generate-llm-prompt` | Generate LLM Prompt | Capture selections → ask question → format → clipboard |
| `llm-prompt-history` | LLM Prompt History | Browse past prompts (all or per-file) |
| `llm-prompt-recall` | LLM Prompt Recall | Recall a past question to regenerate prompt |
| `mark-subtree` | Mark Subtree | Select the heading subtree at cursor |

## Architecture pattern

Pure logic lives in standalone modules (`subtree.ts`, `prompt-formatter.ts`) with no Obsidian imports. `main.ts` is the glue layer: maps Obsidian API types to pure function inputs and calls `Editor`/`Notice`/clipboard.

Tests target the pure functions directly — no Obsidian mocks needed.

## Conventions

- Test framework: Vitest. Tests go in `tests/` with `*.test.ts` suffix.
- TDD: write failing test first, then minimal implementation.
- Deploy: always use `./install.sh`, never manual `cp`.
- Desktop only (`isDesktopOnly: true` in manifest).
- Redis history key: `sublime_text:llm_prompt:history` (legacy name, shared across editors).
