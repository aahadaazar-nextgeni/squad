# Squad

A Claude Code mod that shows your main thread and its subagents as a squad of pixel heroes, live beside the chat. See who is on a mission, what each one is doing right now, and who is waiting on you, without opening each agent by hand.

![Squad running in Claude Code: each subagent as a pixel hero with its task, current tool and time](assets/squad.gif)

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install squad --marketplace aahadaazar-nextgeni/squad
```

Answer `y` to add the marketplace, then press Enter to pick the user scope. The mod is active straight away.

From a shell:

```
claude plugin install squad --marketplace aahadaazar-nextgeni/squad
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `aahadaazar-nextgeni/squad`, then Add plugin.

## Use

- The pane opens by itself when the first subagent starts. Type `/squad` to open it any time.
- The row above the prompt has a **▸ Squad** switch and a count: `2 on mission · 1 needs you`.
- Click a hero's name for its card: the task, the brief, its last few actions and, once back, its report.
- You get a toast when a subagent waits on a permission prompt, or has been quiet for 5 minutes.

## The heroes

Each subagent type gets its own hero.

| Agent | Hero |
| --- | --- |
| Main thread, fork | Commander |
| Explore | Scout |
| Plan | Strategist |
| general-purpose | Vanguard |
| any type with "review" in its name | Sentinel |
| web-fetch | Courier |
| claude-code-guide | Sage |
| anything else | Brawler |

The sprites are 16×16 grids in [hooks/sprites.ts](hooks/sprites.ts). Draw your own and send a pull request.

## Develop

Built on Claude Code 2.1.332.

```
claude --plugin-dir .          # run it from this folder
claude plugin validate .       # check the manifest and hooks
claude plugin test .           # run the tests in tests/
```

## License

MIT
