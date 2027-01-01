# AGENTS.md — SearchSwitch

Repository-wide instructions for Codex and other coding agents. Apply these rules to all work in this repository. Read the actual source and the maintainer's current task before making changes; the source is authoritative if this document's baseline becomes outdated.

## Project and baseline

SearchSwitch is an independent, lightweight Google Chrome new-tab extension. Its purpose is to provide one customizable search bar with explicit provider selection, website shortcuts and personalization. Motto: **One bar. Any search.**

The extension root is `SearchSwitch/`. Keep runtime files there, update them in place and attach versioned ZIPs to GitHub Releases. Documentation, tests and release notes stay outside the extension folder. Run `node tests/regression.cjs` from the repository root.

Baseline: 1.6.0 (Manifest V3, plain HTML, CSS and JavaScript, no build system or runtime dependencies in this version). Official repository: https://github.com/kit228221227/SearchSwitch

- `manifest.json`: extension identity, version, permissions, new-tab override and icon paths.
- `newtab.html`: new-tab markup, search bar, provider menu, settings and dialogs.
- `app.js`: built-in providers, state, storage, rendering, search, image uploads and event handlers.
- `style.css`: responsive layout, themes, animations and visual styling.
- `icons/`: SearchSwitch branding and extension icons.
- `logos/`: bundled provider logos; Bing currently uses a static inline SVG in `app.js`.
- `wallpapers/`: bundled backgrounds.
- `README.txt` / `README.md`: installation, usage and release documentation (as present).
- `PRIVACY.md`: privacy policy, maintained in the public repository (may not be present in older archives).

## Supported providers

Preserve all existing providers and stable IDs unless the maintainer explicitly requests a change. Baseline registry:

| ID | Provider | Category |
| --- | --- | --- |
| `google` | Google | Web search |
| `yandex` | Yandex / Яндекс | Web search |
| `duck` | DuckDuckGo | Web search |
| `bing` | Bing | Web search |
| `brave` | Brave Search | Web search |
| `yahoo` | Yahoo | Web search |
| `perplexity` | Perplexity | AI search |
| `chatgpt` | ChatGPT | AI |
| `gemini` | Gemini | AI |
| `grok` | Grok | AI |
| `claude` | Claude | AI |
| `youtube` | YouTube | Online service |
| `wikipedia` | Wikipedia | Online service |
| `ozon` | Ozon | Online service |

Claude, YouTube, Wikipedia and Ozon are disabled by default in 1.6.0. Preserve existing user choices on upgrade. New optional providers should be disabled by default unless requested otherwise. Check official documentation and verify search URLs when feasible; do not assume an AI service accepts a query parameter or automatically submits it. Keep custom HTTPS providers and icons supported. Update all relevant documentation and complete provider lists when adding or removing providers.

## Development rules

- Follow the requested scope. Inspect the existing implementation before editing. Prefer small, reviewable changes and existing patterns over rewrites.
- Keep Manifest V3 and the `chrome_url_overrides.newtab` mechanism. Prefer dependency-free native browser APIs. Do not introduce frameworks, servers, build dependencies or new permissions without a clear need and maintainer approval.
- Preserve existing functionality, accessibility, provider IDs, branding, user settings and UI unless the task explicitly changes them. Do not delete files or unrelated code to simplify a change.
- Keep JS, markup and CSS responsibilities clear. Avoid duplicate handlers and global state where practical. Do not add remote executable code, inline script handlers, eval or unsafe HTML interpolation. Use `textContent` and safe DOM APIs for user-controlled values.
- Validate custom provider templates and shortcut URLs as HTTPS without embedded credentials; validate images and bound their size. Encode search queries once. Avoid sending any search query to unintended destinations.
- Never commit secrets, account data, API keys, tokens or local user data. Do not make external accounts, payments, production deployments or Store submissions without explicit authorization.

## Design and usability

Maintain a clean, premium, minimal interface with Apple-inspired visual polish, rounded controls, restrained blue accents, neutral surfaces and readable contrast. Do not imitate unrelated products' branding. Preserve the current SearchSwitch logo and official GitHub link.

- Support system, light, dark and true OLED-black themes; respect the user's animation and transparency switches and reduced-motion preference.
- Preserve built-in/custom wallpapers, shortcuts with custom icons, configurable provider list, hidden/shown shortcuts and keyboard hints, and per-query incognito option.
- Keep the provider menu within the viewport, with internal wheel scrolling and usable header controls. Test on narrow and wide layouts. Keep keyboard navigation, focus handling, Escape/outside-click dismissal, labels and accessible icon buttons.
- Preserve existing Russian UI text. When adding localization, centralize strings, maintain Russian, and provide complete English translations where requested. Use consistent terminology. Default documentation and release notes to English; communicate task summaries to the maintainer in Russian unless requested otherwise.

## Storage and migrations

Current settings are stored under `settings` in `chrome.storage.local` with a localStorage fallback for standalone development; baseline `searchSettingsVersion` is 2. Inspect `defaults`, `load`, `save` and `normalizeSettings` before editing the schema.

- Keep user themes, wallpapers, shortcuts, custom icons/providers, disabled-provider list, selected/default provider and preferences across updates.
- Add compatible defaults for new settings. Use explicit, idempotent migrations for schema changes. Never reset storage on a normal update or re-hide previously enabled providers simply because an unrelated provider was added.
- Maintain at least one usable provider and valid selected/default IDs. Handle missing/corrupt settings and quota or write failures without silently destroying existing data.
- Never retain search history, audio or transcripts by default; do not introduce telemetry or remote storage without explicit approval and appropriate disclosures.

## Chrome Web Store and privacy

Check current official policies before preparing a Store release:
- https://developer.chrome.com/docs/webstore/program-policies/policies
- https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines-faq
- https://developer.chrome.com/docs/extensions/reference/api/search

Known baseline issue: 1.6.0 hard-codes Google as the initial default and uses provider URL templates rather than the Chrome Search API. Google requires new-tab search experiences to respect the user's browser search settings. Treat Store compliance as unresolved: investigate a compliant default using the official search API and verify whether and how explicit alternate-provider selection may be offered under current policies. Do not claim approval or implement policy workarounds. The incognito path must respect Chrome's permissions and must not silently send a private query into a regular window if private search fails.

Minimize permissions, keep code and assets local where possible, and disclose actual data flows. Search queries go to the explicitly intended service. Review `PRIVACY.md`, README and Store disclosures whenever data handling, providers, permissions, voice or third-party access changes. Check logo/trademark use and service terms before release; do not imply affiliation. Never claim tests, security guarantees or compliance that have not been established.

## Voice features (future work, not implemented in 1.6.0)

When explicitly requested, investigate contextual voice controls next to the search submit button. Distinguish speech-to-text input, opening a provider's official voice interface, and a full in-extension conversational assistant. Verify actual official support, URLs and APIs for each provider, including Alice, Google voice search, ChatGPT, Gemini, Grok, Claude, Perplexity, Copilot and YouTube as relevant. A provider with an unsupported or unverified voice launch must not display a misleading working-assistant button.

Use a deliberate user action and browser microphone consent, show a clear recording state and stop control, and handle denied permission, offline errors and unavailable APIs. Do not listen continuously, auto-start recording or retain audio/transcripts by default. Disclose any browser/cloud speech processing and update privacy docs. Do not introduce paid APIs, authentication, content scripts or new permissions without approval. Prefer supported official interfaces; do not automate private UI internals or circumvent service restrictions. Auto-submit of recognized text should be off by default. Preserve regular typed search when voice is unavailable.

## Verification checklist

Run checks appropriate to the task. This baseline does not include automated tests or npm scripts; do not claim they exist. At minimum, from the extension root, if the tools are installed:

```sh
node --check app.js
python -m json.tool manifest.json
```

Validate manifest paths, local asset references, unique DOM IDs, provider IDs, and archive structure when relevant. For UI or behavior changes, load the unpacked extension at `chrome://extensions/` in a test profile and check the affected behavior, including as applicable:

- New tab opens without console errors; search works with Cyrillic, spaces, punctuation and Unicode; provider links behave as documented.
- Provider visibility, last/default selection, custom provider/icon and shortcut/icon creation persist after reload and upgrade.
- Incognito enabled/denied/failure cases; no unintended non-private search.
- All four themes, custom wallpaper upload, transparency, animations and reduced motion; menus scroll without clipping, dialogs close correctly, keyboard and focus work.
- Narrow and wide window layouts; no unexpected network calls or expanded permissions.

If a browser, network, login or microphone is unavailable, state what could not be verified and provide manual reproduction steps. Use isolated test data, not real user information. Add focused regression tests for changed logic when practical.

## Git, releases and handoff

- Read existing repository conventions first. Use a task branch / pull request for changes where available; do not force-push, rewrite history, merge, publish a release or submit to the Chrome Web Store without maintainer approval.
- Do not bump versions for documentation-only changes unless requested. For a requested release use consistent `MAJOR.MINOR.PATCH` versioning (major: breaking change; minor: new feature; patch: fixes), synchronize manifest and release documentation, and describe all user-visible changes.
- Keep source archives and Store packages distinct. For a Store ZIP, put `manifest.json` directly at archive root, include required runtime files/assets, and exclude `.git`, developer instructions, tests, secrets and unnecessary development files. Verify archive contents. Do not commit generated ZIPs to the source root unless requested.
- For every version, provide a SearchSwitch-AlphaX.Y.zip copy with the extension folder in chat. Preserve the original project and exclude unrelated files and secrets.
- Use `alpha-X.Y` for the GitHub tag, for example `alpha-2.0`. Use `SearchSwitch-Alpha2.0` for the title and archive base name. Keep the in-app release history newest first, with square icon tiles.
- For every version, update the main README.md and README.txt and write a separate GitHub release description in releases/MAJOR.MINOR.PATCH.md. Include links to both descriptions in the handoff.
- Update documentation for changed behavior; never overwrite the maintainer's edited privacy policy with an older copy.
- At handoff summarize what changed, affected files, checks run and outcomes, remaining issues, and manual testing needed. If asked only to audit or plan, do not edit the project.

- When the maintainer requests a new service, ask immediately for permission to download its official logo. Bundle approved assets locally and verify each service has an icon before packaging updates.
