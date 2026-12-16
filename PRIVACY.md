SearchSwitch — Privacy Policy
Last updated: December 16, 2026

1. General Information
   
SearchSwitch is an independent browser extension that provides a customizable new tab page with convenient access to search engines, AI services and other online resources.
This policy applies to SearchSwitch and describes how the extension handles user information.

2. Information Processed by the Extension
   
SearchSwitch processes search queries entered by the user to open the selected search service. It also handles preferences, website shortcuts, custom provider addresses and media files that users voluntarily configure.
SearchSwitch does not operate a dedicated data collection server or include advertising or analytics trackers.
The extension does not independently collect browsing history, passwords, payment information or precise location data.

3. Local Storage
   
SearchSwitch uses local browser storage to retain:
- Interface language, preferences, themes, snow effects, tab icon selection and custom tagline text. Random messages are bundled locally.
- Selected, enabled and disabled search providers.
- Custom search engine names, URLs and icons.
- Website shortcuts and their icons.
- Custom tab icons, service order, wallpapers and background preferences.
- Uploaded GIFs and videos are stored locally in IndexedDB. The original video may include an audio track. Playback is muted. Replacing or removing an animated wallpaper deletes its stored file. Selecting a built-in wallpaper keeps the upload for reuse.
- Animation settings.
- Interface transparency settings.
- Interface visibility preferences.
These preferences and media files are stored locally on the user's device and are not sent to the developer by the extension.

4. Search Providers and Third-Party Services
   
By default SearchSwitch passes the submitted text to the Chrome Search API. Chrome uses the search provider configured in the browser. When the user explicitly chooses a different service, SearchSwitch includes the query in that service’s HTTPS URL. The service may receive it even if the page does not display or submit it.
SearchSwitch does not send the query to a developer-operated intermediary server.

Web Search Services
- Google
- Yandex
- DuckDuckGo
- Bing
- Brave Search
- Yahoo

Artificial Intelligence Services
- ChatGPT
- Claude
- Gemini
- Grok
- Perplexity

Other Online Services
- YouTube
- Wikipedia
- Ozon
- Kinopoisk

Custom and Future Services
Users may configure their own HTTPS search providers.
SearchSwitch may support additional search engines, AI platforms and online services in future releases.
The selected provider receives the search query and may process additional information, such as IP addresses and cookies, under its own privacy policy and terms of service.
SearchSwitch is not responsible for the independent data handling practices of third-party services.
Opening a website shortcut, the official project repository or the Chrome theme catalog connects the browser to the destination website under that website's policies.

Voice Input and Assistant Links

Dictation starts only after the user selects Start dictation and the browser allows microphone access. Chrome’s Web Speech API may transmit audio to a remote speech recognition service. This can occur before a search is submitted and also applies when incognito search is selected. SearchSwitch keeps recognized text in the input field for review and does not store audio or transcripts. Submitting the query sends it to the selected provider as described above.

The microphone dialog can also open Alice AI (Yandex), ChatGPT or Claude without including the current query. The destination receives normal connection information and manages its own sign-in, microphone permissions, processing and retention.

5. Purpose of Data Use

SearchSwitch uses information solely to provide its disclosed new tab, search and personalization functionality.
The extension does not sell user data or use it for:
- Targeted advertising.
- User profiling.
- Creditworthiness assessment.
- Lending purposes.

6. Browser Permissions

Search
The search permission lets SearchSwitch send submitted queries to Chrome’s default search provider. SearchSwitch does not change browser search settings.
   
Storage
The storage permission is required to save and restore:
- User preferences.
- Search engine configurations.
- Website shortcuts.
- Custom wallpapers.
- Custom icons.
- Interface settings.
This permission allows preferences to remain available between browser sessions.

7. Incognito Mode
  
SearchSwitch supports opening individual search requests in an incognito window when permitted by the browser.
The selected search provider still receives the submitted query.
For Chrome default search, SearchSwitch creates a private window and targets its private tab. A failed search is not retried in a regular window.
Incognito mode does not guarantee anonymity from external websites, search providers or network operators.

8. Data Retention and Deletion
   
Local settings remain in browser storage until changed, removed or cleared.
Uninstalling SearchSwitch normally removes its locally stored extension data.
SearchSwitch does not maintain its own search history database.
Browser history and information retained by third-party services are managed separately and may need to be deleted through the browser or the relevant service.

9. Limited Use

SearchSwitch's use of information obtained through Google APIs complies with the Chrome Web Store User Data Policy, including its Limited Use requirements.

10. Changes to This Privacy Policy

This privacy policy will be reviewed and updated when changes to SearchSwitch materially affect the collection, use, storage or sharing of user information.
Future updates may introduce new search providers, personalization options and additional functionality.
Material changes to data handling practices will be disclosed as required by applicable rules.
The date at the top of this document identifies the latest revision.

11. Contact and Support

For privacy questions, bug reports, requests or suggestions, please contact the project maintainer through the official SearchSwitch GitHub repository.
Official repository:
https://github.com/kit228221227/SearchSwitch
Issues and support:
https://github.com/kit228221227/SearchSwitch/issues
Please avoid including personal or sensitive information in public issue reports.
SearchSwitch © 2026
One bar. Any search.
