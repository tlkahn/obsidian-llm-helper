# LLM Prompt Helper

An Obsidian plugin for generating formatted LLM prompts from editor selections and structurally editing Markdown documents.

## Features

**Generate LLM Prompt** — Select code or text in the editor, type a question, and get a formatted prompt copied to your clipboard. Selections include line numbers for precise context.

**Prompt History** — Past questions are stored in Redis and searchable with fuzzy matching. Filter by current file or browse all history.

**Mark Subtree** — Select the current heading and all its descendant content (sub-headings, body text). Equivalent to Emacs `markdown-mark-subtree`.

## Requirements

- Obsidian desktop (v0.15.0+)
- Redis server (optional — for prompt history persistence)

## Installation

```bash
git clone https://github.com/toeinriver/obsidian-llm-helper.git
cd obsidian-llm-helper
./install.sh                    # builds and installs to ~/Documents/Ekuro
./install.sh /path/to/vault     # or specify your vault
```

Then restart Obsidian and enable **LLM Prompt Helper** in Settings → Community Plugins.

## Commands

Open the command palette (`Cmd/Ctrl+P`) and search for:

| Command | Description |
|---------|-------------|
| **Generate LLM Prompt** | Capture selections → ask question → copy formatted prompt |
| **LLM Prompt History** | Browse past prompts (all or filtered to current file) |
| **LLM Prompt Recall** | Recall a previous question to regenerate a prompt |
| **Mark Subtree** | Select the heading subtree at the cursor position |

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| Redis host | `localhost` | Hostname for Redis server |
| Redis port | `6379` | Port for Redis server |

Prompt history requires a running Redis instance. If Redis is unavailable, the plugin works normally — history features are silently disabled.

## Development

```bash
npm install          # install dependencies
npm run dev          # watch mode (rebuilds on save)
npm run build        # typecheck + production build
npm test             # run tests
npm run test:watch   # run tests in watch mode
```

## License

MIT
