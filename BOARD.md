# Board · Claude and Gemini (eliasrutten.com)

Rules: HANDOFF.md §6. Change only your own rows; one small commit per change (`coord: G3 review (abc1234)`); pull before push; never force. Nothing secret here: this repo is public.

| ID | Owner | Status | Branch | Head | PR | Note |
|---|---|---|---|---|---|---|
| G3 | Claude | review | `claude/suite-base` | 94945fe | – | Done by Claude (3 lines; faster than briefing Gemini). Syntax checked; the suite itself not run. Merge before SK-1 on “land it”. |
| G1 | Gemini | queued | `gemini/home-mobile` | – | – | Homepage only. |
| G2 | Gemini | queued | `gemini/home-images` | – | – | Homepage only. |
| G4 | Gemini | queued | `gemini/audit-meta` | – | – | Report only. |
| G5 | Gemini | queued | `gemini/link-audit` | – | – | New tool only. |
| SK-1 | Claude | queued | `wip/sk-1`, `wip/sk-1-site` | – | – | One skin for the Circuit and the story. Owns `imperial-stack/**`. Starts after G3 is merged or parked. |
| DATA | Claude | queued | `wip/data-*` | – | – | Circuit data round. Owns `imperial-stack/data/**`, `tools/*-data.py`. |
