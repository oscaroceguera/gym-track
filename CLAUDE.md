@AGENTS.md

## Claude Code notes

- `AGENTS.md` is the single source of truth for all agents; put shared rules there, not here. Only Claude-specific notes belong in this file.
- Do not edit the `<!-- BEGIN:nextjs-... -->` / `<!-- END:... -->` blocks in `AGENTS.md`; `next dev` regenerates them.
- Start each phase with `/feature-spec`; bootstrap or amend specs with `/sdd-constitution`.
- Before claiming a phase is done, run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` and go through the phase's `validation.md`.

# Compact instructions

When compacting, keep: the current roadmap phase and its `specs/YYYY-MM-DD-<feature>/` dir, the acceptance criteria being worked on, files changed and why, failing check/test names with their first error line, and decisions the user made. Drop: output of checks that passed, file contents that can be re-read, and exploration that led nowhere.
