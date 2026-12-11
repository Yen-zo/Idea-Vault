<p align="center">
  <img src="logo.png" width="120" alt="Idea Vault Logo">
</p>
# Idea Vault

A lightweight, local-first idea organizer. Capture ideas, organize them into projects, pause or complete them, and revisit them when you are ready. No task checklists, accounts, backend, external libraries, or paid services.

## Run locally

1. Extract the ZIP and open the `Idea-Vault` folder in VS Code.
2. Open `index.html` in your browser, or use VS Code's Live Server extension. A stable localhost URL is recommended for reliable browser storage. Alternatively, if Python is installed, run `python -m http.server 8000` from the project directory and visit `http://localhost:8000`.
3. Create an idea using **New idea**. Everything is saved locally after you click **Save idea**.

For GitHub, create a repository and commit this folder's contents. GitHub Pages can serve this static site without any build step. Enable Pages from your main branch and repository root in Settings → Pages. Data on GitHub Pages is separate from data stored on localhost; use Export/Import to transfer it. Do not commit exported personal vault backups to a public repository.

## Features

- Dashboard: unfinished idea count, in-progress (green), paused (orange), completed (blue), and ideas (yellow). Sections appear in active, paused, not started, completed order.
- Ideas: document-style editor with heading, subheading, custom category, rich-text notes, formatting, basic editable 3×3 tables, image attachments, priority, and optional project association. Search and filter by status, category, or priority order.
- Projects: collections of related ideas. Create groups, assign ideas to them, mark a collection completed, manually archive completed collections. Group status is independent from individual idea status.
- Archive: automatically stores completed ideas after 7 days and never-started ideas after 14 days by default. Restore or permanently delete archived records. Archived ideas are not shown in ordinary idea lists, counts, or project collections.
- Settings: change the active-idea limit (default 2), both archive retention periods in days, light/dark/device-matched appearance, export/import JSON backups. Theme is saved in local storage and included in backups.
- Responsive layout: desktop sidebar and mobile bottom navigation.

## How the rules work

- **Ideas** means all non-archived, unfinished ideas (not started, in progress, paused). Completed ideas have their own count and filter. The optional All statuses filter includes completed ideas.
- The active limit applies to in-progress ideas, not project collections. Decreasing the limit does not automatically pause existing work; new activations are blocked until a slot is free.
- Completed ideas archive after the selected number of elapsed 24-hour days from completion. Never-started ideas archive after the selected number of elapsed days from creation or the last saved edit. Simply viewing an idea does not reset the clock. Active and paused ideas do not automatically archive.
- Auto-archiving is evaluated on startup, focus/visibility changes, once per minute while the app is open and no dialog is open, and after a settings change. No background service runs when the browser is closed. Overdue ideas move on the next check.
- Restoring an archived idea preserves its status and restarts the relevant archive clock. Restoring an in-progress idea requires an available active slot.
- Project groups can be archived manually once completed. Their individual ideas are not automatically moved with them. Deleting an archived group removes the grouping, not its ideas.

## Folder structure

```text
Idea-Vault/
├── index.html
├── styles.css
├── script.js
├── README.md
├── llms.txt
├── robots.txt
└── .gitignore
```

`index.html` contains the shared page shell, `styles.css` controls the responsive interface, and `script.js` contains all screen renderers, storage, notifications, editor, archiving, and navigation. The JavaScript is grouped into labeled sections. No bundler or build step is required. Separate screen and utility folders are reserved for the future native Android version.

## Search and AI discoverability

The HTML includes a descriptive title, description, indexing directives, and Open Graph metadata. `llms.txt` describes the app in an experimental AI-readable format; it does not guarantee AI recommendations or search ranking. `robots.txt` allows crawling when served at the domain root. For a GitHub Pages project site under a path such as `/idea-vault/`, crawlers use the domain-root robots policy instead. A public deployment is required for indexing; update documentation links and add a canonical URL or sitemap once the final public URL is known. Private vault content remains in browser storage and is not served by the public website.


## AI Disclosure

As i make this a more profressional project, AI was used more often. I generated all the ideas, limited the AI to purely writing code, and AI never had creative liberity. All generated code is looked over and reviewed before it ever makes it to github.

## Storage and limitations

- Data is stored in `localStorage` under `idea-vault.v1`. No network requests are needed. Data is specific to the browser profile and origin (including port). Clearing site data, changing browser profiles, or using private browsing can remove or separate the vault. It is not encrypted or synchronized.
- Images are resized to at most 1,400 pixels on the longest edge and compressed when attached; animated images are saved as a still image. Images consume local storage quota (typically only a few megabytes), so keep attachments modest. If saving fails, the last saved vault is preserved and the app shows an error. Export backups regularly.
- Import replaces the current vault after confirmation. JSON backup files include your notes and image data; keep them private. This version is intended for one active browser tab at a time, not simultaneous editing across tabs.
- The document editor provides basic formatting and tables, not spreadsheet formulas or a full word processor. Changes are saved using the Save button; unsaved edits trigger a warning when closing the editor or leaving the page.
- This is the web-first version. An Android app, native notifications and device synchronization are not included yet.

## Where is version 1?

Version 1 is long gone, and never was in GitHub. Idea-Vault had existed a long before it was moved into Github. 
