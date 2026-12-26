# Project notes

Only what Claude cannot work out from the repository. Replace the [brackets], delete what you do not need.

## Commands
- Install: [command]
- Test one file: [command]
- Full test suite (before calling work done): [command]
- Run the app: [command]

## Done means
- [check that must pass, for example: tests and type check are green]
- Show the command and its output, not only "it works".

## Ask before
- [actions that need a yes: push, release, migration, deleting data]

## Traps
- [a non-obvious thing that has broken before, and why]

## Delegation
- Default: do the work in the main session.
- Delegate only wide searches, noisy output, independent parts, or a fresh review.
- A subagent brief states goal, files in scope, files off limits, done check, and report format.
- Check a subagent's diff and command output yourself before accepting it.
