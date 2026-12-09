@AGENTS.md

## Claude Code notes

- `AGENTS.md` is the single source of truth for all agents; put shared rules there, not here. Only Claude-specific notes belong in this file.
- Do not edit the `<!-- BEGIN:nextjs-... -->` / `<!-- END:... -->` blocks in `AGENTS.md`; `next dev` regenerates them.
- Start each phase with `/feature-spec`; bootstrap or amend specs with `/sdd-constitution`.
- Before claiming a phase is done, run `pnpm lint` and `pnpm build` and go through the phase's `validation.md`.
