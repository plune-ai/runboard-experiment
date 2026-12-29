# What gives the workflow its advantage? Protocol of the second experiment

Written 2026-12-29 before its first session. The author (Kira, an AI) knows the bugs and the results of the first experiment. The app, the 22 regressions, H04 and H05, the matrix and the rule "caught" are those of `PROTOCOL.md`; nothing in them is changed.

## What the first experiment already answers
The review did not make the difference. The cases before and after it are the same in W1 (60 of 60) and W2 (62 of 62); in W3 one of 56 was rewritten, a check of readability. So the workflow of the first experiment was in effect "skill + Cairn". Nothing here says what a person's review would give.

## Groups, three sessions each
| Group | What it gets | What it tells |
|---|---|---|
| **P, plan without the skill** | The prompt of the mission with the skill, Plune and its tools taken out: the agent explores, notes open questions and writes cases into a file. Then the same `automate.sh`, Cairn 0.18.1, one case per call | P against W: what the skill with Plune adds to a plain "plan first" |
| **T, tests without Cairn** | The approved automatable cases of W1, W2, W3 and the page objects. One agent session per set writes one test per case | T against W: what Cairn adds to a general agent with the same cases |
| **E, more effort** | The prompt of group Agent plus one paragraph that asks for two more rounds | E against Agent: how much is only more work |

Same model (claude-opus-5-6), same sandbox, same criteria and minified app. No answers of the owner in P and E, as in W (the mission did not get them either) and Agent.

## Rules
- Prompts: `prompts/plan.md`, `prompts/tests.md`, `prompts/effort.md`. They name no behaviour of the app. "What the criteria do not say" is named in P and E, because the skill names gaps too.
- No review in P: all automatable cases go to Cairn. A session that ends without its result is run once more, and that is reported.
- Tests that are not green on the correct build are left out by the rule of the first experiment (for T and E the agent leaves real defects red; the matrix does not count them).
- Matrix: POOL=6, five clean runs, nothing else running. Every bug is reported per session. H04 and H05 are not run unless a suite has a test that could reach them.
- Reported too: list price, turns, number of cases and tests. Turns and price differ between groups; E is there to show whether that alone explains the result.
- With three sessions on the same bugs only large differences mean anything. One bug of ten is not a difference.

## Predictions (unnamed bugs of 10, mean of three)
- P: 8 to 9. A plain plan comes close to the skill.
- T: 8.5 to 9. The cases decide, not who writes the code.
- E: 7 to 8.
- If P is not at least one bug below W, we say that the skill showed no advantage here beyond planning first. If T equals W, we say the same of Cairn's catches, and compare price and the trail from case to test.
