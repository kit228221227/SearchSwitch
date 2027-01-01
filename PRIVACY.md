# SearchSwitch — Privacy Policy

**Alpha 2.0 (Chrome build 2.2.0)**

Last updated: December 27, 2026

## 1. General Information

SearchSwitch is an independent browser extension that provides a customizable new tab page with convenient access to search engines, AI services and other online resources.
This policy applies to SearchSwitch and describes how the extension handles user information.

## 2. Information Processed by the Extension

SearchSwitch processes search queries entered by the user to open the selected search service. It also handles preferences, website shortcuts, custom provider addresses and media files that users voluntarily configure.
SearchSwitch uses a dedicated Cloudflare Worker and D1 database for optional accounts, backups and Luna licensing. It does not include advertising or analytics trackers.
The extension does not independently collect browsing history, passwords, payment information or precise location data.

## 3. Local Storage

SearchSwitch uses local browser storage to retain:
- Interface language, accent colour, preferences, themes, snow effects, tab icon selection and custom tagline text. Random messages are bundled locally.
- Selected, enabled and disabled search providers.
- Custom search engine names, URLs and icons.
- The optional bookmarks bar background colour. The eyedropper runs only when requested and returns a single selected colour. SearchSwitch does not save screenshots or send the colour to a server.
- Independent SearchSwitch bookmarks, folder hierarchy, HTTPS URLs and icons. SearchSwitch does not request the Chrome bookmarks permission. Reset removes these bookmarks.
- Website shortcuts, folder names, folder assignments, icon shapes and icons. Uploaded animated shortcut GIFs stay in IndexedDB alongside a static preview in settings. Replacing an animated icon or deleting its shortcut removes the corresponding GIF after the settings update succeeds.
- Custom service names, HTTPS links and optional static icons.
- Personal calendar dates and titles, calendar display preferences and static folder covers. The extension calculates selected holidays locally from your region. It does not access external calendars.
- Widget positions, automatic sizing, AOD layout and scale, visual privacy switches, the selected service catalogue and the order and visibility of its links.
- Region, time zone, display formats, clock and weather preferences, the main and optional separate forecast city names and their coordinates rounded to two decimal places. A local forecast cache stores the latest response and uses it for up to 30 minutes.
- Custom tab icons, service order, wallpapers and background preferences.
- Uploaded GIFs and videos are stored locally in IndexedDB. The original video may include an audio track. Playback is muted. Uploading another wallpaper keeps older files and previews in the local library. Removing an upload deletes its stored file. Removing a folder retains the files. Selecting a built-in wallpaper keeps the upload for reuse.
- Theme schedule, atmosphere and frost preferences, background music selection, volume and playback speed.
- One uploaded music file and its name are stored locally. Replacing or removing it deletes the stored audio. The visualizer analyzes playback on the device and does not use the microphone.
- Animation settings.
- Interface transparency settings.
- Interface visibility preferences.
Preferences and media are stored locally. Signing in also enables encrypted backup as described below.

## 4. Search Providers and Third-Party Services

By default SearchSwitch passes the submitted text to the Chrome Search API. Chrome uses the search provider configured in the browser. When the user explicitly chooses a different service, SearchSwitch includes the query in that service’s HTTPS URL. The service may receive it even if the page does not display or submit it.
SearchSwitch does not send the query to a developer-operated intermediary server.

### Web Search Services
- Google
- Yandex
- DuckDuckGo
- Bing
- Brave Search
- Yahoo

### Artificial Intelligence Services
- DNS (optional). Product queries go to https://www.dns-shop.ru/search/ in the URL.
- GigaChat (optional). On confirmation, SearchSwitch writes the query to the system clipboard and opens https://giga.chat/ without including the query in the URL. Paste it yourself to share it with GigaChat. The clipboard may be visible to other apps and clipboard history even in private mode. Cancelling leaves the clipboard unchanged.
- DeepSeek (optional). Selecting DeepSeek sends the query in the URL to https://chat.deepseek.com/ and requests web search.
- ChatGPT
- Claude
- Gemini
- Grok
- Perplexity

### Other Online Services
- YouTube
- Wikipedia
- Ozon
- Kinopoisk
- Steam
- VK Music
- Spotify
- Apple Music
- Yandex Music

### Custom and Future Services
Users may configure their own HTTPS search providers.
SearchSwitch may support additional search engines, AI platforms and online services in future releases.
The selected provider receives the search query and may process additional information, such as IP addresses and cookies, under its own privacy policy and terms of service.
SearchSwitch is not responsible for the independent data handling practices of third-party services.
Opening a website shortcut, the GitHub Issues support link, the official project repository or the Chrome theme catalog connects the browser to the destination website under that website's policies.

### Image Search

The camera button, a photo dropped onto the search bar or an explicit paste opens a local preview. File controls accept compatible files by selection, drag and drop or paste. SearchSwitch uses the file supplied by the user action and does not poll the clipboard. Only an explicit submission sends a resized JPEG to Google Lens over HTTPS. This action is independent of the selected text provider. Google may process the image and ordinary connection data under its own policies. SearchSwitch does not store the image. Uploads are unavailable while private search is selected.

### Services Panel and Visual Privacy

The Google, Yandex and Apple panels use bundled icons and links. The Custom panel combines built-in services with links and icons added by the user. The panel does not fetch remote icons or contact these services when displayed. SearchSwitch does not access account details, email, documents, files or notifications. Selecting a link opens the chosen website under its own policies. Region and time zone flags are bundled locally.

Hiding the forecast city and blurring location or website fields are visual protections for screen sharing. They do not encrypt or remove the underlying values, prevent accessibility tools from reading fields or change how external services process requests.

### Region and Weather

The initial region is derived locally from the browser locale. SearchSwitch does not use IP geolocation or request device location. Selecting Find in either city form sends the typed city name and interface language to Open-Meteo's geocoding service, even if the forecast is off. General searches include the selected country code. The optional weather city search covers all countries. City results use GeoNames data. Once a city is selected and Weather or the Spring Forest wallpaper is enabled, SearchSwitch sends its rounded coordinates and the chosen time zone to api.open-meteo.com for the forecast. This service can see the connection IP address. See https://open-meteo.com/en/terms for its data practices. To stop forecast requests, switch away from Spring Forest and disable Weather. Changing the region clears the General city. The optional weather city remains saved. Automatic location uses the General city, and disabling it uses only the separate weather city.

### Voice Input and Local Conversations

Dictation starts only after the user selects Start dictation and the browser allows microphone access. Chrome’s Web Speech API may transmit audio to a remote speech recognition service. This can occur before a search is submitted and also applies when incognito search is selected. SearchSwitch keeps recognized text in the input field for review and does not store audio or transcripts. Submitting the query sends it to the selected provider as described above.

Voice conversation is a separate, optional feature. With microphone consent, each deliberate press records one turn for up to 30 seconds. The recording is passed to the installed Gemini Nano model through Chrome’s Prompt API. A local speech synthesis voice reads the reply. The selected provider receives neither the recording nor the search field. SearchSwitch keeps conversation context only for the open session and releases it on closing the dialog or hiding the tab. It does not store audio, transcripts or replies.

## 5. Purpose of Data Use

SearchSwitch uses information solely to provide its disclosed new tab, search and personalization functionality.
The extension does not sell user data or use it for:
- Targeted advertising.
- User profiling.
- Creditworthiness assessment.
- Lending purposes.

## 6. Browser Permissions

### Favicon
Chrome's favicon service provides a local fallback for shortcuts without an uploaded, bundled or saved site icon.

### Optional HTTPS site access
When saving a bookmark or shortcut without one of those icons, SearchSwitch requests permission for the chosen HTTPS host to retrieve /favicon.ico. Sites can be chosen at runtime, so the manifest declares optional HTTPS access. Only the selected host is requested. The site sees the connection IP address. The request omits credentials, referrer, shortcut path, query and fragment, and does not follow redirects. SearchSwitch requests removal of the temporary permission after the attempt and stores a successfully processed icon locally. Declining access still allows saving the shortcut. Opening new tabs does not trigger site icon downloads.

### Search
The search permission lets SearchSwitch send submitted queries to Chrome’s default search provider. SearchSwitch does not change browser search settings.

### Storage
The storage permission is required to save and restore:
- User preferences.
- Search engine configurations.
- Website shortcuts.
- Custom wallpapers.
- Custom icons.
- Interface settings.
This permission allows preferences to remain available between browser sessions.

## 7. Incognito Mode

SearchSwitch supports opening individual search requests in an incognito window when permitted by the browser.
The selected search provider still receives the submitted query.
For Chrome default search, SearchSwitch creates a private window and targets its private tab. A failed search is not retried in a regular window.
Incognito mode does not guarantee anonymity from external websites, search providers or network operators.

## 8. Data Retention and Deletion

Local settings remain in browser storage until changed, removed or cleared.
Reset all settings removes your saved settings, local searches, calendar events, shortcuts, uploads and cached forecast. It keeps the unlock status of Limited and Luna wallpapers. Previously exported copies are independent.

Uninstalling SearchSwitch normally removes its locally stored extension data.
Recent searches are off by default. If enabled, up to 20 distinct submitted regular queries of up to 256 characters are kept in local extension storage for suggestions. Clear searches or disable the feature in General to erase them. Private searches bypass this list. Suggestions are generated locally from bundled words, provider names, shortcut names and optionally this list.

Luna uses the locally stored forecast coordinates and device time for an approximate sky projection. It does not query an astronomy service or request the device location. There is no payment handling. The extension stores December wish days and wallpaper awards locally. The separate New Year promo remains local. Clicking the tree uses browser speech synthesis for a bundled message. An installed local voice is preferred. The browser may use an online voice if no suitable local voice is available. No microphone is needed.

### Optional accounts and encrypted backups

When you register, the extension sends your username, selected region, one-time invitation, random salt and password-derived authentication proof over HTTPS to searchswitch-luna.searchswitch-luna-cloud.workers.dev. The extension derives authentication and backup keys locally with PBKDF2-SHA-256 (600,000 iterations). The password itself is not sent. D1 stores a hashed verifier, salt, invitation hash, role, account ID, region, username, optional biography, avatar, border choice and login retry state. Profile fields are readable by the service operator. Photos are resized. An uploaded developer GIF is stored as supplied and may contain metadata.

Signing in automatically backs up preferences, custom URLs, bookmarks, city coordinates, calendar events, wallpaper uploads, audio, custom fonts, bookmark images and Luna recovery keys. The extension encrypts the backup locally with AES-GCM. Recent searches, original activation codes, device identifiers and signed receipts are excluded. Restoring a saved Luna key contacts the licensing endpoint for a new device receipt. Opening a new tab may retry a pending upload. A device with newer local changes cannot automatically overwrite a newer cloud revision. Cancelling a download at login pauses uploads until you choose a copy.

The browser stores the session token, encryption key and profile preview locally while signed in. Server sessions use hashed tokens and expire after 30 days. Sign out before sharing your device. Signing out clears local account credentials and attempts to revoke the session. It leaves local preferences, files and server data intact. Uninstalling or resetting preferences does not delete the account. Incomplete uploads may remain until the next upload. The service retains the profile and latest backup until deletion. Contact the maintainer to arrange deletion privately. Do not post passwords or keys on GitHub.

### Luna activation and recovery

Version 1.22.0 retires the previous generation of codes, recovery keys and signed receipts. Earlier local records may remain on disk but are ignored. Old server records are blocked.

SearchSwitch works without Luna activation. When you enter a Luna code, SearchSwitch sends the code, a random installation identifier and a random recovery secret over HTTPS to searchswitch-luna.searchswitch-luna-cloud.workers.dev. Recovery sends the recovery secret and installation identifier. The service stores code and recovery hashes, an edition number, an internal record ID, issue and activation timestamps and block status in D1. These records are retained for the life of the edition to prevent reuse and support restoration. The Worker does not store raw codes, recovery keys, installation identifiers or IP addresses in D1. Removing the extension clears local receipts and recovery keys. It does not release a redeemed code for reuse.

Cloudflare processes network metadata such as IP addresses to serve and protect the endpoint. See https://www.cloudflare.com/privacypolicy/. Contact the maintainer for support without posting your code or recovery key publicly.

Signed receipts and the random installation ID stay local. Recovery keys are also included in encrypted account backups for signed-in users. Pending claims retain a code hash and recovery secret so interrupted requests can be retried. Opening a new tab does not check licences online. Preference reset keeps the licence store. Uninstalling or deleting the browser profile can remove it. Anyone with a recovery key may use it on another device.

### Settings transfer

Settings transfer uses an account. Legacy configuration key import and export controls were removed. Previously exported files remain unencrypted. Keep them private.

### Regional catalogue and idle display

The chosen region controls two built-in wallpapers locally. The catalogue excludes Russia, Belarus and member states listed on the [Human Dignity Trust map](https://www.humandignitytrust.org/lgbt-the-law/map-of-criminalisation/) at release preparation. This is a catalogue preference, not an assessment of wallpaper legality. AOD detects activity inside the tab. It does not record or transmit keystrokes or pointer positions.

Browser history and information retained by third-party services are managed separately and may need to be deleted through the browser or the relevant service.

## 9. Limited Use

SearchSwitch's use of information obtained through Google APIs complies with the Chrome Web Store User Data Policy, including its Limited Use requirements.

## 10. Changes to This Privacy Policy

This privacy policy will be reviewed and updated when changes to SearchSwitch materially affect the collection, use, storage or sharing of user information.
Future updates may introduce new search providers, personalization options and additional functionality.
Material changes to data handling practices will be disclosed as required by applicable rules.
The date at the top of this document identifies the latest revision.

## 11. Contact and Support

For privacy questions, bug reports, requests or suggestions, please contact the project maintainer through the official SearchSwitch GitHub repository.
Official repository:
https://github.com/kit228221227/SearchSwitch
Issues and support:
https://github.com/kit228221227/SearchSwitch/issues
Please avoid including personal or sensitive information in public issue reports.
SearchSwitch © 2026
One bar. Any search.
