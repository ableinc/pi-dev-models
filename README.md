# pi-dev-models

A desktop app for viewing and editing `~/.pi/agent/models.json` — the model configuration file used by the Pi agent.

Built with Tauri 2.0, SolidJS, and Tailwind CSS.

![pi-dev-models](./screenshots/main.png "pi-dev-models")

## Features

- **Sidebar navigation** — providers listed as collapsible sections with their models nested inside
- **Full CRUD** — add/rename/delete providers; add/delete models
- **Structured form editor** — typed fields for every provider and model property
- **JSON toggle** — switch any entry between the structured form and a raw JSON editor
- **Per-model change indicators** — amber dot in the sidebar when a model has unsaved edits
- **Clear Changes** — revert a model to its last saved state without affecting others
- **Global save** — writes the entire file at once via a single Save button

## File Structure

The app reads and writes a single file:

```
~/.pi/agent/models.json
```

Top-level shape:

```json
{
  "providers": {
    "<name>": {
      "baseUrl": "...",
      "api": "openai-completions",
      "apiKey": "...",
      "compat": { ... },
      "models": [ ... ]
    }
  }
}
```

## Development

```bash
pnpm tauri:dev     # start dev server + Tauri window
pnpm lint          # Biome lint check
pnpm lint:fix      # Biome lint auto-fix
pnpm tauri:build   # production build
```

Requires Rust, the Tauri CLI, and Node.js with pnpm.
