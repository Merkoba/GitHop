# GitHop

A fast [Firefox add-on](https://addons.mozilla.org/en-US/firefox/addon/githop/) for jumping straight to GitHub (or GitLab, or any configured site) pages from your open tabs and browser history.

All data comes locally from Firefox's tabs and history APIs — GitHop makes **zero network requests**.

![GitHop popup](https://i.imgur.com/jlnofQx.jpg)

## Features

- **Instant search** across page titles and URLs with multi-word matching.
- **Open tabs & browser history** combined in one deduplicated list, with optional prefix icons (e.g., 🟢 for open tabs) and smart tab focusing.
- **Custom filter buttons** by URL path, page title, recency (`hours`), or URL depth (`level`), combinable with `Shift+Click`.
- **Favorites** stored locally and toggled directly by clicking any item's icon.
- **Dark and light themes** with a responsive single-row / stacked header.
- **Customizable source** — works out of the box with GitHub, and can be pointed at GitLab, Codeberg, Gitea, or any other website via the built-in JSON settings editor.
- **Fast lazy rendering** using `IntersectionObserver` so icons and heavy DOM details are only rendered as items scroll into view.

## Installation

### From Firefox Add-ons

Install directly from [addons.mozilla.org](https://addons.mozilla.org/en-US/firefox/addon/githop/).

### Load Locally for Development

1. Clone this repository.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and select `manifest.json`.

### Tip: Set a Global Shortcut

GitHop registers a browser action command (`_execute_browser_action`). You can bind a keyboard shortcut to open the popup from anywhere via **about:addons → Gear icon → Manage Extension Shortcuts → GitHop**.

## Usage

Type immediately after opening the popup to filter results — space-separated words must all match across an item's title or URL.

| Action | Behavior |
| --- | --- |
| **Click** / `Enter` | Open the selected item (focuses it if already open and `focus_tab` is enabled, otherwise opens in current or new tab per `new_tab`). |
| **Middle-click** / `Ctrl+Enter` | Open the item in a new background tab without closing GitHop. |
| `ArrowUp` / `ArrowDown` | Move selection up or down the list. |
| `Tab` | Clear the filter input and deactivate all filter buttons (same as **All**). |
| **Click a button** | Activate only that filter button (click again to deactivate). |
| `Shift+Click` **a button** | Toggle a button without clearing other active buttons. |
| **Mouse wheel** / `<` `>` | Scroll the button bar horizontally when buttons overflow. |
| **Click an item's icon** | Toggle the item as a favorite. |

Active filter buttons are remembered between popup opens.

### Toolbar Buttons

- **All** — Deactivate all filter buttons and clear the search filter.
- **Home** — Open the configured `homepage` in a new tab (middle-click to open in the background).
- **?** — Open the JSON settings editor and view the current GitHop version.

## Filter Buttons

Filter buttons refine the list by URL path, title, visit recency, or path depth.

Multiple buttons can be combined using `Shift+Click` — for example, combining **Tags** (`/tag/`), **Day** (last 24 hours), and **2** (path level 2).

- Multiple **`path`**, **`title`**, or **`hours`** buttons combine with **AND** (an item must satisfy all of them).
- Multiple **`level`** buttons combine with **OR** (e.g., selecting both **1** and **2** matches level 1 or level 2 URLs).

Every custom button can be added, removed, or customized in the settings editor.

## Icons & Favorites

Each item receives a unique [Jdenticon](https://jdenticon.com/) generated from the first path segment of its URL (typically the GitHub user or organization). For example, `bob/repo1` and `bob/repo2` share the same icon so repositories from the same owner are easy to recognize at a glance. Root homepage URLs use the hostname.

Icons are generated lazily via `IntersectionObserver` only when items enter the viewport, keeping popup startup fast even with large histories.

Clicking an item's icon toggles it as a **Favorite**, making it appear under the **Favorites** button and adding a colored ring around its icon (gold in dark theme, purple in light theme):

![GitHop favorites](https://i.imgur.com/OQnZUAQ.jpg)

## Responsive Header

When all buttons fit comfortably next to the search box, the top bar displays in a single row; otherwise it stacks cleanly into two rows:

![GitHop responsive single row](https://i.imgur.com/hP0PVBN.jpg)

## Settings

Click the **?** button to open the built-in Ace JSON settings editor. From here you can press **Save** (`Ctrl+S`), **Cancel**, **Defaults** (click twice to confirm), or **Help** to view the inline reference.

Settings are validated before saving. Minor JSON syntax issues (such as trailing commas) are automatically repaired when possible; unrecoverable errors are displayed in an inline banner above the editor.

![GitHop settings editor](https://i.imgur.com/40uN0Ad.jpg)

### Reference

| Setting | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `string` | `"dark"` | Color theme: `"dark"` or `"light"`. |
| `homepage` | `string` | `"https://github.com"` | Root URL used to match open tabs and history entries, and opened by the **Home** button. |
| `max_results` | `integer` | `1000` | Maximum number of history entries to fetch (must be `>= 1`). Displayed count may be lower after deduplication and filtering. |
| `history_months` | `number` | `12` | How many months back to search history. Set to `0` for no time limit. |
| `text_mode` | `string` | `"title"` | Text shown on each item: `"title"` or `"url"`. The opposite value is shown on hover as a tooltip. |
| `max_text_length` | `integer` | `250` | Maximum number of characters displayed per item (must be `>= 1`). |
| `max_favorites` | `integer` | `200` | Maximum number of saved favorites. Favorites only appear if they exist in your current tabs/history. Set to `0` to disable Favorites altogether. |
| `show_tabs` | `boolean` | `true` | Include matching open tabs from the current window in the list. |
| `show_history` | `boolean` | `true` | Include matching browser history entries in the list. |
| `tab_icon` | `string` | `"🟢"` | Optional prefix shown before open tab items. Set to `""` to disable. |
| `history_icon` | `string` | `""` | Optional prefix shown before history items. |
| `new_tab` | `boolean` | `false` | When `true`, opens items in a new tab instead of navigating the current tab. |
| `focus_tab` | `boolean` | `true` | When `true`, clicking an item that is already open in a tab focuses that tab instead of opening a duplicate. |
| `buttons` | `array` | *(see below)* | List of custom filter button objects. |

### Custom Button Modes

Each object in `buttons` requires a `name` and can combine any of the following rules:

- **`path`** (`string`) — Matches URLs containing this substring (case-insensitive), e.g. `"/commit/"` or `"/blender/"`.
- **`title`** (`string`) — Matches page titles containing this substring (case-insensitive).
- **`hours`** (`number`) — Matches items visited within the last `N` hours (e.g., `24` matches items visited in the past 24 hours).
- **`level`** (`integer`) — Matches URLs with an exact number of path segments:
  - `0` → `https://github.com`
  - `1` → `https://github.com/user`
  - `2` → `https://github.com/user/repo`
  - `3` → `https://github.com/user/repo/issues`
- **`tooltip`** (`string`, optional) — Custom hover tooltip text. If omitted, a tooltip is generated automatically from the button's rules.

Modes can be combined inside a single button:

```json
{
  "name": "Recent Repos",
  "hours": 24,
  "level": 2
}
```

### Default Configuration

```json
{
  "theme": "dark",
  "homepage": "https://github.com",
  "max_results": 1000,
  "history_months": 12,
  "text_mode": "title",
  "max_text_length": 250,
  "max_favorites": 200,
  "show_tabs": true,
  "show_history": true,
  "tab_icon": "🟢",
  "history_icon": "",
  "new_tab": false,
  "focus_tab": true,
  "buttons": [
    {"name": "Commits", "path": "/commit/"},
    {"name": "Issues", "path": "/issues/"},
    {"name": "Discussions", "path": "/discussions/"},
    {"name": "Pulls", "path": "/pull/"},
    {"name": "Tags", "path": "/tag/"},
    {"name": "Day", "hours": 24},
    {"name": "1", "level": 1},
    {"name": "2", "level": 2}
  ]
}
```

### Example: Using GitHop with GitLab

GitHop can easily be adapted to another forge or website by changing `homepage` and `buttons`:

```json
{
  "homepage": "https://gitlab.com",
  "buttons": [
    {"name": "Commits", "path": "/-/commit/"},
    {"name": "Issues", "path": "/-/issues/"},
    {"name": "MRs", "path": "/-/merge_requests/"},
    {"name": "Tags", "path": "/-/tags/"},
    {"name": "Day", "hours": 24},
    {"name": "2", "level": 2}
  ]
}
```

## License

[GPL-3.0](LICENSE)
