const d = (s) => atob(s);
const STORAGE_KEY = "hoerwerte_podcasts_v2";

const DEFAULT_PODCASTS = [
  { name: "c't 4004", url: d("aHR0cHM6Ly9jdC0zMDAzLnBvZGlnZWUuaW8vZmVlZC9tcDM=") }
];

function loadSavedPodcasts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return DEFAULT_PODCASTS.map(p => ({ ...p }));
}

function savePodcasts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(podcasts));
  } catch (e) {}
}

let podcasts = loadSavedPodcasts();

const PROXIES = [
  { type: "json_items", prefix: d("aHR0cHM6Ly9hcGkucnNzMmpzb24uY29tL3YxL2FwaS5qc29uP3Jzc191cmw9") },
  { type: "xml", prefix: d("aHR0cHM6Ly9hcGkuY29kZXRhYnMuY29tL3YxL3Byb3h5P3F1ZXN0PQ==") },
  { type: "json_contents", prefix: d("aHR0cHM6Ly9hcGkuYWxsb3JpZ2lucy53aW4vZ2V0P3VybD0=") },
  { type: "xml", prefix: d("aHR0cHM6Ly9jb3JzcHJveHkuaW8vP3VybD0=") }
];

const tabs = document.getElementById("tabs");
const managePanel = document.getElementById("managePanel");
const feedList = document.getElementById("feedList");
const manageMsg = document.getElementById("manageMsg");
const episodes = document.getElementById("episodes");
const statusEl = document.getElementById("status");
const errorBox = document.getElementById("errorBox");
const feedTitle = document.getElementById("feedTitle");
const feedInfoText = document.querySelector("#feedInfo span");
const moreContainer = document.getElementById("moreContainer");
const audioPlayer = document.getElementById("audioPlayer");
const nowPlaying = document.getElementById("nowPlaying");
const menuToggle = document.getElementById("menuToggle");
const navDropdown = document.getElementById("navDropdown");

let activePodcast = -1, cache = {}, visibleCount = 5, currentEpisodes = [], requestNumber = 0;
const PAGE_SIZE = 5;

function closeMenu() {
  navDropdown.hidden = true;
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = !navDropdown.hidden;
  navDropdown.hidden = isOpen;
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
});

document.addEventListener("click", (e) => {
  if (!navDropdown.hidden && !navDropdown.contains(e.target) && !menuToggle.contains(e.target)) {
    closeMenu();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

function switchView(viewName) {
  closeMenu();
  const views = ["podcasts", "tutorial", "about", "impressum"];
  views.forEach(v => {
    const el = document.getElementById("view-" + v);
    if (el) el.hidden = v !== viewName;
  });
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderTabs() {
  tabs.innerHTML = "";
  const allTab = document.createElement("button");
  allTab.className = "tab" + (activePodcast === -1 ? " active" : "");
  allTab.textContent = "Alle";
  allTab.addEventListener("click", showAll);
  tabs.appendChild(allTab);

  podcasts.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "tab" + (activePodcast === i ? " active" : "");
    b.textContent = p.name;
    b.addEventListener("click", () => selectPodcast(i));
    tabs.appendChild(b);
  });

  const manageTab = document.createElement("button");
  manageTab.className = "tab manage-btn" + (!managePanel.hidden ? " active" : "");
  manageTab.textContent = managePanel.hidden ? "+ Feeds verwalten" : "✕ Schließen";
  manageTab.addEventListener("click", toggleManagePanel);
  tabs.appendChild(manageTab);
}

function setActiveTab(idx) {
  activePodcast = idx;
  renderTabs();
}

function toggleManagePanel() {
  managePanel.hidden = !managePanel.hidden;
  manageMsg.innerHTML = "";
  if (!managePanel.hidden) renderFeedList();
  renderTabs();
}

function renderFeedList() {
  feedList.innerHTML = "";
  if (!podcasts.length) {
    feedList.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:6px 0">Keine Podcasts in der Liste.</div>`;
    return;
  }
  podcasts.forEach((p, i) => {
    const item = document.createElement("div");
    item.className = "feed-item";

    const info = document.createElement("div");
    info.className = "feed-item-info";
    const name = document.createElement("div");
    name.className = "feed-item-name";
    name.textContent = p.name;
    const url = document.createElement("div");
    url.className = "feed-item-url";
    url.textContent = p.url;
    info.append(name, url);

    const delBtn = document.createElement("button");
    delBtn.className = "btn-delete";
    delBtn.textContent = "Löschen";
    delBtn.addEventListener("click", () => deletePodcast(i));

    item.append(info, delBtn);
    feedList.appendChild(item);
  });
}

function deletePodcast(index) {
  const removed = podcasts[index];
  podcasts.splice(index, 1);
  savePodcasts();

  const newCache = {};
  Object.keys(cache).forEach(k => {
    const num = Number(k);
    if (num < index) newCache[num] = cache[num];
    else if (num > index) newCache[num - 1] = cache[num];
  });
  cache = newCache;

  renderFeedList();
  manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px">„${removed.name}“ wurde entfernt.</div>`;

  if (activePodcast === index) {
    showAll();
  } else {
    if (activePodcast > index) activePodcast--;
    renderTabs();
    if (activePodcast === -1) showAll();
  }
}

function resetFeeds() {
  podcasts = DEFAULT_PODCASTS.map(p => ({ ...p }));
  savePodcasts();
  cache = {};
  renderFeedList();
  manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px">Standardliste wiederhergestellt.</div>`;
  showAll();
}

function exportFeeds() {
  if (!podcasts.length) {
    manageMsg.innerHTML = `<div class="error-banner">Keine Podcasts zum Exportieren vorhanden.</div>`;
    return;
  }
  const data = JSON.stringify({ app: "Hörwerte", version: 1, feeds: podcasts }, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `hoerwerte-feeds-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
  manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ Backup mit ${podcasts.length} Feed(s) heruntergeladen.</div>`;
}

function parseOpmlFeeds(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Ungültiges OPML/XML");
  const outlines = Array.from(doc.querySelectorAll("outline"));
  const extracted = [];
  outlines.forEach(node => {
    const xmlUrl = (node.getAttribute("xmlUrl") || node.getAttribute("xmlurl") || node.getAttribute("url") || "").trim();
    if (!xmlUrl) return;
    const title = (node.getAttribute("title") || node.getAttribute("text") || "").trim();
    extracted.push({ name: title, url: xmlUrl });
  });
  return extracted;
}

document.getElementById("importFileInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;

  try {
    const text = (await file.text()).trim();
    let list = [];

    if (text.startsWith("{") || text.startsWith("[")) {
      const parsed = JSON.parse(text);
      list = Array.isArray(parsed) ? parsed : parsed?.feeds;
    } else if (text.startsWith("<")) {
      list = parseOpmlFeeds(text);
    } else {
      throw new Error("Unbekanntes Dateiformat");
    }

    if (!Array.isArray(list) || !list.length) {
      manageMsg.innerHTML = `<div class="error-banner">In der Datei wurden keine Podcast-Feeds gefunden.</div>`;
      return;
    }

    let added = 0;
    for (const item of list) {
      if (!item || typeof item.url !== "string") continue;
      const cleanUrl = item.url.trim();
      try {
        const u = new URL(cleanUrl);
        if (!["http:", "https:"].includes(u.protocol)) continue;
      } catch { continue; }

      const exists = podcasts.some(p => p.url.toLowerCase() === cleanUrl.toLowerCase());
      if (!exists) {
        const cleanName = (typeof item.name === "string" && item.name.trim()) ? item.name.trim() : new URL(cleanUrl).hostname;
        podcasts.push({ name: cleanName, url: cleanUrl });
        added++;
      }
    }

    if (!added) {
      manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px">Keine neuen Feeds gefunden (alle bereits in deiner Liste vorhanden).</div>`;
      return;
    }

    savePodcasts();
    renderFeedList();
    manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ ${added} neue(r) Feed(s) erfolgreich importiert.</div>`;
    showAll();
  } catch (err) {
    manageMsg.innerHTML = `<div class="error-banner">Die Datei konnte nicht gelesen werden. Unterstützt werden JSON-Backups und OPML/XML-Exporte.</div>`;
  }
});

document.getElementById("addFeedForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const urlInput = document.getElementById("feedUrlInput");
  const nameInput = document.getElementById("feedNameInput");
  const addBtn = document.getElementById("addFeedBtn");

  const url = urlInput.value.trim();
  let name = nameInput.value.trim();
  if (!url) return;

  if (podcasts.some(p => p.url.toLowerCase() === url.toLowerCase())) {
    manageMsg.innerHTML = `<div class="error-banner">Dieser Feed ist bereits in deiner Liste vorhanden.</div>`;
    return;
  }

  addBtn.disabled = true;
  addBtn.textContent = "Prüfe Feed ...";
  manageMsg.innerHTML = "";

  try {
    const parsed = await loadFeed(url);
    if (!name) name = parsed.feedTitle || new URL(url).hostname;
    const newIndex = podcasts.length;
    podcasts.push({ name, url });
    cache[newIndex] = parsed.items;
    savePodcasts();

    urlInput.value = "";
    nameInput.value = "";
    renderFeedList();
    manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ „${name}“ hinzugefügt (${parsed.items.length} Episoden).</div>`;
    selectPodcast(newIndex);
  } catch (err) {
    manageMsg.innerHTML = `<div class="error-banner">Der RSS-Feed konnte nicht geladen werden. Bitte prüfe die URL.</div>`;
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = "+ Hinzufügen";
  }
});

const elements = (n, name) => Array.from(n.getElementsByTagName("*")).filter(el => el.localName.toLowerCase() === name.toLowerCase());
const firstElement = (n, name) => elements(n, name)[0] || null;
const textValue = (n, name) => firstElement(n, name)?.textContent.trim() || "";
const attribute = (n, name) => n?.getAttribute(name) || "";

function parseXmlFeed(xmlText) {
  const xml = new DOMParser().parseFromString(xmlText, "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("Ungültiges XML");
  const items = elements(xml, "item");
  const feedItems = items.length ? items : elements(xml, "entry");
  const ch = firstElement(xml, "channel") || xml;
  const feedTitleText = textValue(ch, "title");
  const chImg = attribute(firstElement(ch, "image"), "href") || textValue(firstElement(ch, "image") || ch, "url");

  const mapped = feedItems.map(item => {
    const enc = elements(item, "enclosure").find(el => attribute(el, "url"));
    const mc = elements(item, "content").find(el => attribute(el, "url"));
    const audioLnk = elements(item, "link").find(el => attribute(el, "rel") === "enclosure" || (attribute(el, "type") || "").includes("audio"));
    const webLnk = elements(item, "link").find(el => attribute(el, "href") && attribute(el, "rel") !== "enclosure");

    const audio = attribute(enc, "url") || attribute(mc, "url") || attribute(audioLnk, "href");
    const link = textValue(item, "link") || attribute(webLnk, "href") || "";
    const image = attribute(firstElement(item, "thumbnail"), "url") || attribute(firstElement(item, "image"), "href") || chImg;

    return {
      title: textValue(item, "title") || "Ohne Titel",
      description: textValue(item, "encoded") || textValue(item, "description") || textValue(item, "summary") || textValue(item, "content"),
      date: textValue(item, "pubDate") || textValue(item, "published") || textValue(item, "updated"),
      audio, link, image
    };
  });

  return { feedTitle: feedTitleText, items: mapped };
}

async function loadFeed(url) {
  try {
    const direct = await fetch(url);
    if (direct.ok) {
      const txt = await direct.text();
      if (txt.includes("<rss") || txt.includes("<feed")) return parseXmlFeed(txt);
    }
  } catch (e) {}

  const enc = encodeURIComponent(url);
  for (const proxy of PROXIES) {
    try {
      const res = await fetch(proxy.prefix + enc);
      if (!res.ok) continue;
      if (proxy.type === "json_items") {
        const data = await res.json();
        if (data.status === "ok" && Array.isArray(data.items)) {
          const chImg = data.feed?.image || "";
          return {
            feedTitle: data.feed?.title || "",
            items: data.items.map(item => ({
              title: item.title || "Ohne Titel",
              description: item.description || item.content || "",
              date: item.pubDate || "",
              audio: item.enclosure?.link || item.enclosure?.url || "",
              link: item.link || "",
              image: item.thumbnail || chImg
            }))
          };
        }
      } else if (proxy.type === "json_contents") {
        const data = await res.json();
        if (data.contents) return parseXmlFeed(data.contents);
      } else {
        const txt = await res.text();
        if (txt.includes("<rss") || txt.includes("<feed") || txt.includes("<channel")) return parseXmlFeed(txt);
      }
    } catch (e) {}
  }
  throw new Error("Abruf fehlgeschlagen");
}
async function showAll() {
  const req = ++requestNumber;
  setActiveTab(-1);
  feedTitle.textContent = "Alle Podcasts";
  episodes.innerHTML = ""; errorBox.innerHTML = ""; moreContainer.hidden = true;
  visibleCount = PAGE_SIZE;

  if (!podcasts.length) {
    statusEl.textContent = "Keine Podcasts vorhanden. Klicke oben auf „+ Feeds verwalten“, um einen hinzuzufügen.";
    feedInfoText.textContent = "0 Episoden";
    return;
  }

  statusEl.textContent = "⏳ Lade alle Podcast-Feeds ...";
  const failed = [];
  await Promise.allSettled(podcasts.map(async (p, i) => {
    if (!cache[i]) {
      try {
        const res = await loadFeed(p.url);
        cache[i] = res.items;
      } catch (e) { failed.push(p.name); }
    }
  }));
  if (req !== requestNumber) return;

  if (failed.length) errorBox.innerHTML = `<div class="error-banner">Hinweis: Folgende Feeds konnten gerade nicht abgerufen werden: ${failed.join(", ")}</div>`;
  currentEpisodes = [];
  podcasts.forEach((p, i) => (cache[i] || []).forEach(ep => currentEpisodes.push({ ...ep, podcastName: p.name })));
  currentEpisodes.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  statusEl.textContent = currentEpisodes.length ? "" : "Keine Episoden verfügbar.";
  if (currentEpisodes.length) renderVisibleEpisodes();
}

async function selectPodcast(i) {
  if (!podcasts[i]) return showAll();
  const req = ++requestNumber;
  setActiveTab(i);
  feedTitle.textContent = podcasts[i].name;
  episodes.innerHTML = ""; errorBox.innerHTML = ""; moreContainer.hidden = true;
  visibleCount = PAGE_SIZE;
  statusEl.textContent = "⏳ RSS-Feed wird geladen ...";
  try {
    if (!cache[i]) {
      const res = await loadFeed(podcasts[i].url);
      cache[i] = res.items;
    }
    if (req !== requestNumber) return;
    currentEpisodes = cache[i].map(ep => ({ ...ep, podcastName: podcasts[i].name })).sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
    statusEl.textContent = "";
    renderVisibleEpisodes();
  } catch (e) {
    if (req === requestNumber) statusEl.textContent = "Feed konnte nicht geladen werden.";
  }
}

function skipAudio(seconds) {
  if (!audioPlayer.src) return;
  const duration = isFinite(audioPlayer.duration) ? audioPlayer.duration : Infinity;
  audioPlayer.currentTime = Math.max(0, Math.min(duration, audioPlayer.currentTime + seconds));
}

function setupMediaSession(ep) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: ep.title,
    artist: ep.podcastName,
    album: "Hörwerte.",
    artwork: ep.image ? [{ src: ep.image }] : []
  });
  navigator.mediaSession.setActionHandler("seekbackward", (details) => skipAudio(-(details.seekOffset || 30)));
  navigator.mediaSession.setActionHandler("seekforward", (details) => skipAudio(details.seekOffset || 30));
}

function renderVisibleEpisodes() {
  episodes.innerHTML = "";
  const visible = currentEpisodes.slice(0, visibleCount);
  visible.forEach(ep => {
    const art = document.createElement("article"); art.className = "episode";
    const img = document.createElement("img"); img.className = "cover"; img.alt = "Cover"; img.loading = "lazy";
    try { const urlObj = new URL(ep.image); if (["https:", "http:"].includes(urlObj.protocol)) img.src = urlObj.href; } catch (e) {}
    img.onerror = () => { img.style.visibility = "hidden"; };

    const c = document.createElement("div"); c.className = "episode-content";
    const lbl = document.createElement("div"); lbl.className = "podcast-label"; lbl.textContent = ep.podcastName;
    const h3 = document.createElement("h3"); h3.textContent = ep.title;
    const dt = document.createElement("div"); dt.className = "date";
    const pd = new Date(ep.date);
    dt.textContent = ep.date ? (!isNaN(pd) ? pd.toLocaleDateString("de-DE") : ep.date) : "Datum unbekannt";

    const desc = document.createElement("div"); desc.className = "description";
    const clean = new DOMParser().parseFromString(ep.description || "", "text/html").body.textContent || "";
    desc.textContent = clean.length > 180 ? clean.substring(0, 180) + " ..." : clean;

    const act = document.createElement("div"); act.className = "actions";
    if (ep.audio) {
      const btn = document.createElement("button"); btn.className = "play-button"; btn.textContent = "▶ Anhören";
      btn.addEventListener("click", () => {
        audioPlayer.src = ep.audio;
        nowPlaying.textContent = "▶ " + ep.podcastName + " – " + ep.title;
        setupMediaSession(ep);
        audioPlayer.play().catch(() => { nowPlaying.textContent = "Wiedergabe nicht möglich"; });
      });
      act.appendChild(btn);
    } else {
      const badge = document.createElement("span"); badge.className = "meta-badge"; badge.textContent = "Nur Metadaten";
      act.appendChild(badge);
    }

    if (ep.link) {
      const a = document.createElement("a"); a.className = "link-button"; a.href = ep.link; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "↗ Zur Folge";
      act.appendChild(a);
    }

    c.append(lbl, h3, dt, desc, act); art.append(img, c); episodes.appendChild(art);
  });
  feedInfoText.textContent = `${visible.length} von ${currentEpisodes.length} Episoden`;
  moreContainer.hidden = visibleCount >= currentEpisodes.length;
}

function loadMore() { visibleCount += PAGE_SIZE; renderVisibleEpisodes(); }
async function refreshAll() { cache = {}; activePodcast === -1 ? await showAll() : await selectPodcast(activePodcast); }
showAll();

