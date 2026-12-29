# Opus 5.6 as lead, Sonnet 5.6 as worker: the guide

Every factual statement carries one of three labels. **Official** means Anthropic documentation, linked. **Community** means an idea from a public repository. **Our advice** means our own judgement; Anthropic does not publish it as a recipe.

## 1. In one minute

**Our advice:** the lead keeps decisions, the worker takes bounded jobs.

| Work | Who | Effort |
| :- | :- | :- |
| Planning, design, hard bugs, final acceptance | Opus 5.6 (main session) | `medium`, raise to `high` when needed |
| Wide code search | Sonnet 5.6 subagent | `low` |
| Well-scoped implementation | Sonnet 5.6 subagent, or the main session | `medium` |
| Fresh review of a finished change | Sonnet 5.6 subagent | `high` |
| Small fix, question, single file | Main session only | `medium` |

- **Official:** both models default to `medium`; the levels are `low`, `medium`, `high`, `xhigh`, `max`. Test them on your own tasks. [effort]
- **Official:** both have a 1M token context window and up to 128K output tokens. [Opus][models], [Sonnet][sonnet]
- **Official, checked 2026-12-26:** price per million input and output tokens is $4 / $20 for Opus 5.6 and $2 / $10 for Sonnet 5.6. Cache reads are $0.20 and $0.10. Prices change; check the model pages. [Opus][models], [Sonnet][sonnet]

## 2. When not to start a subagent

**Our advice:** one agent is the default. Start a subagent only for a named reason.

- **Official:** a subagent sends its own requests, counts against the same usage, and may be slower because it has to collect context again. [best]
- **Official:** handing the same task to a subagent does not make the answer better. [best]

Do not start one when:

- the task is a few tool calls, or you already know the file;
- the steps depend on each other or need your back-and-forth;
- you cannot write a clear brief.

Start one when (**Official** reasons, [best], [subagents]):

- independent parts can run at the same time;
- the output is long and noisy, such as a test run or a wide search;
- you want a reviewer that did not see the code being written;
- the job should have fewer tools than the main session.

## 3. Setup

### Version

- **Official:** Opus 5.6 and Sonnet 5.6 need Claude Code v2.1.354 or later. Run `claude --version`, then `claude update` if needed. [model-config]
- **Official:** install and diagnose with the steps in [setup]; `claude doctor` checks an installation.

### Where the files go

| Starter file | Destination in your project |
| :- | :- |
| `starter/CLAUDE.md` | `CLAUDE.md` |
| `starter/settings.json` | `.claude/settings.json` |
| `starter/agents/*.md` | `.claude/agents/` |
| `starter/hooks/guard.mjs` | `.claude/hooks/guard.mjs` (needs `node` on `PATH`) |
| `starter/check-subagent-model.mjs` | `.claude/check-subagent-model.mjs` |
| `starter/SPEC.md` or `starter/SPEC.tr.md` | `SPEC.md`, one per larger task |

### Merge without overwriting

1. Copy every file you are about to change to a backup, or commit it first.
2. If a target file does not exist, copy ours.
3. If `settings.json` exists, add only the missing keys. Keep your values. Append to the `ask`, `deny` and hook lists.
4. If `CLAUDE.md` exists, do not replace it. Add only the lines you miss.
5. Check: `node .claude/hooks/guard.mjs --self-test`, then `/permissions`, `/hooks` and `/context` in a session.

To undo, restore the backups and delete the files you added.

### What the settings do

- **Official:** short aliases change over time, and on some accounts or settings they give an earlier version, for example with Mantle or in some regions on Amazon Bedrock, under organization restrictions, and with fast mode on. To pin a version, use the full model name. [model-config]
- **Our observation:** in our first live run on 2.1.358 with the short Opus and Sonnet aliases, the main agent started as `claude-opus-5-5` and all three subagents as `claude-sonnet-5-5`. Later runs with the same settings started 5.6. We did **not** find the cause.
- **Our advice:** write the full names, `claude-opus-5-6` and `claude-sonnet-5-6`, as the starter does, and check with section 6. The cost: you update them by hand when a new version ships.
- **Official:** the project `env` value replaces the same variable exported in your shell, and project settings outrank user settings. [settings-ref], [settings]
- **Official:** these can still change the result: `/model`, `/effort`, `--model`, `--effort`, `ANTHROPIC_MODEL`, `CLAUDE_CODE_EFFORT_LEVEL`, `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`, `.claude/settings.local.json` and managed settings. The exception to the shell rule is the desktop app: the environment it builds wins over `env`. [model-config], [subagents], [settings-ref], [settings]
- **Official:** in user settings, the top-level `effortLevel` is ignored for these models. `modelSettings`, keyed by model name, is used instead. [settings-ref]
- **Official:** rules are checked in the order deny, ask, allow. [permissions]
- **Official:** a `Read` deny rule covers the built-in file tools and some recognised shell commands. It does not stop every program from reading a file. [permissions]
- **Our advice:** the starter does not set a permission mode. **Official:** eligible interactive terminal and VS Code sessions may start in auto mode. CLI options, settings and availability affect the starting mode. `claude --permission-mode manual` selects the default/manual mode, where permission rules still apply and some actions, such as workspace reads, may run without a prompt. Check `/permissions` in your session. [modes]
- **Our advice:** do not use `bypassPermissions` outside a disposable container.
- **Official:** the sandbox works on macOS, Linux and WSL2, not on native Windows. [sandbox]
- **Our advice:** the hook blocks force pushes. It asks before `git reset --hard`, `git clean -f`, recursive forced deletes and remote branch deletes, and when a heredoc body or here-string that may be run holds one of these. It does not see commands inside another string or program (`bash -c`, scripts, git aliases), commands or flags kept in variables, options given to `sudo`, `env`, `time` or `xargs`, or cmd.exe syntax. Unusual quoting can cause a miss or a false alarm. It is not a security boundary; the real protection is branch protection on the remote.

### Which model a subagent gets

- **Our advice:** the starter sets `CLAUDE_CODE_SUBAGENT_MODEL` to `claude-sonnet-5-6`, so agents without a `model` field, such as `general-purpose`, also run on Sonnet. Remove it if you want them to follow the main model.
- **Official:** the order is the model passed at launch, then the agent file, then `CLAUDE_CODE_SUBAGENT_MODEL`, then the main model. [subagents]
- **Official:** the built-in `Explore` and `Plan` agents follow the main model. A project agent named `Explore` replaces the built-in one; `starter/agents/explorer.md` does this. `Plan` still follows the main model. [subagents]
- **Official:** `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` puts every subagent on one model, ignores the `model` field in agent files, and stops Claude from choosing a model at launch. Some subagents still keep the parent model. [subagents]
- **Our advice:** leave `FORCE` off. Turn it on if cost control matters more than being able to use an Opus subagent for risky work.

## 4. Life cycle

Each stage lists when it applies, both roles, effort, a prompt, the done test and a common mistake. The split between lead and worker is **Our advice** throughout.

### 4.1 Setup

- **When:** New machine or repository
- **Lead:** Checks version and configuration
- **Subagent:** None
- **Effort:** `medium`
- **Prompt:**

```text
Read this repository. Propose a CLAUDE.md under 40 lines with only what you cannot work out from the code. Do not write it until I approve.
```

- **Done when:** Commands in CLAUDE.md run as written
- **Common mistake:** Describing the folder layout Claude can read itself
- **Source:** **Official:** `/init` creates a starting CLAUDE.md; keep it under 200 lines. [memory]

### 4.2 Exploration

- **When:** You do not know where something lives
- **Lead:** Asks the question and reads only the key files
- **Subagent:** `Explore` searches and returns locations
- **Effort:** subagent `low`
- **Prompt:**

```text
Use Explore to find where [behaviour] is implemented. I need file paths, line numbers and what you did not find.
```

- **Done when:** You can name the files that will change
- **Common mistake:** Delegating a lookup when you already know the file
- **Source:** **Official:** subagents keep noisy output out of the main context. [subagents]

### 4.3 Requirements and planning

- **When:** The change touches several files or the goal is unclear
- **Lead:** Plans in plan mode, asks you questions, writes SPEC.md
- **Subagent:** None
- **Effort:** `medium`, `high` for design
- **Prompt:**

```text
Interview me about [feature], one question at a time. Then write SPEC.md from the template. Do not edit code.
```

- **Done when:** Every requirement can be checked
- **Common mistake:** Starting to code from a one-line wish
- **Source:** **Official:** `--permission-mode plan` or `/plan`; a shell command run while planning can still change files. [modes]

### 4.4 Implementation

- **When:** The spec is agreed
- **Lead:** Splits work, does the coupled parts, integrates
- **Subagent:** `implementer` takes an independent part
- **Effort:** `medium`
- **Prompt:**

```text
Implement requirement 2 of SPEC.md with implementer. Files in scope: [list]. Done check: [command].
```

- **Done when:** The done check passes and you saw the output
- **Common mistake:** Parallel subagents editing the same files
- **Source:** **Official:** give Claude a check it can run. [best]

### 4.5 Debugging

- **When:** Something fails and the cause is unknown
- **Lead:** Reproduces, finds the cause, then fixes
- **Subagent:** Optional read-only search for callers
- **Effort:** `high`, `xhigh` for stubborn cases
- **Prompt:**

```text
Reproduce [bug] first. Show the failing output. State the root cause with evidence before you change code.
```

- **Done when:** The reproduction now passes
- **Common mistake:** Patching the symptom in one caller
- **Source:** **Official:** raise effort for bugs in code you did not write and for flaky tests. [best]

### 4.6 Testing and verification

- **When:** Before saying a change works
- **Lead:** Runs the checks and reads the output
- **Subagent:** May run a long suite and summarise failures
- **Effort:** `medium`
- **Prompt:**

```text
Run [test command] and the app path for this change. Paste the result lines. Say what you did not verify.
```

- **Done when:** Command output is in the conversation
- **Common mistake:** Accepting "tests pass" without output
- **Source:** **Official:** ask for evidence; a Stop hook can enforce a check. [best]

### 4.7 Review

- **When:** The change is complete and checks pass
- **Lead:** Passes spec and changed files, verifies each finding
- **Subagent:** `reviewer`, or `/code-review`
- **Effort:** subagent `high`
- **Prompt:**

```text
Use reviewer on these files against SPEC.md: [list]. Report only gaps that affect correctness or a requirement.
```

- **Done when:** Each finding is fixed or rejected with a reason
- **Common mistake:** Fixing every style remark
- **Source:** **Official:** a fresh reviewer did not see your reasoning. `/code-review` reuses the last level you typed. [best], [review]

### 4.8 Commit, pull request, CI

- **When:** Review is done
- **Lead:** Writes the commit and pull request from the real diff
- **Subagent:** None
- **Effort:** `medium`
- **Prompt:**

```text
Summarise the diff, then commit. Do not push until I say so.
```

- **Done when:** The diff contains only intended files
- **Common mistake:** Committing unrelated changes or secrets
- **Source:** **Official:** in CI use `claude -p` with limited tools and `--max-turns`; GitHub setup is `/install-github-app`. [headless], [gha]

### 4.9 Release

- **When:** Something leaves your machine
- **Lead:** Prepares, lists the irreversible steps, waits
- **Subagent:** None
- **Effort:** `medium`
- **Prompt:**

```text
Prepare the release. List each step that cannot be undone and wait for my yes before each one.
```

- **Done when:** The published artefact was checked, not only the script
- **Common mistake:** Letting an unattended run publish
- **Source:** **Official:** have a person approve what cannot be taken back. [best]

### 4.10 Maintenance

- **When:** Dependencies, repeated chores, broad mechanical changes
- **Lead:** Plans the change and checks a sample
- **Subagent:** `/batch` units, or `implementer`
- **Effort:** `medium`
- **Prompt:**

```text
Update [dependency]. Read its changelog, make the needed changes, run the full checks, report breaking changes.
```

- **Done when:** Full checks pass
- **Common mistake:** Changing many files before trying three
- **Source:** **Official:** `/loop` needs an open session; `/schedule` runs in the cloud; `/batch` splits large changes. [loop], [commands]

### 4.11 Long tasks and context refresh

- **When:** The session is long or the topic changes
- **Lead:** Writes progress to a file, compacts or clears
- **Subagent:** None
- **Effort:** `medium`
- **Prompt:**

```text
Update PROGRESS.md: done, in progress, next, open questions. Then I will run /clear.
```

- **Done when:** A new session can continue from the file
- **Common mistake:** A third correction on top of two failed ones
- **Source:** **Official:** `/compact <focus>`, `/clear`, `/rewind`. Community: a progress ledger file, as in obra/superpowers. [context], [rewind], [best]

### 4.12 Security

- **When:** Secrets, auth, input handling, unattended runs
- **Lead:** Sets the limits, decides on findings
- **Subagent:** `reviewer`, or `/security-review`
- **Effort:** `high`, `max` for a hard vulnerability hunt
- **Prompt:**

```text
Review the changes on this branch for security problems. For each one give the input that exploits it.
```

- **Done when:** Findings are fixed and tested
- **Common mistake:** Treating a prompt rule or a hook as a security boundary
- **Source:** **Official:** `/security-review` needs an `origin` remote; keep secrets in your CI secret store. [commands], [gha]

## 5. The task brief and acceptance by evidence

A subagent starts without your conversation. **Official:** a fresh subagent has to gather context again. [best] Give it this:

```text
Goal: [outcome and why]
Read first: [files]
You may change: [files]
Do not touch: [files, APIs, behaviour]
Already ruled out: [what you know]
Done check: [command and expected result]
Report: changed files, command, its output, anything skipped or narrowed.
Do not start further agents. Do not commit or publish.
```

**Community** (0xdierich/opus-sonnet-playbook): separate a request from a barrier. A line in a prompt asks; a permission rule, hook or CI check enforces.

Acceptance, **Our advice**:

1. Write down the requested items before delegating.
2. Read the diff yourself (`git status`, `git diff`).
3. Run the done check yourself, or read its full output.
4. Tick each requested item. A missing item is a failed delivery, even if the report sounds complete.
5. Check any claimed rule or fact against its source before you keep it.

## 6. Check which model and effort really ran

The script below covers subagents. For the main agent:

- in an interactive session, run `/status` or `/model`. **Official:** [model-config], [commands]
- in a script, `claude -p "..." --output-format json` returns a per-model breakdown in `modelUsage`. **Official:** [headless], [cost-tracking]

Subagents:

```bash
node .claude/check-subagent-model.mjs --here
```

Run `node .claude/check-subagent-model.mjs --here` from your project root; in a clone of this repository the path is `starter/check-subagent-model.mjs`.

**Our advice**, based on our own observation. It reads the newest session that used subagents (with `--here`, the newest one of the current project, otherwise it says it fell back), shows the first 8 characters of its id and when it was written, skips `<synthetic>` records, and prints agent type, model, effort and number of replies. It prints no message content.

- It reads `~/.claude/projects/<project>/<session-id>/subagents/agent-<id>.jsonl` (or under `CLAUDE_CONFIG_DIR`), only lines where `type` is `assistant`, using `message.model` and `effort`.
- A plain text search misleads: other line types in the same file also name the parent model.
- This is an undocumented internal format. We observed it on one Windows machine. Any release can change it. If the output looks empty or odd, distrust the script first.
- To read another session, pass its `subagents` folder as the argument.

## 7. Troubleshooting

- **Usage limit reached.** **Official:** `/usage` shows where it went. [costs] **Our advice:** write progress to a file, wait or switch model knowingly, then continue from the file. Do not restart work that is already done.
- **Subagent stalls.** Stop it, check `git status` for partial edits, then give a smaller brief.
- **Wrong model.** Run the check in section 6. If you use short aliases, switch to full names; we once got 5.5 from the aliases and did not find why (section 3). Check the overrides listed in section 3. **Official:** [subagents], [model-config]
- **Task silently narrowed.** Compare with your item list. Send back only the missing items.
- **"Done" without checking.** Ask for the command and its output. Add a Stop hook for checks that must never be skipped. **Official:** [best], [hooks]
- **Invented rule.** Ask for the file and line. If there is none, delete the rule. Do not let it reach CLAUDE.md.
- **Two failed corrections.** **Official:** `/clear` and write a better prompt that includes what you learned. [best]
- **Bad edits.** **Official:** `/rewind` does not restore files that only Bash changed, or most subagent edits. Use git. [rewind]
- **Worktrees.** **Official:** a new worktree starts from the remote default branch unless `worktree.baseRef` is `head`, so unpushed work may be missing. [worktrees] For this reason the starter agents do not use worktree isolation.

## 8. Old habits to drop, and trimming your CLAUDE.md

**Official** ([best], [p-sonnet], [p-opus]):

- Capital letters and "IMPORTANT". Use a hook or deny rule for a rule that cannot bend.
- "Think harder". Effort controls this; `ultrathink` still works for a single turn.
- "Do not stop until done". Give a check to pass; for unattended work use `/goal`. [goal]
- Describing the architecture Claude can read from the repository.
- Asking the model to write its reasoning into the answer. It can trigger a refusal. [p-sonnet]
- Old style rules written for older models. Sonnet 5.6 follows formatting instructions closely, so review them.

**Official:** API users have breaking changes to check, for example thinking cannot be turned off. [mig]

Trim safely (**Our advice**):

1. Copy CLAUDE.md to a backup or commit it.
2. Ask: "For each instruction in CLAUDE.md, name a concrete command, edit or error in this repository that would go wrong without that line, and cite the file that shows it. Collect the lines you cannot support this way, with line numbers, as removal candidates. Leave the file as it is."
3. Delete in small steps. Move procedures to skills and path-specific rules to `.claude/rules/`. **Official:** [memory], [best]
4. If behaviour gets worse, restore the line.

**Community** (kiteretsu903/codex-please-stop-overdefending): write rules with their condition ("when X, do Y"), not as absolutes. **Community** (51bodila/CLAUDE.md-for-Opus-Sonnet-5.6): keep the source next to each rule so you can recheck it.

## 9. Measure it on your own work

We did not run a single-agent versus lead-and-worker comparison. This guide claims no speed, quality or cost gain from the split.

1. Pick a few real tasks with a runnable done check.
2. Run each with one agent and with lead and worker, from the same commit, several times.
3. Record: passed or failed, items missed, your corrections, wall time, tokens and cost from `/usage`, model and effort from section 6.
4. Keep the split only where your numbers support it.

**Official:** OpenTelemetry export gives `claude_code.cost.usage` and `claude_code.token.usage` for longer measurement. https://code.claude.com/docs/en/monitoring-usage

## 10. Sources

**Official:** the links below. All were checked on 2026-12-26.

**Community**, ideas only, no text copied:

- https://github.com/avenoxai/opus-sonnet-5-6-rehber (thanks for the idea of a guide you can hand to your model)
- https://github.com/0xdierich/opus-sonnet-playbook (request versus barrier)
- https://github.com/51bodila/CLAUDE.md-for-Opus-Sonnet-5.6 (source trail)
- https://github.com/obra/superpowers (progress ledger)
- https://github.com/kiteretsu903/codex-please-stop-overdefending (conditional rules)

[models]: https://platform.claude.com/docs/en/models/opus-5-6/overview
[sonnet]: https://platform.claude.com/docs/en/models/sonnet-5-6/overview
[effort]: https://platform.claude.com/docs/en/build-with-claude/effort
[p-opus]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6
[p-sonnet]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6
[mig]: https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide
[model-config]: https://code.claude.com/docs/en/model-config
[subagents]: https://code.claude.com/docs/en/sub-agents
[memory]: https://code.claude.com/docs/en/memory
[settings]: https://code.claude.com/docs/en/settings
[settings-ref]: https://code.claude.com/docs/en/settings-reference
[permissions]: https://code.claude.com/docs/en/permissions
[modes]: https://code.claude.com/docs/en/permission-modes
[sandbox]: https://code.claude.com/docs/en/sandboxing
[hooks]: https://code.claude.com/docs/en/hooks
[best]: https://code.claude.com/docs/en/best-practices
[context]: https://code.claude.com/docs/en/context-window
[rewind]: https://code.claude.com/docs/en/checkpointing
[worktrees]: https://code.claude.com/docs/en/worktrees
[commands]: https://code.claude.com/docs/en/commands
[review]: https://code.claude.com/docs/en/code-review-local
[goal]: https://code.claude.com/docs/en/goal
[loop]: https://code.claude.com/docs/en/scheduled-tasks
[headless]: https://code.claude.com/docs/en/headless
[gha]: https://code.claude.com/docs/en/github-actions
[costs]: https://code.claude.com/docs/en/costs
[setup]: https://code.claude.com/docs/en/setup
[cost-tracking]: https://code.claude.com/docs/en/agent-sdk/cost-tracking
