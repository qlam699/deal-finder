# Task on Progress

## 1. Task Summary

- Task: Create agent-ready design system MD from attached BacPQ parchment styles
- Objective: Document visual language so any AI agent can build Deal Finder UI with consistent styles
- Requested behavior: Understand project CSS + attached design system; produce MD design system
- Expected result: `DESIGN_SYSTEM.md` in repo root, mapped to Tailwind 4 + shadcn
- Started: 2026-11-28
- Status: Completed
- Priority: Medium

## 2. Scope

### In Scope

- Read attached BacPQ yellow-brown design system
- Inspect `src/app/globals.css` and UI primitives
- Write `DESIGN_SYSTEM.md` with tokens, typography, components, Tailwind/shadcn bridge, agent checklist
- Update architecture memory to point at the design system

### Out of Scope

- Applying tokens into live `globals.css` / restyling the running UI (doc only unless requested)
- Changing component implementations

## 3. Requirements

### Confirmed Requirements

- Produce an MD design system agents can follow
  - Source: user attachment + this project's CSS stack
  - Acceptance criteria: tokens, fonts, surfaces, shadcn mapping, checklist, source-of-truth paths

### Assumptions Requiring Verification

- [x] User wants the attached parchment/BacPQ look documented for this project (not a dump of current default shadcn neutrals as the target look)
  - Evidence: attachment filename `yello-brown-color_-DESIGN-SYSTEM.md` + request to make MD so agents can build with those styles
- [ ] Live CSS should be remapped next
  - How to verify: ask user whether to implement starter tokens in `globals.css`

## 4. Investigation Completed

### Files Inspected

- Attachment `yello-brown-color_-DESIGN-SYSTEM.md`
  - Findings: Fraunces + IBM Plex Sans; parchment tokens; panel/btn patterns; agent checklist
- `src/app/globals.css`
  - Findings: Tailwind 4 + shadcn; default oklch neutrals; Verdana sans; dark theme block present
- `src/app/layout.tsx`, `src/components/ui/button.tsx`, `card.tsx`, dashboard panels
  - Findings: wide dashboard shell; shadcn Card/Button/Dialog/Table patterns

### Existing Behavior

Live UI still uses default shadcn gray/oklch tokens. Design system MD documents the **intended** parchment system and how to bridge it onto shadcn vars.

## 5. Implementation Progress

### Changes Completed

- [x] Write `DESIGN_SYSTEM.md`
  - Files: `DESIGN_SYSTEM.md`
  - Summary: Full agent guide with token bridge, layout notes for Deal Finder, starter CSS, checklist
- [x] Update architecture + task memory

### Changes Not Started

- [ ] Optionally apply starter CSS to `globals.css` and load fonts in layout
  - Notes: wait for user request

## 6. Modified Files

### `DESIGN_SYSTEM.md`

- Change: created
- Reason: agent-consumable design system for parchment / forest-green UI
- Impact: future UI work should read this before inventing styles
- Verification: file present at repo root

### `architecture.md`

- Change: note design system doc + current vs intended CSS
- Reason: long-term discoverability

### `task_on_progress.md`

- Change: replaced completed prior task with this task state

## 7. Current Problem or Blocker

- None for documentation task.
- Optional follow-up: live CSS not yet remapped to parchment tokens.

## 8. Decisions Made

### Decision: Document intended BacPQ look + shadcn bridge (not only current neutrals)

- Context: Attachment is the style source; project CSS is still default shadcn
- Decision: MD describes target tokens and maps them onto `--background`, `--primary`, etc.
- Reason: Agents need the look the user attached, wired to this stack
- Alternatives considered: Document only current Verdana/oklch as “the” system
- Impact: Implementing the look requires a follow-up CSS change

## 9. Tests and Validation

### Completed

- [x] Inspected globals + UI primitives against attachment
- [x] Wrote DESIGN_SYSTEM.md with checklist and source-of-truth table

### Remaining

- [ ] Optional: implement tokens in `globals.css` and visual-check dashboard
- [ ] Optional: user confirms whether to delete this task file after accepting doc-only work

## 10. Risks and Regression Areas

- Risk: Agents assume CSS already matches the MD
  - Mitigation: MD states current status and that globals may still be default shadcn
- Risk: Mixing pill BacPQ buttons with current `rounded-lg` shadcn buttons
  - Mitigation: MD prefers consistent radius when restyling

## 11. Next Steps

1. User reviews `DESIGN_SYSTEM.md`.
2. If requested, apply starter tokens/fonts in `globals.css` + `layout.tsx`.
3. Visual pass on dashboard / product card / dialogs.
4. Commit when user asks.

## 12. Handoff Notes

- Start by reading: `DESIGN_SYSTEM.md`, then `src/app/globals.css`
- Do not repeat: BacPQ attachment already folded into DESIGN_SYSTEM.md
- Important context: Doc is target look; live CSS not remapped yet
- Be careful about: Do not invent purple/cool-gray palettes; keep wide dashboard shell
- Recommended first command: `sed -n '1,80p' DESIGN_SYSTEM.md`

## 13. Last Update

- Updated: 2026-11-28
- Updated by: Auto (Cursor agent)
- Current branch: main
- Git status summary: DESIGN_SYSTEM.md + memory updates; CSS unchanged

## Addendum (2026-12-23): DeepSeek provider
- Added `deepseek` provider (fixed model `deepseek-v4.1-flash`, OpenAI-compatible `https://api.deepseek.com`) in `src/lib/price-checker.ts` (`checkWithDeepSeek` + switch case) and API Keys panel select/labels (`api-keys-panel.tsx`). Docs updated (README, readme-vi, architecture).
- Validation: `tsc --noEmit` passed. Not tested with a real DeepSeek key.
- Follow-up: DeepSeek model is now editable/checkable like Groq (`settings.deepseek_model`, actions check/save-deepseek-model, `pingDeepSeekModel`). tsc passed.
- Follow-up: DeepSeek Base URL input (settings.deepseek_base_url, default https://api.deepseek.com; validated http(s)); sent with check/save/add. tsc passed.
