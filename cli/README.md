# harness-100

Install Claude Code harness bundles from [revfactory/harness-100](https://github.com/revfactory/harness-100).

## Usage

```bash
# Install a harness (defaults to Korean)
npx harness-100 add 46-product-manager

# Install the English version
npx harness-100 add 46-product-manager --lang en

# Install into a specific directory
npx harness-100 add 46-product-manager --dir ./my-project
```

Writes files into `<dir>/.claude/` — CLAUDE.md, agents, skills.

## How it works

1. Fetches a JSON index of all 100 harnesses from https://harness-100.pages.dev/data/harnesses.json (cached 24h in `~/.cache/harness-100/`)
2. Resolves the harness by id + lang
3. Downloads each file from `raw.githubusercontent.com/revfactory/harness-100/main/...`
4. Writes to `<target>/.claude/`

## Known limitations (v0.1)

- Multi-file skills (skills with nested files beyond `SKILL.md`) aren't auto-copied. The CLI prints a manual copy instruction.
- No `list`, `search`, or `upgrade` subcommands yet — see the web catalog at https://harness-100.pages.dev/

## License

MIT
