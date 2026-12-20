"""Update only the public video ID, never expose the API key."""
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

def valid_id(value):
    return isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_-]{11}", value) is not None

def get_live_id(key):
    query = urllib.parse.urlencode({
        "part": "id", "channelId": "UCdJIZgpT6ZMUjU2GsbmGRuw",
        "eventType": "live", "type": "video", "videoEmbeddable": "true",
        "maxResults": "1", "key": key,
    })
    try:
        with urllib.request.urlopen("https://www.googleapis.com/youtube/v3/search?" + query, timeout=25) as response:
            data = json.load(response)
    except urllib.error.HTTPError as exc:
        # Do not print a URL, request or exception containing the secret.
        raise SystemExit("YouTube API request failed (HTTP %s); keeping previous ID." % exc.code) from None
    except Exception:
        raise SystemExit("YouTube API request failed; keeping previous ID.") from None
    items = data.get("items")
    if not isinstance(items, list):
        raise SystemExit("Unexpected YouTube API response; keeping previous ID.")
    if not items:
        return None
    result = items[0].get("id", {}).get("videoId")
    if not valid_id(result):
        raise SystemExit("Invalid video ID returned; keeping previous ID.")
    return result

def main():
    mode = os.environ.get("MODE", "lookup")
    if mode == "clear":
        result = None
    elif mode == "manual":
        result = os.environ.get("VIDEO_ID", "").strip()
        if not valid_id(result):
            raise SystemExit("Manual mode requires a valid 11-character YouTube video ID.")
    elif mode == "lookup" or not mode:
        key = os.environ.get("YOUTUBE_API_KEY", "")
        if not key:
            raise SystemExit("Add the YOUTUBE_API_KEY repository secret before enabling automatic lookup.")
        result = get_live_id(key)
    else:
        raise SystemExit("Unknown mode.")
    Path("youtube-live.json").write_text(json.dumps({"videoId": result}, indent=2) + "\n")
    print("Livestream ID updated." if result else "No current livestream ID.")

if __name__ == "__main__":
    main()
