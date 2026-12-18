# Opera Add-ons listing: NesTab

Upload at https://addons.opera.com/developer/upload/ (sign in with an Opera account first).

## Package
`dist/NesTab-v1.3.2.zip` (build it with `scripts/package.sh`). Plain, unminified JavaScript, no third-party code.

## Name
NesTab

## Category
Productivity

## Summary (one sentence)
Save your open tabs as named sessions, close them to free up memory, and restore them with one click.

## Description
NesTab is a small tab session manager for people who keep too many tabs open.

Click the NesTab button in the toolbar and choose Save Session. Give the session a name (or leave it blank to use the date and time), tick the tabs you want to keep, and press Save & Close Selected. Those tabs close and the session appears in the list, with its date, tab count and site icons.

Later, open NesTab and press Restore to reopen every tab in the session. You can also:
- Edit a session: rename it, remove tabs, or add tabs that are open right now
- Close every open tab that matches a session
- Export all sessions to a JSON file and import them on another computer
- Close all tabs in the window in one go

Every action that closes tabs or deletes a session asks for confirmation first.

Privacy: sessions are stored only in your browser. NesTab makes no network requests and sends nothing anywhere. Site icons come from the browser's own icon cache.

NesTab is free and open source under the MIT license: https://github.com/bharathselvas/NesTab

## Permissions (for the reviewer)
- `tabs`: reads the URL and title of open tabs so they can be saved, and opens, focuses and closes tabs when a session is restored or closed.
- `favicon`: shows site icons from the browser's local icon cache, so no icon is downloaded from the internet.

No background script, no content scripts, no host permissions. Data is kept in the extension's own `localStorage`.

## Screenshots (800 x 600, white background)
1. `sessions.png`: the list of saved sessions
2. `save.png`: choosing which tabs to save
3. `edit.png`: editing a session

## Support page
https://github.com/bharathselvas/NesTab/issues

## License / distribution
Choose "Opera hosting". Source license: MIT.
