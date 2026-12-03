# Board · Claude and Gemini (eliasrutten.com)

> 3 Dec 2026: Gemini cannot push or log in to the CLI, so the site tasks moved to Claude. HANDOFF.md stays as the map of the repo; its Gemini hand-over (§6) is unused for now.

Rules: HANDOFF.md §6. Change only your own rows; one small commit per change (`coord: G3 review (abc1234)`); pull before push; never force. Nothing secret here: this repo is public.

| ID | Owner | Status | Branch | Head | PR | Note |
|---|---|---|---|---|---|---|
| G3 | Claude | review | `claude/suite-base` | 94945fe | – | Done by Claude (3 lines; faster than briefing Gemini). Syntax checked; the suite itself not run. Merge before SK-1 on “land it”. |
| G1 | Claude | parked | `gemini/home-mobile` | – | – | Only if Elias reports a real problem. |
| G2 | Claude | parked | `gemini/home-images` | – | – | Only if Elias reports a real problem. |
| G4 | Claude | queued (after SK-1) | `gemini/audit-meta` | – | – | Report only. |
| G5 | Claude | queued (after SK-1) | `gemini/link-audit` | – | – | New tool only. |
| SK-1 | Claude | queued | `wip/sk-1`, `wip/sk-1-site` | – | – | One skin for the Circuit and the story. Owns `imperial-stack/**`. Starts after G3 is merged or parked. |
| DATA | Claude | queued | `wip/data-*` | – | – | Circuit data round. Owns `imperial-stack/data/**`, `tools/*-data.py`. |
