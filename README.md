# Living for TizenBrew

Install once using Add GitHub Module: `derj90/living-tizen@v0.3.0`.
This fixed bootstrap checks the public stable manifest on each open and loads release-tagged JavaScript through TizenBrew's local module proxy. It preserves local storage and the module identity. The base UI shell and bundled 0.3.0 recovery remain pinned. Release tags must never be moved. Publish new compatible living.js in a new version tag first, verify CDN delivery, then update channel.json on main. No personal data or credentials are stored in the repo.

Settings: Update clears any recovery pin and reloads; Previous version pins last known successful release or bundled baseline. Recovery is automatic on script load failure or pre-ready timeout; does not guarantee recovery from every runtime fault. Back/Red work while the bootstrap loads. TizenBrew settings changes are requests without acknowledgement. TV boot is distinct from TizenBrew autolaunch. Verify on actual TV.

## 0.4.0
Local inline SVG brand-style artwork and redesigned tiles, no remote icon services. All previous update, navigation and recovery controls preserved. The visual skin is loaded from the versioned living.js for compatibility with the installed 0.3.0 bootstrap. Brand names belong to their owners.

## 0.4.1
Adds an opt-in TizenTube return-gesture trial in Settings. Normal TizenTube remains unchanged. The trial loads a pinned GPL-3.0 fork bundle; short Return stays native and repeated Return held for 1.1 seconds navigates to the installed v0.3.0 Living bootstrap. Source: https://github.com/derj90/living-tizentube/tree/living-return. Physical remote and navigation still require on-TV validation.

## 0.4.2
TizenTube defaults to the patched module. Ordinary Return is preserved; Return when the YouTube guide has focus and native exit commands navigate to the general TizenBrew menu. Settings retains the original module. Physical TV validation remains pending. No persistent autolaunch setting is changed.

## 0.4.3
Restores the known working 0.4.0 menu and original installed TizenTube launch path. Removes experimental Return navigation from the stable channel following a reported black screen. No autolaunch changes. Cold-start behavior of TizenBrew itself remains separate and requires physical TV verification.

## 0.4.4
Adds the IPTV tile in Living. Opens the installed StremioK module or requests its installation through TizenBrew. On first launch from Living, an empty single/default profile receives two public M3U sources (M3U.CL Chile and TDTChannels); existing playlists and multiple/kids profiles are not changed. The one-time marker respects later deletion. Seeding is restricted to the shared TizenBrew origin and StremioK 2.4.x. No account credentials or paid services are included. Regional availability and individual streams vary. Physical TV validation pending. Tests: node test-iptv.cjs; node test-bootstrap.cjs.

## 0.4.5
Adds a curated 12-channel entertainment M3U, verified to return HLS manifests from the home PC on 2026-12-09 (not full TV playback). Source discovery: iptv-org/iptv Spanish playlist; free FAST and broadcaster streams only. Existing playlists are preserved and the new playlist is inserted once for an eligible single profile when IPTV is opened. Adds an official Pluto TV Chile shortcut (native app if available, otherwise Tizen web launch; TV support unverified). No third-party Pluto session redirector or geographic bypass is included.

## 0.4.6
Adds a Series 24/7 submenu of ten official Pluto TV LATAM channel pages. Each was checked from the home PC for an HTTP 200 and matching page title on 2026-12-09. These are official web player shortcuts, not standalone IPTV streams. TV browser playback and app-control support are not yet validated. Return in the submenu takes the user to the Living home; full Pluto TV remains in Settings. Existing IPTV lists and YouTube launch unchanged.

## 0.4.7
Cross-referenced IPTV-org Spanish playlist with animation, classic, comedy, series, movies, entertainment and kids categories. Expanded the entertainment playlist from 12 to 22 entries; ten new HLS manifests returned valid responses from the home PC on 2026-12-09. Expanded official Pluto LATAM shortcuts from ten to eighteen, arranged in two pages (nine channels and a page switch). Eight new official channel pages returned HTTP 200 with matching titles from the home PC. No new installation or credentials required. Playback on the Samsung and individual program language/availability remain to be checked. Anime Vision and Anime Vision Classics were excluded because their streams returned HTTP 504.

## 0.4.8
Adds the entire live Spanish-language IPTV-org playlist (2,462 entries when counted on 2026-12-09), using the upstream URL rather than a static copy. Added once upon launching IPTV from Living in the eligible default profile. Preserves existing curated, Chilean and other user playlists and their settings. Channel count may change; availability and individual playback are not guaranteed. Category metadata is retained by the upstream playlist.

## 0.4.9
Removes the separate Series 24/7 browser submenu. Adds the 18 corresponding public Pluto TV LATAM channels to StremioK as a single M3U group named Series 24/7, using URLs from IPTV-org's Spanish playlist. Each official channel page and the corresponding HLS master and media playlist responded from the home PC; physical Samsung playback is not verified. The third-party upstream redirects may change or fail, and regional availability may vary. No tokens or session URLs are stored. All existing playlists and user settings are preserved.

## 0.4.10
Adds two live upstream M3U catalogs to the same StremioK IPTV browser: Plex Mexico (277 entries) and Samsung TV Plus Spain (195 entries) via BuddyChewChew/app-m3u-generator. Counts as of 2026-12-09, not unique or guaranteed playable. Seven sampled HLS responses succeeded on the home PC; Plex Mr. Bean returned 404. Catalog regions and individual channel audio may differ. Existing lists are preserved. No separate app, server or account required for the playlist integration. FastChannels is a server-based aggregator and was not installed. IPTVListaLibre and Nexonic were reviewed but not added in this release to avoid further redundant catalogs.

## 0.4.11
Adds Public Domain Movies (official Stremio addon) and Internet Archive Movies & Shows as VOD addons in the same StremioK default profile. Preserves all previously installed addons and IPTV lists, including Cinemeta/OpenSubtitles defaults when no list was saved. The official manifest and 34-item first catalog page responded from the home PC; a sample public-domain film MP4 from Archive.org returned HTTP 206. Series playback, other titles, audio languages and Samsung playback remain unverified. These are public-domain/archive sources, not a comprehensive modern film/series subscription.

## 0.4.12
Configures StremioK's supported native three-pane IPTV browser rather than the default poster rows. Sports and radio are included in IPTV. Uses the existing group-priority setting to prioritize series, animation, kids, comedy, movies, cine, comedia, humor, music, sports, news and classic groups, and alphabetical channel sorting. Retains every playlist, existing favorites, other preferences, and future user changes after the one-time migration. Provider-specific group names and duplicate sources remain; no claim of a normalized or fully verified catalog. Physical TV appearance still requires verification.

## 0.4.13
Normalizes six Living-managed M3U sources into consistent numbered Spanish categories, using original public stream URLs, logos and EPG metadata. The generator retains playlist entry order to preserve StremioK channel IDs as far as possible; StremioK deduplicates identical name/group/stream/header combinations across lists. On 2026-12-09: 3,627 mirrored entries from 3,640 source entries. Thirteen credential-like or protected entries are not mirrored; their original lists can be restored in Living Settings. Plex Mexico (277 entries) remains on its original provider list because its source includes tokenized URLs and provides no genre metadata. Existing custom or group-filtered playlists are not replaced. Original playlist URLs and group priority are backed up locally; Settings > Restore IPTV reverses the migration without deleting user playlists. A daily GitHub Actions workflow refreshes the catalog, retaining the last published copy if a fetch fails. Workflow execution and physical Samsung rendering are not yet verified.
