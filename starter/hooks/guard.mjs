// PreToolUse guard for Bash and PowerShell. A tripwire for common mistakes, not a security boundary:
// the real protection against a force push is branch protection on the remote.
// Self-check: node guard.mjs --self-test
// Not seen: commands inside another string or program (bash -c "...", pwsh -c, scripts, git aliases),
// variables that hold a command or flag, options given to sudo, env, time or xargs, cmd.exe syntax.
// Unusual quoting can cause a miss or a false alarm.

// Split a command line into simple commands made of unquoted words. "suspects" is text that may or may
// not run (heredoc bodies): a hit there only asks.
function split(text, shell) {
  const bash = shell !== "PowerShell", escape = bash ? "\\" : "`";
  const commands = [], suspects = [];

  // Reads from i up to the closing ")" or backtick of a command substitution; returns its position.
  function scan(i, end) {
    let command = [], word = null, quote = "", depth = 0, heredocs = [];
    const endWord = () => { if (word !== null) command.push(word); word = null; };
    const endCommand = () => { endWord(); commands.push(command); command = []; };
    for (; i < text.length; i++) {
      const c = text[i];
      if (c === escape && quote !== "'") {
        if (text.startsWith("\r\n", i + 1)) i += 2; // line continuation
        else if (text[++i] !== "\n") word = (word ?? "") + (text[i] ?? "");
      } else if (quote !== "'" && c === "$" && text[i + 1] === "(" && quote) i = scan(i + 2, ")");
      else if (quote === '"' && bash && c === "`") i = scan(i + 1, "`");
      else if (quote) {
        if (c === quote) quote = "";
        else word += c;
      } else if (c === end && !depth) break;
      else if (c === '"' || c === "'") {
        quote = c;
        word ??= "";
      } else if (c === "$" && text[i + 1] === "'") continue; // $'...'
      else if (c === "#" && word === null) {
        while (i + 1 < text.length && text[i + 1] !== "\n") i++;
      } else if (bash && text.startsWith("<<<", i)) {
        endWord();
        command.push("<<<");
        i += 2;
      } else if (bash && text.startsWith("<<", i)) {
        const open = /<<-?[ \t]*\\?(['"]?)([\w.-]+)\1/y;
        open.lastIndex = i;
        const found = open.exec(text);
        if (!found) { word = (word ?? "") + c; continue; }
        heredocs.push({ quoted: /['"\\]/.test(found[0]), delimiter: found[2], owner: command });
        endWord();
        i = open.lastIndex - 1;
      } else if (/[;|\n(){}]/.test(c) || (bash && c === "`") || (c === "&" && text[i - 1] !== ">" && text[i + 1] !== ">")) {
        if (c === "(") depth++;
        if (c === ")") depth--;
        if (c === "|" && text[i - 1] !== "|" && text[i + 1] !== "|") command.piped = true;
        endCommand();
        if (c !== "\n") continue;
        for (const { quoted, delimiter, owner } of heredocs) {
          const close = new RegExp(`^[ \\t]*${delimiter.replaceAll(".", "\\.")}(?![^\\s)\`])`, "gm");
          close.lastIndex = i + 1;
          const found = close.exec(text);
          if (!found) break; // no terminator: keep reading it as commands
          const body = text.slice(i + 1, found.index);
          // git and cat only store the text, unless it is piped on or an unquoted body substitutes commands.
          const stored = !owner.piped && /^(git|cat)$/.test(owner[0] ?? "") && (quoted || !/\$\(|`/.test(body));
          if (!stored) suspects.push(body);
          i = close.lastIndex - 1;
        }
        heredocs = [];
      } else if (/\s/.test(c)) endWord();
      else word = (word ?? "") + c;
    }
    endCommand();
    return i;
  }

  scan(0);
  return { commands, suspects };
}

const name = (word) => word.split(/[\\/]/).at(-1).toLowerCase().replace(/\.exe$/, "");
const short = (args, letter) => args.some((a) => /^-[a-zA-Z]+$/.test(a) && a.includes(letter));
// PowerShell accepts any unambiguous start of a parameter name, and -Name:value.
const param = (args, full, min) => args.some((a) => {
  const p = a.toLowerCase().split(":")[0];
  return p.length >= min && full.startsWith(p);
});

// git and GNU rm accept the start of a long option.
const long = (args, full, min) => args.some((a) => a.length >= min && full.startsWith(a));

function git(args) {
  let i = 0;
  while (args[i]?.startsWith("-")) i += /^(-C|-c|--git-dir|--work-tree|--namespace|--config-env)$/.test(args[i]) ? 2 : 1;
  // "--exec-path /x" is not a form of git: bare --exec-path prints the path and runs nothing.
  const sub = args[i], rest = args.slice(i + 1);
  if (sub === "push") {
    if (long(rest, "--force", 5) || long(rest, "--mirror", 4) || short(rest, "f") || rest.some((a) => a.startsWith("+")))
      return ["deny", "Force push is blocked. Use --force-with-lease and ask first."];
    if (long(rest, "--delete", 5) || short(rest, "d") || rest.some((a) => /^:./.test(a)))
      return ["ask", "This deletes a remote branch."];
  }
  if ((sub === "reset" && long(rest, "--hard", 4)) || (sub === "clean" && (long(rest, "--force", 4) || short(rest, "f"))))
    return ["ask", "This discards uncommitted work."];
}

function remove(command, args, shell) {
  const recursiveForce = shell === "PowerShell"
    ? /^(remove-item|rm|ri|del|rd|rmdir|erase)$/.test(command) && param(args, "-recurse", 2) && param(args, "-force", 3)
    : command === "rm" && (long(args, "--recursive", 3) || short(args, "r") || short(args, "R"))
      && (long(args, "--force", 3) || short(args, "f"));
  if (recursiveForce) return ["ask", "Recursive forced delete."];
}

function check(line, shell = "Bash") {
  const { commands, suspects } = split(line, shell);
  let ask;
  for (const words of commands) {
    const here = words.indexOf("<<<");
    if (here >= 0) suspects.push(words[here + 1] ?? "");
    let i = 0;
    while (/^(sudo|env|command|nohup|xargs|exec|time|then|do|else|elif|if|while|until|!)$|^\w+=/.test(words[i] ?? "")) i++;
    if (i >= words.length) continue;
    const command = name(words[i]), args = words.slice(i + 1);
    const hit = command === "git" ? git(args) : remove(command, args, shell);
    if (hit?.[0] === "deny") return hit;
    ask ??= hit;
  }
  for (const text of suspects) {
    const hit = check(text, shell);
    if (hit) ask ??= ["ask", `Text that may be run looks destructive. ${hit[1]}`];
  }
  return ask;
}

if (process.argv.includes("--self-test")) {
  const { deepStrictEqual } = await import("node:assert");
  const cases = {
    Bash: {
      deny: ["git push --force origin main", "git push -f", 'git push "--force"', "git push 2>&1 --force",
        "git push origin +main", "git -C repo push --force", "cd x && git push -f",
        'echo "<<EOF"\ngit push --force\nEOF', "cat <<<x\ngit push --force\nx", "git push --forc", "git push --mirror",
        "if true; then git push --force; fi", "! git push --force", "time git push --force", "exec git push -f",
        'echo "$(git push --force)"', "echo `git push --force`", 'echo "`git push -f`"', "git push $'--force'",
        "git --config-env a=b push -f", "git push \\\r\n --force"],
      ask: ["git reset --hard HEAD~1", "git clean -fd", "git clean --force -d", "rm -rf build", "rm -r -f build",
        "rm --recursive --force build", "sudo rm -fR build",
        "rm --recursive --forc x", "git reset --har", "git push origin --delete main", "git push origin :main",
        "bash <<'EOF'\ngit push -f\nEOF", "cat <<'EOF' | bash\ngit push -f\nEOF", "cat <<EOF\n$(git push -f)\nEOF", 'bash <<<"git push -f"'],
      pass: ["npm test", "git push --force-with-lease", "git push origin fix-ui", "git push --follow-tags",
        'git commit -m "explain push -f flag"', 'git commit -m "say \\"rm -rf\\" is risky"', "git rm -r --cached dist",
        "git commit -F - <<'EOF'\ngit push --force is blocked\nEOF", "rm -f file.txt", "npm test # git push -f",
        "git push --force-if-includes --force-with-lease", "git push origin main:main", "git --exec-path /x push --force",
        'git commit -m "$(cat <<\'EOF\'\n1) git push --force is "blocked"\nEOF\n)"', "echo '$(git push -f)'"],
    },
    PowerShell: {
      deny: ["git push --force", 'git push "-f"',
        "git push `\r\n --force"],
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
