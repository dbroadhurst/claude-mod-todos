# todos — a Claude Code mod

A pane beside the chat that summarises the remaining todos, two lines each, so the list is easy to scroll:

```
3 to do · 1 deferred

1. Play-test Harbour Lights [hl-playtest]
You, before Wed 14 Oct (first screenshot session)
[ Do ]  Chat  Defer  Delete  more
```

- **Do** marks it in progress (▶) and tells Claude to start it now.
- **Done**, in place of Do on a todo that is yours to do, marks it finished.
- **Chat** puts `Re [id] <title>: ` in your prompt box so you can talk it through.
- **Defer** moves it to a folded `▸ Deferred (n)` list, where you can restore or delete it.
- **Delete** removes it.
- **more** opens the full summary and any detail in place.
- Finished todos fold into `▸ Done (n)`.

Claude keeps the list itself: the mod gives it three tools (`add`, `done`, `list`) and a short instruction to add work that remains and mark it done when finished.

The list is kept per project and survives restarts. The pane opens by itself when something is left; `/todos` shows or hides it.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install todos --marketplace dbroadhurst/claude-mod-todos
```

Answer `y` to add the marketplace, then choose a scope. To turn it on for one project only, add this to the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "claude-mod-todos": { "source": { "source": "github", "repo": "dbroadhurst/claude-mod-todos" } }
  },
  "enabledPlugins": { "todos@claude-mod-todos": true }
}
```

## Where the pane shows

In the fullscreen layout with a terminal at least 110 columns wide, the pane docks beside the transcript (144 columns when it opens by itself). Narrower, or on the main-screen layout, it sits above the prompt.

## Notes

- Built on Claude Code's function-hooks plugin API (Claude Code 2.1.294), which is early access and may change between releases.
- Develop from a clone with `claude --plugin-dir <path>`; check with `claude plugin validate .` and `claude plugin test .`.
- Pairs with [approvals](https://github.com/dbroadhurst/claude-mod-approvals), a pane for the decisions Claude needs from you.

MIT licensed.
