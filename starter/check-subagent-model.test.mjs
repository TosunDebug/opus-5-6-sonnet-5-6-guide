import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check-subagent-model.mjs', import.meta.url));

test('synthetic transcript counts distinct replies and does not print message text', () => {
  const root = mkdtempSync(join(tmpdir(), 'claude-guide-test-'));
  try {
    const subagents = join(root, 'session', 'subagents');
    mkdirSync(subagents, { recursive: true });
    const rows = [
      { type: 'user', message: { model: 'parent', content: 'SECRET' } },
      { type: 'assistant', attributionAgent: 'reviewer', effort: 'high', message: { id: 'a', model: 'claude-sonnet-5-6', content: 'SECRET' } },
      { type: 'assistant', attributionAgent: 'reviewer', effort: 'high', message: { id: 'a', model: 'claude-sonnet-5-6', content: 'SECRET' } },
      { type: 'assistant', attributionAgent: 'reviewer', effort: 'high', message: { id: 'b', model: 'claude-sonnet-5-6' } },
      { type: 'assistant', message: { id: 'c', model: '<synthetic>' } },
    ];
    writeFileSync(join(subagents, 'agent-fixture.jsonl'), rows.map(JSON.stringify).join('\n') + '\n{broken');
    const r = spawnSync(process.execPath, [script, subagents], { encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: root } });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /reviewer\s+claude-sonnet-5-6\s+high\s+2/);
    assert.doesNotMatch(r.stdout, /SECRET|parent|synthetic/);
    const empty = join(root, 'empty'); mkdirSync(empty);
    const missing = spawnSync(process.execPath, [script, empty], { encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: root } });
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /No subagent transcripts/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
