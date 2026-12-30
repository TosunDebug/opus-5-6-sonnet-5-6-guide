# Opus 5.6 lead, Sonnet 5.6 worker

[Türkçe](README.tr.md)

A practical guide and starter files for Claude Code users who run Opus 5.6 as the main agent and Sonnet 5.6 as a subagent. It covers when to delegate, setup, each stage from exploration to release, acceptance by evidence, and how to check which model really ran.

**Requires Claude Code v2.1.354 or later** ([model configuration](https://code.claude.com/docs/en/model-config)). Run `claude --version`.
Last verified: 2026-12-26, against the official documentation of that day. Local checks used Claude Code 2.1.358.

## Three ways to use it

1. **Read it:** [GUIDE.md](GUIDE.md).
2. **Give it to your model:** paste the prompt below.
3. **Copy the files:** take what you need from [`starter/`](starter/); destinations and safe merging are in [section 3](GUIDE.md#3-setup).

### Prompt for your model

```text
I want to adopt parts of https://github.com/TosunDebug/opus-5-6-sonnet-5-6-guide
Start by measuring my setup with its own checks: the version requirement and hook
self-test in section 3, and the model check in section 6 if I have past subagent runs.
Then walk through starter/ one file at a time against my counterpart. Where they
differ, write out the exact patch you would apply and what would behave differently.
Number the patches and let me pick. Until I pick, write nothing and keep secrets
off the screen. For the ones I pick, save the original first, add to my values
instead of replacing them, and end with the command that restores each file.
Take project rules from my repository and from me, not from the guide's sample text.
```

## Tested and not tested

Live run on Windows, Claude Code 2.1.358, subscription sign-in, temporary repository, `claude -p` with `--setting-sources project`:

- `Explore`, `implementer` and `reviewer` ran in turn; the transcript script showed `claude-sonnet-5-6` for all three, at `low`, `medium` and `high`; the main agent was `claude-opus-5-6`;
- the implementer made its change and `npm test` passed 1/1;
- the hook blocked `git push --force`; after a rewrite it also blocked `git push origin +main` live, and let a commit message containing `push -f` through;
- reading `.env` was denied, and a PowerShell `git push` was refused although the PowerShell tool was allowed.

One first run with short model aliases started 5.5 models instead, and we did not find why; the starter therefore uses full names ([section 3](GUIDE.md#3-setup)).

Checked without a model: `claude plugin validate .claude`, `claude doctor` on the settings, the settings schema (it does not list `modelSettings`, which the [settings reference](https://code.claude.com/docs/en/settings-reference) documents), and the hook's self-test.

Not tested:

- an interactive terminal session, including the prompt shown for an `ask` decision;
- the effect of `CLAUDE_CODE_SUBAGENT_MODEL` on an agent without a `model` field;
- macOS and Linux;
- any speed, quality or cost comparison with a single agent.

A `/model` or `--model` choice, effort overrides, local or managed settings can change the result ([section 3](GUIDE.md#3-setup)).

## Contents

- [GUIDE.md](GUIDE.md) / [GUIDE.tr.md](GUIDE.tr.md): the guide in English and Turkish
- [starter/CLAUDE.md](starter/CLAUDE.md), [starter/CLAUDE.tr.md](starter/CLAUDE.tr.md): short project memory templates
- [starter/settings.json](starter/settings.json): model, effort, permissions, hook
- [starter/agents/](starter/agents/): `Explore`, `implementer`, `reviewer`
- [starter/hooks/guard.mjs](starter/hooks/guard.mjs): guard for a few destructive commands, not a security boundary
- [starter/check-subagent-model.mjs](starter/check-subagent-model.mjs): which model and effort each subagent used
- [starter/SPEC.md](starter/SPEC.md), [starter/SPEC.tr.md](starter/SPEC.tr.md): task templates

## Credits

Ideas, not text, from [avenoxai/opus-sonnet-5-6-rehber](https://github.com/avenoxai/opus-sonnet-5-6-rehber), [0xdierich/opus-sonnet-playbook](https://github.com/0xdierich/opus-sonnet-playbook), [51bodila/CLAUDE.md-for-Opus-Sonnet-5.6](https://github.com/51bodila/CLAUDE.md-for-Opus-Sonnet-5.6), [obra/superpowers](https://github.com/obra/superpowers) and [kiteretsu903/codex-please-stop-overdefending](https://github.com/kiteretsu903/codex-please-stop-overdefending). Facts come from Anthropic's documentation, linked where used. This is not an Anthropic project.

This guide was prepared with AI assistance.

## Paid companion

[Claude Code Audit](https://tools.webboss.com.tr/tools/claude-code-audit) is a separate paid product. Load your CLAUDE.md, settings.json, subagents and skills. See conflicting rules, dead paths, broad permissions and token cost line by line. Sales are not open yet. This repository stays free under the MIT license.

## License

[MIT](LICENSE)
