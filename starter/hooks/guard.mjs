// PreToolUse guard for Bash and PowerShell. A tripwire for common mistakes, not a security boundary.
// Self-check: node guard.mjs --self-test
// Not seen: commands inside another string or program (bash -c "...", pwsh -c, scripts, git aliases),
// variables that hold a flag, options given to sudo or env, cmd.exe syntax. Unusual quoting can cause a miss or a false alarm.

// Split a command line into simple commands made of unquoted words.
function split(line, shell) {
  const escape = shell === "PowerShell" ? "`" : "\\";
  const commands = [[]];
  let word = null, quote = "";
  const endWord = () => { if (word !== null) commands.at(-1).push(word); word = null; };
  const text = line.replace(/<<-?[ \t]*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2(?![^\s)])/g, "$3"); // drop heredoc bodies
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === escape && quote !== "'") {
      const next = text[++i] ?? "";
      if (next !== "\n") word = (word ?? "") + next;
    } else if (quote) {
      if (c === quote) quote = "";
      else word += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      word ??= "";
    } else if (c === "#" && word === null) {
      while (i + 1 < text.length && text[i + 1] !== "\n") i++;
    } else if (/[;|\n(){}]/.test(c) || (c === "&" && text[i - 1] !== ">" && text[i + 1] !== ">")) {
      endWord();
      commands.push([]);
    } else if (/\s/.test(c)) endWord();
    else word = (word ?? "") + c;
  }
  endWord();
  return commands;
}

const name = (word) => word.split(/[\\/]/).at(-1).toLowerCase().replace(/\.exe$/, "");
const short = (args, letter) => args.some((a) => /^-[a-zA-Z]+$/.test(a) && a.includes(letter));
// PowerShell accepts any unambiguous start of a parameter name, and -Name:value.
const param = (args, full, min) => args.some((a) => {
  const p = a.toLowerCase().split(":")[0];
  return p.length >= min && full.startsWith(p);
});

function git(args) {
  let i = 0;
  while (args[i]?.startsWith("-")) i += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(args[i]) ? 2 : 1;
  const sub = args[i], rest = args.slice(i + 1);
  if (sub === "push" && (rest.includes("--force") || short(rest, "f") || rest.some((a) => a.startsWith("+"))))
    return ["deny", "Force push is blocked. Use --force-with-lease and ask first."];
  if ((sub === "reset" && rest.includes("--hard")) || (sub === "clean" && (rest.includes("--force") || short(rest, "f"))))
    return ["ask", "This discards uncommitted work."];
}

function remove(command, args, shell) {
  const recursiveForce = shell === "PowerShell"
    ? /^(remove-item|rm|ri|del|rd|rmdir|erase)$/.test(command) && param(args, "-recurse", 2) && param(args, "-force", 3)
    : command === "rm" && (args.includes("--recursive") || short(args, "r") || short(args, "R"))
      && (args.includes("--force") || short(args, "f"));
  if (recursiveForce) return ["ask", "Recursive forced delete."];
}

function check(line, shell = "Bash") {
  let ask;
  for (const words of split(line, shell)) {
    let i = 0;
    while (/^(sudo|env|command|nohup|xargs)$|^\w+=/.test(words[i] ?? "")) i++;
    if (i >= words.length) continue;
    const command = name(words[i]), args = words.slice(i + 1);
    const hit = command === "git" ? git(args) : remove(command, args, shell);
    if (hit?.[0] === "deny") return hit;
    ask ??= hit;
  }
  return ask;
}

if (process.argv.includes("--self-test")) {
  const { deepStrictEqual } = await import("node:assert");
  const cases = {
    Bash: {
      deny: ["git push --force origin main", "git push -f", 'git push "--force"', "git push 2>&1 --force",
        "git push origin +main", "git -C repo push --force", "cd x && git push -f"],
      ask: ["git reset --hard HEAD~1", "git clean -fd", "git clean --force -d", "rm -rf build", "rm -r -f build",
        "rm --recursive --force build", "sudo rm -fR build"],
      pass: ["npm test", "git push --force-with-lease", "git push origin fix-ui", "git push --follow-tags",
        'git commit -m "explain push -f flag"', 'git commit -m "say \\"rm -rf\\" is risky"', "git rm -r --cached dist",
        "git commit -F - <<'EOF'\ngit push --force is blocked\nEOF", "rm -f file.txt", "npm test # git push -f"],
    },
    PowerShell: {
      deny: ["git push --force", 'git push "-f"'],
      ask: ["Remove-Item -Recurse -Force build", "ri -r -fo build", "del build -Recurse -Force", "rd -rec -for build",
        "erase -fo -r build", "rm -r -force build", "rmdir -Force:$true -Recurse build"],
      pass: ["rm -Force file.txt", "Remove-Item -Force file.txt", "Remove-Item -Recurse build", 'git commit -m "use rm -r -fo"'],
    },
  };
  const wrong = [];
  for (const [tool, groups] of Object.entries(cases))
    for (const [want, commands] of Object.entries(groups))
      for (const c of commands) {
        const got = check(c, tool)?.[0] ?? "pass";
        if (got !== want) wrong.push(`${tool} want ${want} got ${got}: ${c}`);
      }
  deepStrictEqual(wrong, []);
  console.log("ok", Object.values(cases).flatMap((g) => Object.values(g).flat()).length, "cases");
} else {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  let command, shell;
  try {
    const input = JSON.parse(raw);
    command = String(input.tool_input?.command ?? "");
    shell = input.tool_name;
  } catch {
    console.error("guard: could not read hook input");
    process.exit(2); // fail closed
  }
  const hit = check(command, shell);
  if (hit) {
    console.log(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: hit[0],
        permissionDecisionReason: hit[1],
      },
    }));
  }
}
