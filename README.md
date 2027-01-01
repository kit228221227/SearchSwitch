# 🔍 SearchSwitch

One bar. Any search.

![Version](https://img.shields.io/badge/version-Alpha%202.0-blue)
![Status](https://img.shields.io/badge/status-Alpha-orange)
![Platform](https://img.shields.io/badge/platform-Chrome-green)
![Manifest](https://img.shields.io/badge/manifest-V3-blue)
![Price](https://img.shields.io/badge/price-Free-success)


[Download Alpha 2.0 for Chrome](https://github.com/kit228221227/SearchSwitch/releases/download/alpha-2.0/SearchSwitch-Alpha2.0.zip) · [Release notes](releases/2.2.0.md) · [Privacy policy](PRIVACY.md)

## About SearchSwitch

SearchSwitch puts web search, AI assistants and online services in one search bar on your Chrome new tab. Pick a provider for each query, organize shortcuts into folders and customize your page with widgets, music and animated wallpapers.

## ✨ What’s new in Alpha 2.0

### 🍂 Atmosphere

Choose **Settings → Atmosphere** to combine snow, falling leaves, rain and hurricane gusts. Each effect has independent count, size and speed controls and a reset button. Snow accumulation, blizzards, lightning and thunder remain available.

To unlock **Spring Forest** before **1 June 2027**, switch on all four effects and move all twelve count, size and speed sliders to the right. Thunder and snow accumulation are optional. Existing unlocks stay available.

### 🔎 GigaChat and DNS

Enable either provider under **Search engines**. DNS opens product search. GigaChat asks before copying your query to the system clipboard and opening the chat. Paste and send it there. Cancel to leave the clipboard untouched. Clipboard contents may remain available outside Chrome, including after a private search.

Both providers start disabled. Their icons are bundled from [GigaChat](https://giga.chat/icons/gigachat/favicon-96x96.png) and [DNS](https://www.dns-shop.ru/favicon.ico).

### ◐ Themes and widgets

- Search, buttons and widgets follow the active theme, including OLED.
- With Russian selected, the clock, calendar and weather use Russian dates, weekday names and wind units across regions.
- Logos stay in place when dragged. You can still reorder shortcuts, folders, bookmarks and services.
- Each release has its own card in **What's new**. Alpha 2.0 glows red and Alpha 1.5 glows gold.

### ◎ SearchSwitch account

Developer accounts have a red shimmer and a new colour picker for animated profile borders. The selected border syncs with your profile. Existing frames still work.

### Update

Download **SearchSwitch-Alpha2.0.zip**. Copy the contents of the extracted SearchSwitch folder into the existing extension folder and reload it in Chrome. Chrome uses build 2.2.0. No new permissions.

## Previous releases · Alpha 1.5

### Always On Display

The clock and enabled widgets now appear immediately on a solid black background. Wallpaper dimming has been removed. Open **Settings → Interface → Always On Display → AOD settings** to configure the timer and wake behaviour.

Choose **Manual layout**. Select an item on the screen or in the toolbar, drag it to a new position and adjust its scale from 50% to 200%. Use **Save** at the upper left to exit, **Reset** for the initial arrangement or **Escape** to discard edits. Turn on Weather or Calendar in Widgets and enable Widgets in AOD to include them. The AOD layout is separate from the home page.

### Layout and controls

- **Auto-fit widgets** in Widgets adapts sizing to the screen shape. It is on by default and works with the individual size sliders.
- Custom search engines now appear in the first settings group. New Year mode is in the second. Saved custom orders are preserved.
- The rectangular search bar has rounded corners. Range controls have up to eight tick marks.
- **What's new** shows Alpha 1.5 first, followed by Alpha 1.0. Both use square icon tiles.

### Languages

Azerbaijani, Kyrgyz, Tajik, Uzbek, Turkmen and Romanian are now available. The update also fills gaps in Belarusian, Kazakh, Armenian and Ukrainian. Translations are bundled locally.

## Previous releases · Alpha 1.0

Alpha 1.0 starts a new naming series. Chrome uses build 2.0.0 to upgrade from 1.22.0. Open **What's new** at the bottom of Settings for the animated tour.

### ◐ Interface

Settings now groups related rows with dividers and coloured icons. Preview Light, Dark and OLED at the top of Interface. System and scheduled switching remain available. Try bold text, square search corners or drop a TTF, OTF, WOFF or WOFF2 font up to 2 MiB into Interface. Use fonts you have permission to back up.

### ◷ Always On Display

Enable AOD under Interface. Choose a delay from 30 seconds to 10 minutes, set the clock size and colour, show weather and calendar widgets, dim your wallpaper and choose click or pointer movement to wake. Escape also works. AOD pauses CSS animations and wallpaper video and throttles visual callbacks to once a second. It operates inside the new tab. It cannot lock the computer, prevent system sleep or control the monitor refresh rate.

### ▦ Your layout

Resize the clock, weather and calendar independently from 50% to 175%, subject to available space. Wide screens fit ten shortcuts per row. Labels on the dashboard resist accidental text selection. Click or drop an image in the bookmark editor to override the site icon.

### ◎ Profiles and backups

Preview profile borders before saving. Developers can use text, spaces and emoji in their ID. IDs must remain unique and nonblank. Other accounts retain their assigned ID.

Sign in for encrypted settings transfer. This release removes the old configuration key controls. Encrypted account backups now include Luna recovery keys. Save a fresh cloud copy on your original device before switching devices. Activations remain single-use. Keep your separate Luna recovery keys in case you lose account access.

### 🌍 Languages and regions

Arabic joins the language list with right-to-left layout. All 193 UN member states are available in General and at registration. Weather and calendar content still varies by region. The two built-in rainbow backgrounds follow the regional catalogue described in [Privacy](https://github.com/kit228221227/SearchSwitch/blob/main/PRIVACY.md).

### Installation

Extract the release ZIP. Load the **SearchSwitch** folder containing manifest.json. To upgrade, copy the contents into your existing installation folder and reload the extension in Chrome. No additional Chrome permissions.

## Previous releases · 1.22.0

### 👤 Your SearchSwitch account

Open **Settings → Sign in or register**. Accounts are optional. Registration requires a one-use invitation, a username (3–32 Latin letters, digits or underscores), a password (12–128 characters) and a permanent account region. Save your password securely. There is no password recovery in this version.

Click the avatar or drop a JPEG, PNG or WebP photo on it. Change your username or biography and save the profile. Your ID starts with your region code followed by seven digits. The developer invitation assigns 🇺🇳 World automatically and allows editing the ID, using a GIF up to 750 KiB and choosing a solid, rainbow, white or custom animated border. The existing developer settings switch does not grant these privileges.

### ☁️ Take your settings with you

Signing in enables automatic encrypted backups of the same settings and media included in a transfer key. On a new device, confirm before replacing local data. Cancelling pauses sync. Use the profile buttons to choose which copy to keep. Changes on another device are not silently applied. The existing offline transfer key still works.

Check the save status before closing the tab or signing out. Free hosting has shared storage and request limits. Large media libraries may not fit. Keep an independent transfer key. Signing out leaves local settings in place. The account interface uses Russian or English fallback.

### 🌕 Luna reissue

All eleven Luna editions, including 0/10, require new codes. Previous codes, recovery keys and receipts no longer work in this version. Save your new recovery key separately. Previously installed older builds may still display offline receipts. Other wallpapers, including seasonal rewards, are unaffected.

No new Chrome permissions. See [Privacy](https://github.com/kit228221227/SearchSwitch/blob/main/PRIVACY.md) before signing in.

## 1.21.0

### 🔎 DeepSeek

Enable **DeepSeek** under **Settings → Search engines**. Select the whale icon to open DeepSeek Chat with your query and request web search. DeepSeek may require sign-in or manual submission. The official icon is bundled locally. No new Chrome permissions are required.

### 🎨 Quote colours

Choose **Settings → Interface → Quote colour** to change the line below the title, including custom messages and random quotes. Reset restores automatic contrast against the wallpaper.

### 🔖 Your shortcuts

New installations and full resets start with an empty shortcut list. Use **Settings → Shortcuts → Show shortcuts** to hide the entire row without deleting anything. The separate control for the add buttons is still available. Upgrading preserves existing shortcuts, folders and visibility preferences.

### 📦 Installation and updates

The extension now lives in the **SearchSwitch** folder. For a new installation, extract the ZIP and load the folder containing **manifest.json**. For an update, copy its contents into the folder Chrome already loads, then click **Reload** at `chrome://extensions/`. Keep that folder path unchanged to preserve your profile settings.

## 1.20.0

### 🌕 Activate once, keep your wallpaper offline

Open **Settings → General → Enter promo code** and enter a Luna code while online. The server accepts the first successful claim. A signed receipt lets SearchSwitch display that edition offline. If the connection drops during activation, enter the same code again in the same profile.

### 🔑 Save your recovery key

After activation, open **Luna recovery keys** in the promo dialog. Keep a private copy of each key before uninstalling or changing profiles. To restore an edition on another device, enter its recovery key in the same field while online. Anyone with that key can restore the wallpaper. Keep it separate from the settings transfer key.

Resetting preferences keeps the receipts. Exported settings exclude the receipts, recovery keys and installation identifier. Old settings files cannot unlock Luna editions. Existing seasonal Limited wallpapers keep their previous behaviour.

### 📦 Upgrading from 1.19.0

Earlier versions used local flags and could not establish global ownership. If you already have a legacy edition, use the recovery key issued by the maintainer, or redeem your original code if it is still unclaimed. Old builds remain offline and cannot be remotely revoked.

### 🔒 Privacy

Luna contacts the SearchSwitch service on Cloudflare only during activation or recovery. It uses a random installation identifier. No account, payment details, email address, search query or location is needed. The service does not collect donations. Blocking a code stops future redemption or recovery. Existing offline receipts continue to work.

No new Chrome permissions.

## 1.19.0

### 🌕 Luna · Eleven numbered editions

Each private code unlocks one palette, numbered **1/10 through 10/10** or **0/10** on a crimson badge. Use **General → Enter promo code** and then select your edition under **Wallpaper**. The series is reserved for a future supporter programme for contributions above ₽100. SearchSwitch does not take payments or verify donations.

A 4096 × 2048 lunar map wraps around a shaded sphere. The illuminated fraction follows an approximate lunar model. The Moon's position is projected into the visible wallpaper using the forecast city's coordinates, or a geocentric view when no city is set. The composition keeps the Moon visible even below the horizon. Position updates once a minute while the tab is visible. This is a decorative sky, not a precision sky chart.

Version 1.19.0 used profile-local redemption. Since 1.20.0, use the separate Luna recovery key for each edition.

### ⭐ Independent bookmarks bar

Enable **Interface → Bookmarks bar** to show the bar on SearchSwitch tabs. Use the menu on the right or right-click the bar to create HTTPS bookmarks and nested folders. Leave a bookmark's name blank for an icon-only link. Search by name or URL, drag to reorder, drop onto a folder, edit, cut and paste, sort, open a group or undo the last change. Right-click a link for opening and copying options. Chrome may block multiple windows.

This local bar follows SearchSwitch colours. It does not read, edit or sync Chrome bookmarks, replace Chrome's toolbar, or reproduce browser-only commands and custom Chrome theme assets. Use the settings transfer key to move bookmarks between devices.

Under **Interface**, enable the bookmarks bar and select its background colour. Choose **Eyedropper** to sample a visible pixel from Chrome or elsewhere on screen. Escape cancels the selection. Only the chosen colour is saved. Labels adapt to the background, and **Reset** returns the bar to the current theme. The manual colour picker remains available when the eyedropper is unavailable.

### 🖼️ Wallpaper library

New uploads keep earlier images, GIFs and videos. Create folders under **Wallpaper**. Drag an upload onto a folder or **Home**, or choose a destination and press **→**. Click its thumbnail to use it. Deleting a folder returns its wallpapers to Home. Removing a file deletes that upload. The transfer key includes the library and can become very large. Imports accept up to 330 million characters.

### 🌦️ Motion and service icons

Spring Forest uses a cached tree layer and browser animation frames targeting 60 fps. Actual frame rate depends on display refresh, device load and motion preferences. VK Music now uses its official bundled icon. Built-in search providers are checked for a logo during regression tests.

No new Chrome permissions.

Lunar imagery courtesy of [NASA Goddard's Scientific Visualization Studio, NASA/GSFC/Arizona State University](https://science.nasa.gov/svs/cgi-moon-kit/). The [VK Music icon](https://music.vk.com/favicon.ico) belongs to its owner. No affiliation or endorsement is implied.

## 1.18.0

### 📅 Your week on the new tab

Enable **Settings → Widgets → Calendar** and choose one to seven upcoming dates. Pick the weekdays you want to see. For example, select five days and turn off Saturday and Sunday for a workweek view. Today's date is highlighted when included. Drag the calendar using the widget layout editor.

The calendar follows your region and time zone. It marks New Year's Day and selected fixed-date celebrations for all 20 supported regions. It does not list every public holiday or substitute day off. Event and holiday markers appear next to the relevant dates. The optional New Year theme adds a snowflake and seasonal colours. All three widgets follow the extension theme and respect the clock colour override.

Enter a date and title under **Widgets** to add an event. Use **Delete** next to an event to remove it. Hiding the widget keeps your events. They stay local and are included in settings transfers.

### 📁 Folder previews and icons

Folders show the first nine shortcuts in their current order. Right-click a folder, press **Shift + F10** on it or choose **Edit** beside its name under **Shortcuts**. Rename it or choose, paste or drop an image up to 10 MB for a static cover. Restore the default to show the preview grid again.

### 🔎 Search controls and VK Music

**Search suggestions** is now in **Settings → Search engines**. Recent searches remain a separate control under **General**. Existing choices are preserved.

Enable **VK Music** under **Search engines** to open VK audio search. It is hidden on new installs and upgrades. VK may require sign-in before displaying results.

### ↩️ Reset settings

At the bottom of **General**, choose **Reset all settings**. Read the warning and wait ten seconds before confirming. Cancelling leaves everything in place. Reset removes preferences, recent searches, events, shortcuts, custom providers and uploaded files. Earned Limited wallpapers stay unlocked. Save a private transfer key first if you need a backup.

No new Chrome permissions.

## 1.17.0

### ✨ 1.17.0 refinements

Suggestions now open above floating widgets. The tagline adjusts its text colour to the background, including uploaded images and moving wallpapers. Steam uses the official store favicon, bundled locally.

A valid one-time promo code also unlocks **New Year 2026** outside the December event. Use **Settings → General → Enter promo code** at the bottom of the page, then choose the wallpaper in **Wallpaper**. Redemption is checked locally per browser profile. A profile that already owns the wallpaper cannot redeem it again.

### 🔎 Search as you type

Start typing for local suggestions from built-in phrases, enabled service names and shortcut names. Use ↑ and ↓ to highlight a suggestion, Enter to submit or Escape to dismiss. SearchSwitch sends no keystrokes to a suggestion service. Chrome remains the default search option.

Turn suggestions on or off under **Settings → Search engines** and manage recent searches separately under **General**. Recent searches are off by default. When enabled, the last 20 distinct regular queries of up to 256 characters stay on this device. Focus the empty field to see recent searches. Clear the list or switch it off to erase it. Private searches skip both features.

### 🎄 New Year 2026

Click the tree in the lower right on seven different days in December 2026. A daily wish appears and is read aloud if speech synthesis is available. The tree extends above accumulating snow. Hide it in **New Year mode**.

On **31 December 2026**, click the tree after collecting all seven wishes. If that day brings your seventh wish, click again to light the tree. The yellow **Limited** badge marks your new winter landscape in **Wallpaper**. The sun and moon move with local time. The event closes at midnight as 1 January begins.

### 🌱 Spring Forest

See **Atmosphere** above for the current Spring Forest unlock requirements.

Select **Spring Forest** in **Wallpaper**. It follows current conditions for your forecast city, independently of time of day. With the widget off, selecting the wallpaper asks for confirmation before using Open-Meteo. Without a city or forecast, the forest shows a neutral sky. Both earned wallpapers remain available after their deadlines.

### 🔑 Take your settings with you

Open **General → Transfer settings → Generate key**. Copy the selected text or download the key as a TXT file. Large keys are available by download. On the other device, paste the text or select the file and choose **Load settings**.

The key includes preferences, cities, shortcuts, custom services, uploaded media, event progress and seasonal awards. It excludes recent queries and Luna licences. Keep this unencrypted key private and import only trusted copies. Loading replaces settings. Save a backup first.

### 🎮 Steam

Enable **Steam** under **Search engines** to search the Steam store. It starts hidden for new and existing users.

No additional extension permissions.

## 1.16.0

### 🌧️ Rain and lightning

Open **Settings → Atmosphere → Rain** to adjust the number, size and speed of drops. Wind sends the rain diagonally from the upper right. Rain starts at 200% speed and goes up to 800%. It does not accumulate.

Enable **Thunderstorm** to see a branching bolt and a soft glow across the sky immediately. Lightning then strikes every 10 seconds, with an adjustable interval of 5 to 120 seconds. This update fixes an issue that kept the bolt hidden even while the animation was running.

A short crack and a low rumble follow each flash. Switch off **Thunder sound** to keep the visual effect alone. SearchSwitch generates thunder locally, independently of music. Chrome may require a click or key press on a new tab before sound can play.

Rain and lightning are off by default and pause when the tab is hidden, animations are off or reduced motion is enabled. Snow keeps its own settings.

### ✏️ Arrange settings

General and Interface now appear first. Click the version at the bottom of Settings five times to unlock **Developer mode** under **General**. Select the pencil to rearrange sections by dragging or using the up and down arrow keys. Changes save automatically. Select the check mark to finish, or restore the default order while editing.

Turning off Developer mode hides the pencil and keeps your layout. This setting only affects SearchSwitch.

### 📁 Move folders and shortcuts

Drag folders among shortcuts on the new tab or in **Settings → Shortcuts**. You can also focus a folder and press **Shift + arrow keys**.

Inside a folder, use **↗** to return a shortcut to the home screen. Or drag it outside the window, hold the mouse button down and drop it on another folder, a shortcut or empty space. Release over empty space to return it to the home screen. Press Escape during a drag to cancel.

No new Chrome permissions.

## 1.15.0


### 🍎 Apple services

Select **Settings → Services → Apple** for iCloud, Apple Music, Apple TV, Apple Podcasts, Apple Maps and the App Store. Apple Account is also available. Each tile opens a website. SearchSwitch does not access your Apple account.

### 🧩 Build your own panel

Choose **Custom** to combine Google, Yandex and Apple services. Use **Add service** for your own HTTPS link and an optional icon. Custom links use a static thumbnail or the first letter of the name. You can rename, edit, hide or remove them.

Drag tiles directly in the nine-dot panel, or focus a tile and press **Shift + arrow keys**. Each panel keeps a separate order. Reset restores the default layout and keeps your added services.

### 📁 Organise shortcuts

Use **Create folder** on the new tab or under **Settings → Shortcuts**. Drag a shortcut onto another to change its position on the new tab, in Settings or inside a folder. You can also use Shift + arrow keys. Drop a shortcut onto a folder to move it inside. Open the folder to launch a site, add a shortcut, rename the folder or delete it. Deleting a folder returns its shortcuts to the home screen.

You can also select a folder when editing a shortcut. Choose **Home** to move it back, or drag it to the Home section in Settings. Folders share the existing limit of 12 website shortcuts.

### 🎞️ Animated shortcut icons

Upload a GIF up to 10 MB and choose **Circle** or **Square** for each shortcut. The original GIF stays in local IndexedDB. A static frame is used in the settings list, when animations are disabled or when reduced motion is requested.

No new Chrome permissions.

## Weather and appearance

### 🌦️ A separate city for the weather widget

**Settings → Widgets → Automatic location** starts on and uses the city saved under **General**. Turn it off to search for a different city in any country. Press **Find** and choose a result. Both selections are saved locally, so you can switch back without changing your main city.

Selecting the forecast heading opens the active location settings. **Hide city in forecast** and the location blur apply to either mode. No device location or IP lookup is used.

### 🧩 Service icons

The Google, Yandex and Apple panels and their settings now use bundled service artwork. Yandex Documents uses the Yandex 360 favicon published by the service. Opening the panel does not request icons from the network.

### 🎨 Appearance

The Settings gear has a round outline. Custom accent colours now follow the theme’s visual hierarchy. Active switches use the selected colour, primary controls keep a subtle tint and secondary buttons retain their neutral backgrounds.

No new Chrome permissions.

## Layout and privacy

### 🌍 Flags and consistent menus

Language, region and time zone menus now show local flags, with a globe for UTC. Settings selectors share the same colours, spacing and selection styles on Chrome versions that support customisable selects.

### 🧭 Arrange your widgets

Use **Settings → Widgets → Position** to place the forecast above, left or right of the search bar. On narrow screens the side presets stack below the bar. Choose **Edit layout** to drag either enabled widget freely. Use Tab to select a widget, arrow keys to move it and Shift for finer adjustments. **Save** keeps the layout, **Reset** returns to the selected presets and Escape discards changes.

### 🔒 Privacy for screen sharing

Hide the city on the forecast from **Widgets** or **Privacy**. The Privacy section can also blur location fields, city results and website addresses in the shortcut and custom search forms. These are visual controls. They preserve saved values, and weather requests continue while weather is enabled.

### 🧩 Quick access to services

The nine-dot button beside Settings opens Gmail, Google Sites, Google Drive, Google Docs, Chrome Web Store and YouTube by default. Choose **Settings → Services** to choose Google, Yandex, Apple or Custom, enable more links, hide the panel or reorder entries with the handles or arrow keys. Each catalogue remembers its own choices. The panel uses local artwork and ordinary links. It does not read accounts, messages or files. No new Chrome permissions.

## Widget settings

### 🕒 A clock that fits your layout

Open **Settings → Widgets** to choose a centred clock above the forecast or a compact clock beside the logo. Stretch the digits vertically, pick a colour or reset it to match the theme. The clock starts on and can be hidden independently.

### 🌦️ A forecast for your city

Under **Settings → General**, select a region, enter a city, press **Find** and choose a result. Enable **Weather** in **Widgets**. Show one to seven days with daily highs, then choose whether to include lows, precipitation probability and maximum wind speed. Select the city on the forecast to change it.

Weather starts off. City search sends the entered city and interface language to Open-Meteo. The General form also includes the region code. Forecast requests use rounded city coordinates and your selected time zone. Forecasts are cached locally for 30 minutes. Weather data by [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with place names from [GeoNames](https://www.geonames.org/). The widget formats and rounds values for display.

### 🌍 Regional preferences

Choose from 20 regions separately from the interface language. SearchSwitch uses the browser locale for the initial selection, with Russia as the fallback. No IP lookup or device location permission is needed. General settings include time zone, 12/24-hour time, date and number formats, and Celsius or Fahrenheit. The default time zone follows your device. Changing regions clears the General city and keeps the separate weather city.

### 🌈 Two new wallpapers

**Rainbow** places a soft arc over layered hills. **Prism** traces a spectrum of light across a dark sky. Both are available outside the Russia and Belarus regions. Switching to either region while using one of these backgrounds restores Aurora.

### 🌐 Icons for new shortcuts

When saving a shortcut without an uploaded or bundled icon, SearchSwitch can ask Chrome for temporary access to that specific HTTPS site. It requests only the site's `/favicon.ico`, without cookies, shortcut paths or query parameters, and saves a small PNG locally. If access is declined or the image is unavailable, the shortcut still works with Chrome’s local icon or a text fallback. Reopen an older shortcut and save it to retry. Uploaded icons take priority.


### 🖱️ Edit shortcuts in place

Right-click a shortcut or focus it and press **Shift + F10**. Choose **Edit** to change its name, HTTPS address or icon, or **Delete shortcut** to remove it. Editing keeps the shortcut in its original position, even when all 12 slots are full.

### ✨ A cleaner new tab

Under **Settings → Shortcuts**, hide the **Add shortcut** and **Create folder** buttons while keeping existing shortcuts visible. You can still add shortcuts in Settings.

### 💬 Labels and messages

The private search switch has a shorter label. The random message collection now includes 23 messages, with one revised quote and a new line about a diffractometer.

## More features

### 🎄 Winter details

The magnifying glass and blue arrows now wear a small Santa hat. With snow enabled, flakes collect along the bottom of the tab and gradually melt. Turn off **Snow accumulation** under **New Year mode** to hide the snowbank while snow keeps falling. Reduced motion is respected.

### 🎨 Settings and accent colour

Each of the eleven colour-coded sections opens on a separate screen. Use the back arrow or Escape to return to the same position in the settings list. Under **Interface**, pick a swatch or a custom colour for accents, switches and sliders. **Reset** restores the original theme colours. The bottom of Settings shows SearchSwitch 1.20.0 and links to [technical support](https://github.com/kit228221227/SearchSwitch/issues).

### 📷 Drop or paste files

Drop a photo onto the search bar or paste it with Ctrl+V (⌘V on macOS). Review the preview before selecting **Send to Google Lens**. Ordinary text paste still works. Image search remains unavailable in private search mode.

Drop files on the larger upload buttons for tab icons, service icons, shortcuts, wallpapers, music and image search. You can also focus an upload button and paste a compatible file. The same file limits apply as in the picker.

### 🌍 Six new languages

🇳🇱 Nederlands · 🇹🇭 ไทย · 🇰🇷 한국어 · 🇹🇷 Türkçe · 🇿🇦 Afrikaans · 🇧🇮 Ikirundi

Choose from 20 locales in **General → Language**.

## More features

### 🕒 Scheduled themes

Choose **Settings → Interface → Scheduled** to use a light theme from 07:00 to 18:00 and a dark theme at other times. Both local times are adjustable. Overnight schedules work too. Existing theme choices stay in place.

### ❄️ Winter effects

- Turn on Blizzard to send snow diagonally from the upper right. Set speed from 25% to 400%, independently of size and count.
- Screen frost starts after 9 minutes 30 seconds from opening the tab and gradually covers it over 30 seconds. Left-click anywhere to shatter it. It appears once per tab load, with no countdown. Turn it off under Wallpaper.
- Reduced motion and disabled animations suppress moving snow and falling shards.

### 🎵 Music

Music starts disabled. Turn it on or choose an instrumental loop. The visible tab tries to play on entry. If Chrome blocks playback, click Play music. Switching tabs or opening voice input pauses playback.

| Track | Sound |
| --- | --- |
| Blue Hour | Slow electric keys and soft chords |
| Afterglow | Syncopated keys and a bass pulse |
| ❄ Midnight Bells | New Year bells over warm chords |
| ❄ Sleigh Ride | Bright winter melody and sleigh percussion |

Upload one compatible audio file up to 50 MB. It stays in local IndexedDB until replaced or removed. Adjust volume and speed or restore 25% volume and 1× speed. Turn off **Music visualizer** to hide the spectrum without stopping playback.

### 📷 Image search

Click the camera and preview a JPEG, PNG or WebP up to 10 MB. Only **Send to Google Lens** submits the resized JPEG to Google, regardless of the text search provider. The image is not saved by SearchSwitch. The upload is disabled for private searches. Google can change its web upload form.

### 🎧 Music search

Enable VK Music, Spotify, Apple Music or Yandex Music under Search engines. All four are initially hidden, including on upgrade. SearchSwitch opens the service’s search page. Playback and availability depend on the service and region.

### ⚙️ Settings

The installed version appears at the bottom of Settings.

## 🎤 Voice and language

### 🎙️ Voice input

Choose a service and click the microphone beside the search button. Select **Start dictation** and allow microphone access if Chrome asks. Speak once, then review the text in the search bar. Press Enter or click the arrow when you’re ready to search.

- Dictation appends text to your current query. It never submits automatically.
- Stop recording with **Stop** or dismiss the dialog to cancel.
- Recognition uses the interface language. Availability depends on Chrome, language support and network access. The keyboard remains available.

### 🎙️ Voice conversations

Open the microphone menu and choose **Voice conversation · Gemini Nano** when available. Speak for up to 30 seconds or select **Stop** to finish a turn. Chrome’s built-in model processes the recording, and a local voice reads the answer. Press the button again for a follow-up. Close the dialog or leave the tab to end the session.

- This is a separate Chrome assistant, independent of the selected search service. It never receives your search field.
- The button requires an installed, audio-capable model and a local voice. It shows the response language and can fall back to English. SearchSwitch does not download the model.
- Links that only opened the home pages of Alice, ChatGPT and Claude have been removed. Direct launch of Alice, Google Search Live and Gemini Live is unavailable in this extension.
- Dictation still adds editable text to the search field without submitting it.

### ❄️ Snow controls

Under **Settings → Atmosphere**, enable snow. Adjust the sliders to preview changes. Select **Restore defaults** to reset all three sliders.

| Setting | Range | Default |
| --- | --- | --- |
| Snowflake count | 1–150 | 36 |
| Snowflake size | 50–300% | 100% |
| Snow speed | 25–400% | 100% |

Animations must be enabled and the system reduced motion preference must be off for snow to appear.

### 🌍 Language selection

Choose **Settings → Language**. The first launch follows a supported browser language and otherwise uses Russian. A manual selection is saved locally.

🇷🇺 Русский · 🇺🇦 Українська · 🇬🇧 English (UK) · 🇺🇸 English (US) · 🇵🇱 Polski · 🇧🇾 Беларуская<br>
🇩🇪 Deutsch · 🇫🇷 Français · 🇦🇲 Հայերեն · 🇰🇿 Қазақша · 🇨🇳 简体中文 · 🇵🇹 Português · 🇪🇸 Español · 🇯🇵 日本語<br>
🇳🇱 Nederlands · 🇹🇭 ไทย · 🇰🇷 한국어 · 🇹🇷 Türkçe · 🇿🇦 Afrikaans · 🇧🇮 Ikirundi

### 💬 Random messages

The collection includes 23 messages. Choose **Settings → Text below the logo → Random message** to see a message when you open a tab.

### 🔒 Voice privacy

Chrome may send audio to a remote recognition service, including when private search is selected. SearchSwitch does not save audio or transcripts. The selected search service receives your query only when you submit it. The separate Gemini Nano conversation runs on the device.


## ✨ Key Features

### 🔍 Search Experience
- Instant search engine switching.
- Support for Chrome's default search engine.
- 18 integrated search, music and AI services.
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
DeepSeek | AI search (optional)
GigaChat | AI chat with confirmed clipboard handoff (optional)
DNS | Product search (optional)
ChatGPT| AI
Gemini| AI
Grok| AI
Claude| AI
Perplexity| AI Search
YouTube| Video Search
Wikipedia| Encyclopedia
Ozon| Shopping
Kinopoisk| Film and TV
Steam| Game store
VK Music| Music
Spotify| Music
Apple Music| Music
Yandex Music| Music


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
8. Select the extracted `SearchSwitch` folder containing `manifest.json`.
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
- Storage, search and favicon permissions. Site access for downloading shortcut icons is optional. Dictation uses browser microphone consent and may involve cloud processing.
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

[SearchSwitch Alpha 2.0](releases/2.2.0.md) · [SearchSwitch Alpha 1.5](releases/2.1.0.md) · [SearchSwitch Alpha 1.0](releases/2.0.0.md) · [SearchSwitch 1.22.0 — Accounts and cloud backup](releases/1.22.0.md) · [SearchSwitch 1.21.0 — DeepSeek, quote colours and shortcuts](releases/1.21.0.md) · [SearchSwitch 1.20.0 — One-time Luna codes](releases/1.20.0.md) · [SearchSwitch 1.19.0 — Luna, bookmarks and wallpaper folders](releases/1.19.0.md) · [SearchSwitch 1.18.0 — Calendar, folders and search controls](releases/1.18.0.md) · [SearchSwitch 1.17.0 — Search suggestions and Limited wallpapers](releases/1.17.0.md) · [SearchSwitch 1.16.0 — Rain, settings and shortcut folders](releases/1.16.0.md) · [SearchSwitch 1.15.0 — Custom services and shortcut folders](releases/1.15.0.md) · [SearchSwitch 1.14.3 — Service icons and weather locations](releases/1.14.3.md) · [SearchSwitch 1.14.2 — Widget layouts, privacy and services](releases/1.14.2.md) · [SearchSwitch 1.14.1 — Clock, weather and regional settings](releases/1.14.1.md) · [SearchSwitch 1.14.0 — Shortcut controls](releases/1.14.0.md) · [SearchSwitch 1.13.1 — Settings navigation and effect controls](releases/1.13.1.md) · [1.13.0](releases/1.13.0.md) · [1.12.0](releases/1.12.0.md) · [1.11.0](releases/1.11.0.md) · [1.10.0](releases/1.10.0.md) · [1.9.0](releases/1.9.0.md)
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

### Flag assets

Time zone country codes come from the public-domain [IANA zone table](https://data.iana.org/time-zones/tzdb/zone.tab) and [time zone aliases](https://data.iana.org/time-zones/tzdb/backward). The bundled [Twemoji Country Flags font](https://github.com/talkjs/country-flag-emoji-polyfill) uses Twemoji artwork under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [bundled licence](SearchSwitch/icons/flags-LICENSE.md).

See [service icon sources](SearchSwitch/logos/services/SOURCES.md) for attribution.
