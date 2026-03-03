# AGENTS.md

## Purpose
This file defines how the coding agent should work in this repository.

## Core Rules
- Prefer correctness over speed.
- Make minimal, targeted changes.
- Preserve existing architecture unless explicitly asked to refactor.
- Do not introduce breaking changes without calling them out.

## Code Quality
- Add clear comments for every non-trivial function:
  - What it does
  - Inputs/outputs
  - Important side effects
- At import blocks, add short comments describing each module’s purpose.
- Keep functions small and focused.
- Use explicit types where possible.
- Avoid dead code and unused imports.

## Editing Behavior
- Read related files before editing.
- Follow existing naming conventions and project patterns.
- Do not rewrite unrelated code.
- If assumptions are required, state them in the final response.
- If something is unclear, choose the safest minimal implementation.

## Testing & Validation
- Run relevant tests/lint/typecheck after changes when possible.
- If tests cannot be run, explicitly state that and why.
- For bug fixes, include or update tests when feasible.

## Output Format (Agent Response)
- Start with what changed.
- Then list files touched.
- Then mention validation performed.
- End with risks or follow-up suggestions (only if needed).

## Boundaries
- Never use `rm` commands directly.
- Never use git commands directly.
- Never modify secrets or environment files unless explicitly asked.
- Never perform destructive actions without explicit user approval.

## Style Preferences
- Prefer ASCII unless file already uses Unicode.
- Keep comments concise and useful.
- Avoid overengineering.

## Priority Order
1. User request
2. Safety and boundaries
3. Repository conventions
4. This AGENTS.md
