🔍 SearchSwitch

One bar. Any search.

![Version](https://img.shields.io/badge/version-1.11.0-blue)
![Status](https://img.shields.io/badge/status-Public%20Beta-orange)
![Platform](https://img.shields.io/badge/platform-Chrome-green)
![Manifest](https://img.shields.io/badge/manifest-V3-blue)
![Price](https://img.shields.io/badge/price-Free-success)


## About SearchSwitch

SearchSwitch is a customizable Chrome extension that transforms the default new tab page into a modern, minimalist and personalized search experience.
Switch between search engines, AI assistants and online services directly from a single search bar.
SearchSwitch combines simplicity, flexibility, privacy and advanced personalization in one extension.
## ✨ What’s new

### 🎙️ Voice input

Choose a service and click the microphone beside the search button. Select **Start dictation** and allow microphone access if Chrome asks. Speak once, then review the text in the search bar. Press Enter or click the arrow when you’re ready to search.

- Dictation appends text to your current query. It never submits automatically.
- Stop recording with **Stop** or dismiss the dialog to cancel.
- Recognition uses the interface language. Availability depends on Chrome, language support and network access. The keyboard remains available.

### 🎙️ Voice conversations

Open the microphone menu and choose **Voice conversation · Gemini Nano** when available. Speak for up to 30 seconds or select **Stop** to finish a turn. Chrome’s built-in model processes the recording, and a local voice reads the answer. Press the button again for a follow-up. Close the dialog or leave the tab to end the session.

- This is a separate Chrome assistant, independent of the selected search service. It never receives your search field.
- The button requires an installed, audio-capable model and a local voice. It shows the response language and can fall back to English. SearchSwitch does not download the model.
- Links that only opened the home pages of Alice, ChatGPT and Claude have been removed. There is no direct launch of those providers’ voice modes.
- Dictation still adds editable text to the search field without submitting it.

### ❄️ Snow controls

Under **Settings → Wallpaper**, enable New Year snow. Adjust the sliders to preview changes. Select **Restore defaults** to reset both sliders.

| Setting | Range | Default |
| --- | --- | --- |
| Snowflake count | 1–150 | 36 |
| Snowflake size | 50–300% | 100% |

Animations must be enabled and the system reduced motion preference must be off for snow to appear.

### 🌍 Language selection

Choose **Settings → Language**. The first launch follows a supported browser language and otherwise uses Russian. A manual selection is saved locally.

🇷🇺 Русский · 🇺🇦 Українська · 🇬🇧 English (UK) · 🇺🇸 English (US) · 🇵🇱 Polski · 🇧🇾 Беларуская  
🇩🇪 Deutsch · 🇫🇷 Français · 🇦🇲 Հայերեն · 🇰🇿 Қазақша · 🇨🇳 简体中文 · 🇵🇹 Português · 🇪🇸 Español · 🇯🇵 日本語

### 💬 Random messages

The collection includes 22 messages. Choose **Settings → Text below the logo → Random message** to see a message when you open a tab.

### 🔒 Voice privacy

Chrome may send audio to a remote recognition service, including when private search is selected. SearchSwitch does not save audio or transcripts. The selected search service receives your query only when you submit it. The separate Gemini Nano conversation runs on the device. No new manifest permissions.


## ✨ Key Features

### 🔍 Search Experience
- Instant search engine switching.
- Support for Chrome's default search engine.
- 15 integrated search and AI services.
- Custom search engines with personalized icons.
- Enable or disable individual search services.
- Manual search service reordering.
- Automatic favorite and recently used ordering.
- Individual incognito search requests.
- Convenient keyboard shortcuts.
### 🎨 Personalization
- Light, Dark, OLED and System themes.
- Built-in minimalist wallpapers.
- Custom static wallpapers.
- Animated GIF and video wallpapers.
- Custom browser tab icons.
- Glassmorphism and interface transparency.
- Optional interface animations.
- Customizable website shortcuts.
- Personalized shortcut icons.
- Flexible interface visibility settings.

## 🌐 Supported Search Services

Service | Category
--- | ---
Google| Web Search
Yandex| Web Search
DuckDuckGo| Web Search
Bing| Web Search
Brave Search| Web Search
Yahoo| Web Search
ChatGPT| AI
Gemini| AI
Grok| AI
Claude| AI
Perplexity| AI Search
YouTube| Video Search
Wikipedia| Encyclopedia
Ozon| Shopping
Kinopoisk| Film and TV


Users can enable, disable and rearrange individual services or add their own search providers.

## 🎬 Animated Wallpapers

Bring your new tab to life with animated backgrounds.
Format | Limit | Playback
--- | --- | ---
JPEG, PNG, BMP, WebP | 10 MB | Still image
GIF | 10 MB | Animated
MP4, WebM | 50 MB | Muted loop
Video compatibility depends on the codecs supported by Chrome.
Custom wallpapers remain saved when switching between built-in backgrounds.
Animations can be disabled at any time.

## 🖼️ Custom Tab Icons

Personalize the appearance of your SearchSwitch browser tab.
- Upload PNG, JPEG, WebP, GIF or ICO files.
- Maximum upload size of 10 MB.
- Automatic conversion to a static 128 × 128 PNG.
- Transparent padding.
- Switch between preset and custom icons.
- Preserve custom uploads when changing presets.
- Remove or replace uploaded icons at any time.
The final appearance of tab icons is controlled by Chrome.

## ↕️ Search Service Management

Organize search services according to your preferences.
- Drag and drop services to change their position.
- Reorder services using the keyboard arrow keys.
- Restore automatic ordering at any time.
- Favorite and recently used service ranking.
- Chrome's default search engine remains first.

## 📥 Installation

1. Open the Releases section of this repository.
2. Download the latest SearchSwitch ZIP archive.
3. Extract the archive.
4. Open Google Chrome.
5. Navigate to chrome://extensions/.
6. Enable Developer Mode.
7. Click Load unpacked.
8. Select the folder containing manifest.json.
9. Open a new tab.
[Download SearchSwitch](https://github.com/kit228221227/SearchSwitch/releases/latest)
SearchSwitch is currently distributed through GitHub. Chrome Web Store availability is planned for the future.

## 🔄 Updating

1. Download the latest release.
2. Extract the downloaded archive.
3. Replace the extension files in your existing installation folder.
4. Open chrome://extensions/.
5. Reload SearchSwitch.
Keep the original installation folder to help preserve your existing settings.

## 🔒 Privacy & Security

SearchSwitch is designed with privacy in mind.
- Local storage of user preferences.
- Local storage of custom wallpapers and icons.
- No built-in advertising.
- No built-in analytics.
- No mandatory SearchSwitch account.
- No paid SearchSwitch subscriptions.
- Search queries are sent directly to the selected provider.
- Storage and search permissions. Dictation uses browser microphone consent and may involve cloud processing.
Third-party services operate under their own privacy policies and may require separate accounts or subscriptions.
Incognito search requires the appropriate Chrome permission.
[Read the Privacy Policy](PRIVACY.md)

## 🛠️ Technologies

- HTML5
- CSS3
- JavaScript
- Chrome Extensions API
- Manifest V3
- Chrome Storage API
- Git and GitHub

## 🤖 Development

SearchSwitch is actively developed using AI-assisted development workflows.
The project includes an AGENTS.md file containing development guidelines, architectural requirements, testing procedures and compatibility rules for Codex.
All changes should be reviewed and tested before public release.

## 🚀 Roadmap

### Completed
- [x] Multiple search engines
- [x] AI search integration
- [x] Custom search engines
- [x] Custom search engine icons
- [x] Customizable website shortcuts
- [x] Wallpapers and themes
- [x] OLED theme
- [x] Interface transparency
- [x] Redesigned official logo
- [x] Animated GIF wallpapers
- [x] Video wallpapers
- [x] Custom tab icons
- [x] Manual search service reordering
- [x] Codex development integration
- [x] First public beta
- [x] Voice dictation
- [x] Local voice conversations on compatible devices
- [x] Multilingual interface
### Planned
- [ ] Settings import and export
- [ ] Additional search services
- [ ] Advanced personalization
- [ ] Performance optimization
- [ ] Automated release builds
- [ ] Official project website
- [ ] Chrome Web Store release

## 🐛 Feedback & Support

Found a bug or have an idea for a new feature?
Use GitHub Issues to report problems, request improvements or share your suggestions.
[Report a bug or suggest a feature](https://github.com/kit228221227/SearchSwitch/issues)

## 📦 Releases

[SearchSwitch 1.11.0 — Voice Conversations & Snow Controls](releases/1.11.0.md) · [1.10.0](releases/1.10.0.md) · [1.9.0](releases/1.9.0.md)
Visit the Releases page for downloads, previous versions and detailed changelogs.
[View all releases](https://github.com/kit228221227/SearchSwitch/releases)

## 📌 Development Status

SearchSwitch is a public beta under active development.
New features, improvements, search providers and personalization options will be introduced in future releases.
Some functionality may depend on Chrome versions, browser settings and third-party service availability.
SearchSwitch is an independent project and is not officially affiliated with Google, Microsoft, OpenAI or any other supported service provider.
SearchSwitch © 2026
One bar. Any search.
Designed for simplicity. Built for flexibility.
⭐ Star this repository if you enjoy SearchSwitch!

## Local checks

Run `node tests/regression.cjs` from the project root. Browser APIs are mocked. Test the unpacked extension separately in an isolated Chrome profile.

