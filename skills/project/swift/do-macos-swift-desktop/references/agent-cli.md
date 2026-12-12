# Agent CLI: a command line and MCP server for the running app

An agent CLI lets agents and scripts do everything a person can do in the window: list, add, change, search, and act. The app binary is the CLI. Each command travels to the running app over a private Unix socket, runs there through the same model functions the buttons call, and the window updates live. Use this when an agent should drive the app, or when the user asks for a CLI, an MCP server, or automation.

## Table of contents

- [Ways in](#ways-in)
- [The app is the only writer](#the-app-is-the-only-writer)
- [Command classes](#command-classes)
- [Output, errors, and exit codes](#output-errors-and-exit-codes)
- [Identifying records](#identifying-records)
- [Socket server sketch](#socket-server-sketch)
- [Command sketch](#command-sketch)
- [MCP stdio mode](#mcp-stdio-mode)
- [Isolated test store](#isolated-test-store)
- [Teaching agents](#teaching-agents)
- [Check script](#check-script)
- [References](#references)

## Ways in

| Way in | Who uses it | Ship it |
| --- | --- | --- |
| CLI | Claude Code, Codex, scripts, people in Terminal | Always. Agents learn it from `--help`, and it costs no context until used |
| MCP (`tasks mcp`) | Claude Desktop and clients with no shell | Optional. The same commands, one tool each |
| App Intents | Siri, Spotlight, Shortcuts | Separate work. Agents cannot call them. See `system-integration.md` |

The app binary is both. `main()` runs a command when one follows the binary's name, and opens the app otherwise. One build, one version, one install.

```swift
@main
enum Main {
    static func main() {
        if let code = AgentCLI.runIfRequested() { exit(code) }
        MyApp.main()
    }
}
```

Name commands `<noun> <verb>`, lowercase, with the same verbs everywhere: `list`, `show`, `add`, `update`, `delete`, `open`. One command per thing a person does. Merge steps an agent would always chain, so "find and open" is one `open`. Option names say what they hold (`--title`, `--due`), never a single letter. Every option has a flag. Never prompt: an agent cannot answer.

Always ship `status` (running, open page, selection, counts) and `open <page>`, so an agent can see and steer the window.

## The app is the only writer

The CLI sends one JSON line to the socket and reads one JSON line back. Commands run inside the app, on the main actor, through the same model functions the window's buttons call. Never copy logic. Validation, side effects, and Undo then live in one place, and the window shows the change at once.

The CLI never opens the store itself. Two processes writing one SwiftData store skip the app's checks, can migrate it with the wrong schema, and the window never sees the change. An XPC service is the wrong shape too: Apple's guidance is that apps use XPC services, they do not provide them to command-line tools. AppleScript and URL schemes are poor main channels: URL schemes return no result, and Apple Events raise Automation prompts.

Plain files and SQLite are a different case. A single-writer SQLite store with WAL can be read, and sometimes written, from outside the app. That decision belongs to the persistence layer, so see `persistence.md` before choosing it. Even then, prefer the socket when the window must reflect the change immediately.

When the app is not running, the CLI opens it in the background (`open -g`) and waits up to 10 seconds. `--no-launch` fails with exit 4 instead.

## Command classes

Mark every command. MCP clients read the marks and can skip the approval prompt for read-only tools.

| Class | Examples | Behavior |
| --- | --- | --- |
| Read | `items list`, `items show`, `status` | Safe any time. Mark `readOnly` |
| Write | `items add`, `items update`, `open` | Changes data. Must be undoable |
| Destructive | `items delete`, `mail send` | Dry-run by default. Changes nothing until `--yes` |

A destructive command without `--yes` returns what it would do plus the hint `add --yes`. Sending anything off the Mac (mail, messages, posts) is two commands: `draft` returns an id and a preview, then `send <id> --yes`. Prefer the Trash and Undo over hard deletes, and call the same code the window calls so Edit > Undo can bring it back. Make writes idempotent where it is cheap: completing an already-done task returns `"changed": false`, not an error. Never print secrets (tokens, passwords) in results or errors.

## Output, errors, and exit codes

Without `--json`, print short plain lines, one per item. With `--json`, print exactly one JSON object on stdout and nothing else. Notes and progress go to stderr.

Results hold what an agent needs next: ids, titles, states, dates in ISO 8601. Not the whole model. Lists default to 50 items and return `total`. When more exist, return `nextOffset`; the agent passes it back as `--offset`.

`help` lists every command. `help <command>` shows its params and an example. `help --json` returns every command as a JSON schema, which scripts and the MCP server both read.

| Exit | Code | Meaning |
| --- | --- | --- |
| 0 | | OK |
| 1 | `invalid`, `error` | The command ran and failed |
| 2 | `usage` | Unknown command or option, missing or bad value |
| 3 | `not_found` | No such id or page |
| 4 | `app_unavailable` | The app is not running and could not start |

With `--json`, an error is `{"ok":false,"error":{"code":"...","message":"..."}}` on stdout. Without it, `<cli>: message` goes to stderr. A message says what to do next: `no item with id 3f2a. Run "tasks items list"`. Add a code only when an agent should act differently on it (`stale`, `busy`), and keep the list short and in `help`.

## Identifying records

Every model an agent touches gets a stable `var id: UUID = UUID()`. Commands print the first 8 hex characters (lowercase, dashes removed) and accept any unique prefix. If several records share the prefix, say so and ask for more characters. Never print a `persistentModelID`: it changes on the first save and is not a stable external identifier. See `persistence.md`.

## Socket server sketch

The socket lives at `~/Library/Application Support/<App>/agent.sock`, mode `0600`, so only this Mac user can connect. `APP_STORE` moves the store and the socket (`<store>.sock`). `APP_AGENT_SOCKET` moves the socket alone. A `sockaddr_un` path must stay under 104 bytes, so keep test stores in `/tmp`.

The app listens. Each accepted connection is one request and one reply, and the handler runs on the main actor.

```swift
import Darwin
import Foundation

nonisolated enum AgentSocket {
    static var path: String {
        let env = ProcessInfo.processInfo.environment
        if let path = env["APP_AGENT_SOCKET"], !path.isEmpty { return path }
        if let store = env["APP_STORE"], !store.isEmpty { return store + ".sock" }
        let dir = URL.applicationSupportDirectory.appending(path: "MyApp", directoryHint: .isDirectory)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appending(path: "agent.sock").path
    }

    /// `handle` runs on the main actor and turns one request into one reply.
    static func listen(handle: @escaping @MainActor @Sendable (Data) -> Data) {
        let path = self.path
        unlink(path)
        let server = socket(AF_UNIX, SOCK_STREAM, 0)
        guard server >= 0, var address = try? address(path) else { return }
        let bound = withUnsafePointer(to: &address) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                bind(server, $0, socklen_t(MemoryLayout<sockaddr_un>.size))
            }
        }
        guard bound == 0, Darwin.listen(server, 16) == 0 else { close(server); return }
        chmod(path, 0o600)
        Thread.detachNewThread {
            while true {
                let client = accept(server, nil, nil)
                guard client >= 0 else { continue }
                Thread.detachNewThread {
                    let request = readLine(client)
                    let reply = DispatchQueue.main.sync { MainActor.assumeIsolated { handle(request) } }
                    write(client, reply + Data("\n".utf8))
                    close(client)
                }
            }
        }
    }
}
```

Start it once, from the main view's `.task`, and point `handle` at the router. The CLI side connects, sends `{"command":"items add","args":{"title":"Milk"}}`, and reads the reply. If nothing is listening and `--no-launch` is absent, it launches the app and retries for 10 seconds.

## Command sketch

One list of commands feeds the CLI, `help`, and the MCP tools. Each `run` receives the app's model and calls the functions the UI calls.

```swift
struct AgentCommand {
    struct Param {
        enum Kind: String { case string, integer, boolean }
        var name: String
        var kind: Kind = .string
        var required = false
        var positional = false   // `items show 3f2a`, no flag
        var help: String
    }

    var name: String             // "items add"
    var summary: String
    var params: [Param] = []
    var example: String
    var readOnly = false
    var destructive = false      // without --yes, report only
    var run: (Args, AppModel) throws -> Any
}

struct AgentError: Error {
    var code: String
    var message: String
    var exit: Int32

    static func usage(_ message: String) -> Self { .init(code: "usage", message: message, exit: 2) }
    static func notFound(_ message: String) -> Self { .init(code: "not_found", message: message, exit: 3) }
    static func invalid(_ message: String) -> Self { .init(code: "invalid", message: message, exit: 1) }
    static func unavailable(_ message: String) -> Self { .init(code: "app_unavailable", message: message, exit: 4) }
}

enum AgentRouter {
    static var model: AppModel?

    static func handle(_ request: Data) -> Data {
        let reply: [String: Any]
        do {
            guard let object = try JSONSerialization.jsonObject(with: request) as? [String: Any],
                  let name = object["command"] as? String,
                  let command = AgentCommands.all.first(where: { $0.name == name })
            else { throw AgentError.usage("unknown command") }
            guard let model else { throw AgentError.unavailable("the app is still starting. Try again") }
            let args = Args(values: object["args"] as? [String: String] ?? [:])
            reply = ["ok": true, "result": try command.run(args, model)]
        } catch let error as AgentError {
            reply = ["ok": false, "error": ["code": error.code, "message": error.message]]
        } catch {
            reply = ["ok": false, "error": ["code": "invalid", "message": error.localizedDescription]]
        }
        return try! JSONSerialization.data(withJSONObject: reply)
    }
}
```

A destructive command checks `args` for `--yes` before it touches anything, and returns `{"deleted":false,"wouldDelete":{...},"hint":"add --yes to delete it"}` when it is absent.

## MCP stdio mode

`tasks mcp` runs a small MCP server over stdin and stdout, JSON-RPC, one message per line. It speaks `initialize`, `ping`, `tools/list`, and `tools/call`, and each tool is one command. Tools are named like the commands with `_` for spaces (`items_add`), carry `readOnlyHint` and `destructiveHint`, and take the same options as the CLI. Build the MCP server only as a thin layer over the command list. Never build it without the CLI: the CLI is what Claude Code and Codex use best.

MCP clients do not read the shell's `PATH`, so register the full path to the binary inside the app:

```bash
claude mcp add --scope user tasks -- ~/Applications/Tasks.app/Contents/MacOS/Tasks mcp
codex mcp add tasks -- ~/Applications/Tasks.app/Contents/MacOS/Tasks mcp
```

For Claude Desktop, add the same command and `"args": ["mcp"]` under `mcpServers` in `~/Library/Application Support/Claude/claude_desktop_config.json`, then restart it. Its logs land in `~/Library/Logs/Claude/mcp-server-<cli>.log`.

## Isolated test store

`APP_STORE=/tmp/x.store` points both the database and the socket (`/tmp/x.store.sock`) somewhere else, so a test run starts its own copy of the app and never touches real data. Keep parsing and result shaping in plain functions, and give each command one test against a test store. Before a release, let a fresh agent session do one real task with only `<cli> help` to go on. If it gets lost, the help text is wrong.

## Teaching agents

Agents learn a CLI from three places: a short skill that says when and how to use it, `<cli> help`, and the errors. Write the skill. The CLI does the rest. Keep it under 60 lines: the rules, the five commands used most, and a pointer to `help`.

Put this in the app repo's `AGENTS.md` (and `CLAUDE.md` where the project uses one):

```markdown
## Driving the app

Drive the app with `tasks`. Changes show in the window at once. If the app is closed, the command opens it in the background.

- Always add `--json`. Exit 0 is ok. Otherwise read `error.code` and `error.message`, and do what the message says.
- Find ids with `tasks items list` or `--search`. An id is 8 characters.
- Destructive commands only report what they would do. Show the user that report and ask before running again with `--yes`.
- To try something without real data, prefix the command with `APP_STORE=/tmp/tasks-test.store`.

Main commands: `tasks status --json`, `tasks items list --json`, `tasks items add --title T --json`, `tasks items update <id> --json`, `tasks open <page>`. Everything else: `tasks help`.
```

| Place | Who sees it |
| --- | --- |
| `AGENTS.md` in the app repo | Agents working on the app's code |
| `~/.claude/skills/<cli>/SKILL.md` | Claude Code in any folder |
| `~/.codex/skills/<cli>/SKILL.md` | Codex |

Copy the same file to each place the user wants, and update all of them when a command changes.

Claude Code asks before each shell command. Allow the read commands for the user, and leave write and destructive commands out so each one needs approval. Ask the user before editing their settings.

```json
{ "permissions": { "allow": ["Bash(tasks status:*)", "Bash(tasks help:*)", "Bash(tasks items list:*)", "Bash(tasks items show:*)"] } }
```

## Check script

A check script proves the CLI against the rules on a throwaway store. Outline:

1. Export `APP_STORE=/tmp/agent-cli-check-$$.store` and `APP_AGENT_SOCKET=$APP_STORE.sock`, so the run never touches real data.
2. `<cli> help` exits 0 and prints the commands.
3. `<cli> help --json` parses as one object, and every command has a summary, an example, and an object schema.
4. An unknown command exits 2. With `--json` it prints `{"error":{"code","message"}}` on stdout.
5. Every read-only command with no required params exits 0 and prints one JSON object.
6. Pipe `initialize`, `notifications/initialized`, and `tools/list` into `<cli> mcp`. Expect one tool per command, each with `readOnlyHint`.
7. Quit only the process that owns the test socket (`lsof -t "$APP_AGENT_SOCKET"`), delete the temp store, and exit 1 if any check failed. Print `PASS agent CLI` when all pass.

Run it after every new command. Then run each write command once by hand with `APP_STORE` set, and look at the window: the change shows without a reload.

## References

- `persistence.md` - when a plain file or SQLite store may be read from outside the app, and why `persistentModelID` is not a stable identifier.
- `system-integration.md` - App Intents, URL schemes, and the permission matrix. Separate from the CLI.
- `testing-and-observability.md` - the in-app self-test and debug bridge the CLI's test store sits next to.
- `architecture-review.md` - model edits as pure values, so the UI, Undo, the CLI, and tests share one entry point.
- Anthropic, "Writing effective tools for AI agents"; clig.dev, "Command Line Interface Guidelines".
- Adapted in part from BAMA (github.com/daveebbelaar/bama, MIT, commit 22dc792).
