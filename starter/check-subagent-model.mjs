// Prints which model and effort each subagent of a Claude Code session really used.
// Reads an undocumented transcript format that can change in any release. Prints no message content.
// Usage: node check-subagent-model.mjs [--here | path-to-a-session-"subagents"-folder]
// --here: newest session of the project you run it from; falls back to the newest of all, and says so.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";

const isAgentLog = (name) => /^agent-.*\.jsonl$/.test(name);
const list = (dir) => (existsSync(dir) && statSync(dir).isDirectory() ? readdirSync(dir) : []);

const root = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "projects");
const written = (dir) => Math.max(0, ...list(dir).filter(isAgentLog).map((f) => statSync(join(dir, f)).mtimeMs));

function newestSubagentsDir(projects) {
  let best, bestTime = 0;
  for (const project of projects) {
    for (const session of list(join(root, project))) {
      const dir = join(root, project, session, "subagents");
      const time = written(dir);
      if (time > bestTime) [best, bestTime] = [dir, time];
    }
  }
  return best;
}

const here = process.argv[2] === "--here";
let dir = here ? undefined : process.argv[2];
// The folder name is the working directory with other characters turned into "-".
if (here) dir = newestSubagentsDir([process.cwd().replace(/[^a-zA-Z0-9]/g, "-")]);
if (here && !dir) console.log("No subagent session for this project folder; showing the newest of all projects.");
dir ||= newestSubagentsDir(list(root));
const files = dir ? list(dir).filter(isAgentLog) : [];
if (!files.length) {
  console.error("No subagent transcripts found. Run a task that starts a subagent first.");
  process.exit(1);
}

console.log(`session ${basename(dirname(dir)).slice(0, 8)}, last written ${new Date(written(dir)).toISOString()}`);
console.log("type\tmodel\teffort\tturns");
for (const file of files) {
  let type = "unknown";
  const seen = new Map(); // one API reply can span several lines, so count message ids
  for (const line of readFileSync(join(dir, file), "utf8").split("\n")) {
    let entry;
    try { entry = JSON.parse(line); } catch { continue; }
    // Only assistant lines: other line types also name the parent model.
    if (entry.type !== "assistant" || !entry.message || entry.message.model === "<synthetic>") continue;
    type = entry.attributionAgent || type;
    seen.set(entry.message.id ?? entry.uuid, `${entry.message.model}\t${entry.effort ?? "-"}`);
  }
  const counts = {};
  for (const key of seen.values()) counts[key] = (counts[key] || 0) + 1;
  for (const [key, turns] of Object.entries(counts)) console.log(`${type}\t${key}\t${turns}`);
}
