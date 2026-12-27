(() => {
  "use strict";
  const YOUTUBE_CHANNEL = "https://www.youtube.com/@VoydWolfCrew/live";
  const UPLOADS = "https://www.youtube.com/embed/videoseries?list=UUdJIZgpT6ZMUjU2GsbmGRuw";
  const DATA = "https://raw.githubusercontent.com/Jamesw212/jamesw212.github.io/main/youtube-live.json";
  const domain = location.hostname || "jamesw212.github.io";
  const el = id => document.getElementById(id);
  const player = el("stream-player");
  const chat = el("stream-chat");
  const placeholder = el("chat-placeholder");
  const buttons = [...document.querySelectorAll("[data-platform]")];
  const params = new URLSearchParams(location.search);
  let platform = params.get("platform") === "youtube" ? "youtube" : "twitch";
  let manualId = videoId(params.get("video") || "");
  let detectedId = null;
  let generation = 0;
  let currentView = "";

  function videoId(value) {
    const text = String(value || "").trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
    try {
      const url = new URL(text);
      if (!["https:", "http:"].includes(url.protocol)) return null;
      const host = url.hostname.toLowerCase();
      const parts = url.pathname.split("/").filter(Boolean);
      let id = null;
      if (host === "youtu.be") id = parts[0];
      if (["www.youtube.com","youtube.com","m.youtube.com"].includes(host)) {
        if (parts[0] === "watch") id = url.searchParams.get("v");
        else if (["live","embed","shorts"].includes(parts[0])) id = parts[1];
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id || "") ? id : null;
    } catch { return null; }
  }
  function setSrc(frame, src) {
    if (src && frame.getAttribute("src") !== src) frame.setAttribute("src", src);
    if (!src) frame.removeAttribute("src");
  }
  function updateUrl() {
    const url = new URL(location.href);
    if (platform === "youtube") url.searchParams.set("platform", "youtube");
    else url.searchParams.delete("platform");
    if (manualId) url.searchParams.set("video", manualId);
    else url.searchParams.delete("video");
    history.replaceState(null, "", url);
  }
  function setText(id, value) { el(id).textContent = value; }
  function setLink(id, href, label) {
    const target = el(id); target.href = href; target.textContent = label;
  }
  function render() {
    const id = manualId || detectedId;
    const key = platform === "twitch" ? "twitch" : "youtube:" + (id || "uploads");
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.platform === platform));
    el("youtube-tools").hidden = platform !== "youtube";
    if (key === currentView) return;
    currentView = key;
    // Replacing iframe src stops playback on the previous platform.
    if (platform === "twitch") {
      setText("player-title", "Twitch stream");
      setText("chat-title", "Twitch chat");
      player.title = "Jamesw212 Twitch stream"; chat.title = "Jamesw212 Twitch chat";
      setSrc(player, "https://player.twitch.tv/?channel=voydwolfcrew&parent=" + encodeURIComponent(domain) + "&autoplay=false");
      setSrc(chat, "https://www.twitch.tv/embed/voydwolfcrew/chat?parent=" + encodeURIComponent(domain) + "&darkpopout");
      chat.hidden = false; placeholder.hidden = true;
      setLink("stream-direct", "https://www.twitch.tv/voydwolfcrew", "Open on Twitch ↗");
      setLink("chat-direct", "https://www.twitch.tv/voydwolfcrew/chat", "Open chat ↗");
      setText("stream-status", "Watch live when James is broadcasting on Twitch.");
    } else {
      setText("player-title", id ? "YouTube livestream" : "YouTube · latest uploads");
      setText("chat-title", "YouTube chat");
      player.title = "Jamesw212 YouTube stream"; chat.title = "Jamesw212 YouTube live chat";
      const watch = id ? "https://www.youtube.com/watch?v=" + id : YOUTUBE_CHANNEL;
      setSrc(player, id ? "https://www.youtube.com/embed/" + id + "?autoplay=0" : UPLOADS);
      const mobile = matchMedia("(max-width: 760px)").matches;
      const hasChat = !!id && !mobile;
      chat.hidden = !hasChat; placeholder.hidden = hasChat;
      setSrc(chat, hasChat ? "https://www.youtube.com/live_chat?v=" + id + "&embed_domain=" + encodeURIComponent(domain) : null);
      setLink("stream-direct", watch, "Open on YouTube ↗");
      setLink("chat-direct", hasChat ? "https://www.youtube.com/live_chat?v=" + id + "&is_popout=1" : watch, "Open chat ↗");
      setText("stream-status", id ? "Stream loaded. If chat is unavailable, open YouTube directly." : "No livestream ID is available yet. Showing the latest uploads. Open YouTube Live or paste a stream link below.");
    }
  }
  async function refreshDetected() {
    if (platform !== "youtube" || manualId) return;
    const attempt = ++generation;
    try {
      const response = await fetch(DATA, {cache:"no-store", signal:AbortSignal.timeout(10000)});
      if (!response.ok) return;
      const data = await response.json();
      if (attempt !== generation || manualId || platform !== "youtube") return;
      detectedId = videoId(data.videoId);
      render();
    } catch { /* direct link and latest uploads remain available */ }
  }
  function choose(next) {
    platform = next;
    ++generation;
    updateUrl();
    render();
    refreshDetected();
  }
  for (const button of buttons) button.addEventListener("click", () => choose(button.dataset.platform));
  el("youtube-form").addEventListener("submit", event => {
    event.preventDefault();
    const id = videoId(el("youtube-url").value);
    const error = el("youtube-error");
    if (!id) { error.textContent = "Enter a valid YouTube watch/live URL or 11-character video ID."; error.hidden = false; return; }
    error.hidden = true; manualId = id; choose("youtube");
  });
  el("youtube-auto").addEventListener("click", () => {
    manualId = null; el("youtube-url").value = ""; el("youtube-error").hidden = true;
    choose("youtube");
  });
  const media = matchMedia("(max-width: 760px)");
  media.addEventListener("change", () => { if (platform === "youtube") { currentView = ""; render(); } });
  if (manualId) el("youtube-url").value = manualId;
  render();
  refreshDetected();
  setInterval(refreshDetected, 60000);
})();
