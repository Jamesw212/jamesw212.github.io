# VoydWolf Crew — Jamesw212 Gaming
GitHub Pages website at https://jamesw212.github.io.

## Pages
- index.html: command deck, gamer activity, game genres and streaming links
- card.html: shareable digital gamer card
- live.html: switchable Twitch and YouTube players and chat
- latest.html: YouTube uploads
- titles.html: stream title, description and hashtag generator
- neon_clock.html: legacy neon clock (unchanged)

## Gamer card setup
The homepage and digital card embed Jamesw212’s public Exophase gamer card at https://card.exophase.com/2/0/32341.png?1797791182 and link to https://www.exophase.com/user/jamesw212/. Exophase serves the image; no private credentials or API keys are needed.

## Brand assets
The bridge image and both full-color wolf-compass logos are James’s supplied artwork. The original artwork is optimized for web delivery, with PNG icon variants.

## Before publishing
Check desktop/mobile navigation and the live embeds on the actual GitHub Pages domain after publishing.


## YouTube livestreams
Twitch uses the channel name. YouTube video and embedded chat need a specific livestream ID. Visitors can choose YouTube and paste the stream URL in the stream page to view and share that particular stream immediately. If no stream ID is configured, the page shows the latest uploads and a direct link to the channel's live page. Embedded YouTube chat is not supported on mobile web; direct links are provided.

### Set the livestream for all visitors
In GitHub Actions, run **Update YouTube live stream** with mode **manual** and the 11-character video ID. Run with mode **clear** to remove it when finished. Alternatively, edit youtube-live.json on main. The stream page reads the public JSON directly from GitHub and checks for changes every minute while the YouTube tab is active; GitHub's cache may add a short delay.

### Optional automatic detection
1. Enable YouTube Data API v3 in a Google Cloud project and create an API key restricted to that API.
2. In this repository's Settings > Secrets and variables > Actions, create the repository secret YOUTUBE_API_KEY. Do not put the key in public source code.
3. Add the repository Actions variable YOUTUBE_AUTO_LIVE with value true.
4. Run the update workflow manually in lookup mode to confirm success.

The workflow checks for an embeddable public live stream every 20 minutes (72 searches/day), then writes only the video ID when it changes. A GitHub Actions token commit does not trigger a Pages rebuild, so the stream page fetches the raw public JSON directly. Scheduled runs may be delayed; manual stream loading is available at any time.
