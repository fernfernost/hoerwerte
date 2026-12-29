const d = (s) => atob(s);
const STORAGE_KEY = "hoerwerte_podcasts_v2";
const PLAYER_STATE_KEY = "hoerwerte_player_v1";
const HISTORY_KEY = "hoerwerte_history_v1";
const THEME_KEY = "hoerwerte_theme_v1";
const LANG_KEY = "hoerwerte_lang_v1";
const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 1.75, 2];

const DEFAULT_PODCASTS = [
  { name: "c't 4004", url: d("aHR0cHM6Ly9jdC0zMDAzLnBvZGlnZWUuaW8vZmVlZC9tcDM=") }
];

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}

let playHistory = loadHistory();

function updateHistory(audioUrl, time, duration) {
  if (!audioUrl || !isFinite(time) || time < 5) return;
  const dur = isFinite(duration) && duration > 0 ? duration : 0;
  const finished = dur > 0 && time >= dur * 0.95;

  playHistory[audioUrl] = {
    time: finished ? 0 : Math.floor(time),
    duration: Math.floor(dur),
    finished,
    updated: Date.now()
  };

  const keys = Object.keys(playHistory);
  if (keys.length > 300) {
    keys.sort((a, b) => (playHistory[a].updated || 0) - (playHistory[b].updated || 0));
    keys.slice(0, keys.length - 300).forEach(k => delete playHistory[k]);
  }

  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(playHistory)); } catch (e) {}
}

let currentLang = localStorage.getItem(LANG_KEY) || (navigator.language?.toLowerCase().startsWith("de") ? "de" : "en");

const I18N = {
  de: {
    navPodcasts: "Podcasts",
    navTutorial: "Tutorial",
    navAbout: "About",
    navImpressum: "Impressum",
    allTab: "Alle",
    manageOpen: "+ Feeds verwalten",
    manageClose: "✕ Schließen",
    subTabAdd: "Podcasts suchen",
    subTabList: (count) => `Meine Feeds (${count})`,
    allTitle: "Alle Podcasts",
    noPodcasts: "Keine Podcasts vorhanden. Klicke oben auf „+ Feeds verwalten“, um einen hinzuzufügen.",
    loadingAll: "⏳ Lade alle Podcast-Feeds ...",
    loadingSingle: "⏳ RSS-Feed wird geladen ...",
    noEpisodes: "Keine Episoden verfügbar.",
    feedError: "Feed konnte nicht geladen werden.",
    listenBtn: "▶ Anhören",
    resumeBtn: (pct) => `▶ Fortsetzen (${pct} %)`,
    playedBadge: "✓ Gehört",
    metaOnly: "Nur Metadaten",
    toEpisode: "↗ Zur Folge",
    unknownDate: "Datum unbekannt",
    episodesCount: (v, total) => `${v} von ${total} Episoden`,
    showMoreBtn: "▾ Mehr lesen",
    showLessBtn: "▴ Weniger anzeigen",
    showMoreAria: (title) => `Vollständige Shownotes anzeigen für: ${title}`,
    showLessAria: (title) => `Shownotes einklappen für: ${title}`,
    skipBackShort: "↺ 30s",
    skipFwdShort: "30s ↻",
    skipBackAria: "30 Sekunden zurück",
    skipFwdAria: "30 Sekunden vor",
    playAria: "Wiedergabe starten",
    pauseAria: "Wiedergabe pausieren",
    muteAria: "Ton stummschalten",
    unmuteAria: "Ton aktivieren",
    downloadAria: "MP3-Datei herunterladen",
    downloadEpAria: (title) => `MP3 herunterladen: ${title}`,
    seekAria: "Wiedergabeposition",
    loadMore: "Weitere Episoden laden",
    refresh: "↻ Aktualisieren",
    deleteBtn: "Löschen",
    emptyList: "Keine Podcasts in der Liste.",
    playError: "Wiedergabe nicht möglich",
    skipToContent: "Direkt zu den Episoden springen",
    langBtnLabel: "Sprache wechseln: Aktuell Deutsch",
    themeToLight: "Farbschema wechseln: Aktuell Dunkelmodus",
    themeToDark: "Farbschema wechseln: Aktuell Hellmodus",
    menuLabel: "Hauptmenü",
    playerRegionLabel: "Audio-Player",
    speedLabel: (s) => `Wiedergabegeschwindigkeit: ${s}x`,
    deleteFeedLabel: (name) => `Podcast ${name} aus der Liste löschen`,
    listenEpLabel: (pod, title) => `Anhören: ${pod} – ${title}`,
    resumeEpLabel: (pod, title, pct) => `Fortsetzen bei ${pct} Prozent: ${pod} – ${title}`,
    playedEpLabel: (pod, title) => `Bereits gehört, erneut anhören: ${pod} – ${title}`,
    linkEpLabel: (title) => `Webseite zur Folge öffnen: ${title}`,
    podSearchPlaceholder: "Podcast suchen (z. B. Reflektor) ...",
    podSearchAria: "Nach Podcasts im Verzeichnis suchen",
    podSearchClearAria: "Suchfeld und Suchergebnisse löschen",
    podSearchBtn: "Suchen",
    podSearching: "⏳ Suche nach Podcasts ...",
    podNoResults: "Keine Podcasts gefunden.",
    podSearchError: "Suche fehlgeschlagen. Bitte erneut versuchen.",
    podAddBtn: "+ Abo",
    podAddedBtn: "✓ Abonniert",
    podAddAria: (name) => `Podcast ${name} abonnieren`,
    podResultsLabel: "Podcast-Suchergebnisse",
    podLoadMoreBtn: "Weitere Ergebnisse laden",
    podInfoBtn: "Info",
    podInfoHideBtn: "Schließen",
    podInfoLoading: "Lade Beschreibung ...",
    podInfoEmpty: "Keine Beschreibung verfügbar.",
    podInfoError: "Beschreibung konnte nicht geladen werden.",
    podInfoAria: (name) => `Beschreibung anzeigen für: ${name}`,
    podEpCount: (n) => `${n} Folgen`,
    podLastEp: (date) => `Letzte Folge: ${date}`,

    tutorialHtml: `
      <div class="info-page">
        <div class="info-header">
          <h2>Tutorial &amp; Hilfe</h2>
          <button type="button" class="btn-secondary" onclick="switchView('podcasts')">← Zurück zu den Podcasts</button>
        </div>
        <div class="info-card">
          <h3>1. Eigene Podcasts hinzufügen</h3>
          <p>Klicke in der Übersicht auf <strong>„+ Feeds verwalten“</strong>, suche im Tab <strong>„Podcasts suchen“</strong> direkt nach einem Podcast-Namen oder füge eine RSS-Feed-URL ein.</p>
          <h3>2. Sammlung sichern &amp; übertragen</h3>
          <p>Da deine Feeds datenschutzfreundlich nur lokal in deinem Browser gespeichert werden, kannst du unter <strong>„Meine Feeds“ → „↓ Backup (JSON)“</strong> jederzeit eine Sicherungsdatei herunterladen.</p>
          <h3>3. Aus anderen Apps umziehen (OPML)</h3>
          <p>Exportiere deine Abos in Apps wie AntennaPod, Pocket Casts oder Apple Podcasts als <strong>.opml-Datei</strong> und lade sie über <strong>„↑ Import (JSON / OPML)“</strong> direkt in Hörwerte hoch.</p>
          <h3>4. Hörwerte als App auf dem Smartphone einrichten (PWA)</h3>
          <p>Du kannst Hörwerte ohne App Store direkt wie eine normale App auf deinem Startbildschirm installieren – im Vollbildmodus und mit Offline-Unterstützung:</p>
          <p><strong>iPhone &amp; iPad (Safari):</strong> Tippe unten in der Browserleiste auf das <strong>Teilen-Symbol</strong> (Quadrat mit Pfeil nach oben), scrolle etwas nach unten und wähle <strong>„Zum Home-Bildschirm“</strong> → oben rechts auf <strong>„Hinzufügen“</strong> tippen.</p>
          <p><strong>Android (Chrome, Edge &amp; Firefox):</strong> Tippe oben rechts im Browser auf das <strong>Drei-Punkte-Menü (⋮)</strong> und wähle <strong>„App installieren“</strong> bzw. <strong>„Zum Startbildschirm hinzufügen“</strong> → mit <strong>„Installieren“</strong> bestätigen.</p>
        </div>
      </div>
    `,
    aboutHtml: `
      <div class="info-page">
        <div class="info-header">
          <h2>Über Hörwerte</h2>
          <button type="button" class="btn-secondary" onclick="switchView('podcasts')">← Zurück zu den Podcasts</button>
        </div>
        <div class="info-card">
          <h3>Schlank, lokal &amp; werbefrei</h3>
          <p><strong>Hörwerte</strong> ist ein minimalistischer Podcast-Reader als Progressive Web App (PWA) – entwickelt mit Fokus auf Geschwindigkeit, Datenschutz und einfache Bedienung.</p>
          <h3>Deine Daten bleiben bei dir</h3>
          <p>Alle deine Abonnements, Wiedergabepositionen und Einstellungen werden ausschließlich lokal auf deinem Gerät (LocalStorage) gespeichert. Es gibt kein Tracking, keine Werbung und keinen Account-Zwang.</p>
        </div>
      </div>
    `,
    impressumHtml: `
      <div class="info-page">
        <div class="info-header">
          <h2>Impressum</h2>
          <button type="button" class="btn-secondary" onclick="switchView('podcasts')">← Zurück zu den Podcasts</button>
        </div>
        <div class="info-card">
          <h3>Angaben gemäß § 5 DDG</h3>
          <p>Dein Name / Projektname<br>Straße und Hausnummer<br>PLZ Ort</p>
          <h3>Kontakt</h3>
          <p>E-Mail: <strong>deine-adresse@beispiel.de</strong></p>
        </div>
      </div>
    `
  },
  en: {
    navPodcasts: "Podcasts",
    navTutorial: "Tutorial",
    navAbout: "About",
    navImpressum: "Imprint",
    allTab: "All",
    manageOpen: "+ Manage Feeds",
    manageClose: "✕ Close",
    subTabAdd: "Search podcasts",
    subTabList: (count) => `My Feeds (${count})`,
    allTitle: "All Podcasts",
    noPodcasts: "No podcasts yet. Click “+ Manage Feeds” above to add your first RSS feed.",
    loadingAll: "⏳ Loading all podcast feeds ...",
    loadingSingle: "⏳ Loading RSS feed ...",
    noEpisodes: "No episodes available.",
    feedError: "Could not load feed.",
    listenBtn: "▶ Listen",
    resumeBtn: (pct) => `▶ Resume (${pct}%)`,
    playedBadge: "✓ Played",
    metaOnly: "Metadata only",
    toEpisode: "↗ Episode link",
    unknownDate: "Unknown date",
    episodesCount: (v, total) => `${v} of ${total} episodes`,
    showMoreBtn: "▾ Read more",
    showLessBtn: "▴ Show less",
    showMoreAria: (title) => `Show full show notes for: ${title}`,
    showLessAria: (title) => `Collapse show notes for: ${title}`,
    skipBackShort: "↺ 30s",
    skipFwdShort: "30s ↻",
    skipBackAria: "Back 30 seconds",
    skipFwdAria: "Forward 30 seconds",
    playAria: "Start playback",
    pauseAria: "Pause playback",
    muteAria: "Mute audio",
    unmuteAria: "Unmute audio",
    downloadAria: "Download MP3 file",
    downloadEpAria: (title) => `Download MP3: ${title}`,
    seekAria: "Playback position",
    loadMore: "Load more episodes",
    refresh: "↻ Refresh",
    deleteBtn: "Delete",
    emptyList: "No podcasts in your list.",
    playError: "Playback unavailable",
    skipToContent: "Skip directly to episodes",
    langBtnLabel: "Switch language: Currently English",
    themeToLight: "Switch color theme: Currently Dark Mode",
    themeToDark: "Switch color theme: Currently Light Mode",
    menuLabel: "Main menu",
    playerRegionLabel: "Audio player",
    speedLabel: (s) => `Playback speed: ${s}x`,
    deleteFeedLabel: (name) => `Delete podcast ${name} from list`,
    listenEpLabel: (pod, title) => `Listen: ${pod} – ${title}`,
    resumeEpLabel: (pod, title, pct) => `Resume at ${pct} percent: ${pod} – ${title}`,
    playedEpLabel: (pod, title) => `Already played, listen again: ${pod} – ${title}`,
    linkEpLabel: (title) => `Open episode webpage: ${title}`,
    podSearchPlaceholder: "Search podcasts",
    podSearchAria: "Search podcasts in directory",
    podSearchClearAria: "Clear search field and search results",
    podSearchBtn: "Search",
    podSearching: "⏳ Searching podcasts ...",
    podNoResults: "No podcasts found.",
    podSearchError: "Search failed. Please try again.",
    podAddBtn: "+ Subscribe",
    podAddedBtn: "✓ Subscribed",
    podAddAria: (name) => `Subscribe to podcast ${name}`,
    podResultsLabel: "Podcast search results",
    podLoadMoreBtn: "Load more results",
    podInfoBtn: "Info",
    podInfoHideBtn: "Close",
    podInfoLoading: "Loading description ...",
    podInfoEmpty: "No description available.",
    podInfoError: "Could not load description.",
    podInfoAria: (name) => `Show description for: ${name}`,
    podEpCount: (n) => `${n} episodes`,
    podLastEp: (date) => `Latest: ${date}`,

    tutorialHtml: `
      <div class="info-page">
        <div class="info-header">
          <h2>Tutorial &amp; Help</h2>
          <button type="button" class="btn-secondary" onclick="switchView('podcasts')">← Back to Podcasts</button>
        </div>
        <div class="info-card">
          <h3>1. Add Custom Podcasts</h3>
          <p>Click <strong>“+ Manage Feeds”</strong> in the overview, search directly by podcast name under <strong>“Search podcasts”</strong>, or paste an RSS feed URL.</p>
          <h3>2. Backup &amp; Transfer Your Collection</h3>
          <p>Since your feeds are stored privately in your browser's local storage, you can download a backup file anytime via <strong>“My Feeds” → “↓ Backup (JSON)”</strong>.</p>
          <h3>3. Migrate from Other Apps (OPML)</h3>
          <p>Export your subscriptions from apps like AntennaPod, Pocket Casts, or Apple Podcasts as an <strong>.opml file</strong> and upload it directly via <strong>“↑ Import (JSON / OPML)”</strong>.</p>
          <h3>4. Install Hörwerte as an App on Your Smartphone (PWA)</h3>
          <p>You can install Hörwerte directly onto your home screen without an app store — complete with full-screen view and offline support:</p>
          <p><strong>iPhone &amp; iPad (Safari):</strong> Tap the <strong>Share icon</strong> (square with an upward arrow) in the bottom bar, scroll down and tap <strong>“Add to Home Screen”</strong>, then confirm with <strong>“Add”</strong> in the top right.</p>
          <p><strong>Android (Chrome, Edge &amp; Firefox):</strong> Tap the <strong>three-dot menu (⋮)</strong> in the top-right corner of your browser, select <strong>“Install app”</strong> or <strong>“Add to Home screen”</strong>, and confirm with <strong>“Install”</strong>.</p>
        </div>
      </div>
    `,
    aboutHtml: `
      <div class="info-page">
        <div class="info-header">
          <h2>About Hörwerte</h2>
          <button type="button" class="btn-secondary" onclick="switchView('podcasts')">← Back to Podcasts</button>
        </div>
        <div class="info-card">
          <h3>Lightweight, Local &amp; Ad-Free</h3>
          <p><strong>Hörwerte</strong> is a minimalist Progressive Web App (PWA) podcast reader built for speed, privacy, and ease of use.</p>
          <h3>Your Data Stays Yours</h3>
          <p>All your subscriptions, playback positions, and preferences are stored exclusively on your device (LocalStorage). No tracking, no ads, and no accounts required.</p>
        </div>
      </div>
    `,
    impressumHtml: `
      <div class="info-page">
        <div class="info-header">
          <h2>Imprint / Legal Notice</h2>
          <button type="button" class="btn-secondary" onclick="switchView('podcasts')">← Back to Podcasts</button>
        </div>
        <div class="info-card">
          <h3>Information pursuant to § 5 DDG</h3>
          <p>Your Name / Project Name<br>Street and Number<br>Postal Code &amp; City, Germany</p>
          <h3>Contact</h3>
          <p>Email: <strong>your-address@example.com</strong></p>
        </div>
      </div>
    `
  }
};

function t(key) {
  return I18N[currentLang]?.[key] ?? I18N.de[key] ?? key;
}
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
  updateManageSubTabs();
}

let podcasts = loadSavedPodcasts();

const PROXIES = [
  { type: "xml", prefix: d("aHR0cHM6Ly9jb3JzcHJveHkuaW8vP3VybD0=") },
  { type: "xml", prefix: d("aHR0cHM6Ly9hcGkuY29kZXRhYnMuY29tL3YxL3Byb3h5P3F1ZXN0PQ==") },
  { type: "json_contents", prefix: d("aHR0cHM6Ly9hcGkuYWxsb3JpZ2lucy53aW4vZ2V0P3VybD0=") },
  { type: "json_items", prefix: d("aHR0cHM6Ly9hcGkucnNzMmpzb24uY29tL3YxL2FwaS5qc29uP3Jzc191cmw9") }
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
const timeDisplay = document.getElementById("timeDisplay");
const seekSlider = document.getElementById("seekSlider");
const playPauseBtn = document.getElementById("playPauseBtn");
const muteBtn = document.getElementById("muteBtn");
const menuToggle = document.getElementById("menuToggle");
const navDropdown = document.getElementById("navDropdown");

let activePodcast = -1, cache = {}, visibleCount = 5, currentEpisodes = [], requestNumber = 0;
let currentSpeed = 1, currentEpisodeMeta = null, lastSaveTime = 0, isSeeking = false;
const PAGE_SIZE = 5;

function applyTheme(theme) {
  const isLight = Object.is(theme, "light");
  document.body.classList.toggle("light-mode", isLight);
  const btn = document.getElementById("themeToggle");
  if (btn) {
    btn.textContent = isLight ? "☾" : "☀";
    btn.setAttribute("aria-label", isLight ? t("themeToDark") : t("themeToLight"));
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", isLight ? "#f4f5f8" : "#101114");
}

function toggleTheme() {
  const next = document.body.classList.contains("light-mode") ? "dark" : "light";
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  applyTheme(next);
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  const langBtn = document.getElementById("langToggle");
  if (langBtn) {
    langBtn.textContent = currentLang.toUpperCase();
    langBtn.setAttribute("aria-label", t("langBtnLabel"));
  }

  const isLight = document.body.classList.contains("light-mode");
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) themeBtn.setAttribute("aria-label", isLight ? t("themeToDark") : t("themeToLight"));

  if (menuToggle) menuToggle.setAttribute("aria-label", t("menuLabel"));

  const skipLink = document.getElementById("skipLink");
  if (skipLink) skipLink.textContent = t("skipToContent");

  const playerRegion = document.getElementById("playerRegion");
  if (playerRegion) playerRegion.setAttribute("aria-label", t("playerRegionLabel"));

  const skipBackBtn = document.getElementById("skipBackBtn");
  const skipFwdBtn = document.getElementById("skipFwdBtn");
  if (skipBackBtn) {
    skipBackBtn.textContent = t("skipBackShort");
    skipBackBtn.setAttribute("aria-label", t("skipBackAria"));
  }
  if (skipFwdBtn) {
    skipFwdBtn.textContent = t("skipFwdShort");
    skipFwdBtn.setAttribute("aria-label", t("skipFwdAria"));
  }
  if (playPauseBtn) {
    playPauseBtn.setAttribute("aria-label", audioPlayer.paused ? t("playAria") : t("pauseAria"));
  }
  if (muteBtn) {
    muteBtn.setAttribute("aria-label", audioPlayer.muted ? t("unmuteAria") : t("muteAria"));
  }
  const downloadBtn = document.getElementById("downloadBtn");
  if (downloadBtn) {
    downloadBtn.setAttribute("aria-label", currentEpisodeMeta?.title ? t("downloadEpAria")(currentEpisodeMeta.title) : t("downloadAria"));
  }
  if (seekSlider) seekSlider.setAttribute("aria-label", t("seekAria"));

  const speedBtn = document.getElementById("speedBtn");
  if (speedBtn) {
    const formatted = currentSpeed.toFixed(2).replace(/\.00$/, ".0");
    speedBtn.setAttribute("aria-label", t("speedLabel")(formatted));
  }

  const podSearchInput = document.getElementById("podcastSearchInput");
  const podSearchBtn = document.getElementById("podcastSearchBtn");
  const podSearchClear = document.getElementById("podcastSearchClear");
  const searchResults = document.getElementById("searchResults");
  if (podSearchInput) {
    podSearchInput.placeholder = t("podSearchPlaceholder");
    podSearchInput.setAttribute("aria-label", t("podSearchAria"));
  }
  if (podSearchClear) podSearchClear.setAttribute("aria-label", t("podSearchClearAria"));
  if (podSearchBtn) podSearchBtn.textContent = t("podSearchBtn");
  if (searchResults) searchResults.setAttribute("aria-label", t("podResultsLabel"));

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (I18N[currentLang][key]) el.textContent = t(key);
  });

  const moreBtn = document.querySelector("#moreContainer button");
  if (moreBtn) moreBtn.textContent = t("loadMore");

  const refreshBtn = document.querySelector("#feedInfo button");
  if (refreshBtn) refreshBtn.textContent = t("refresh");

  const viewTutorial = document.getElementById("view-tutorial");
  const viewAbout = document.getElementById("view-about");
  const viewImpressum = document.getElementById("view-impressum");
  if (viewTutorial) viewTutorial.innerHTML = t("tutorialHtml");
  if (viewAbout) viewAbout.innerHTML = t("aboutHtml");
  if (viewImpressum) viewImpressum.innerHTML = t("impressumHtml");

  renderTabs();
  updateManageSubTabs();
  if (!managePanel.hidden) renderFeedList();
  if (Object.is(activePodcast, -1)) feedTitle.textContent = t("allTitle");
  if (currentEpisodes.length) renderVisibleEpisodes();
}

function toggleLanguage() {
  currentLang = Object.is(currentLang, "de") ? "en" : "de";
  try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
  applyLanguage();
}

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
  if (Object.is(e.key, "Escape")) closeMenu();
});

function switchView(viewName) {
  closeMenu();
  const views = ["podcasts", "tutorial", "about", "impressum"];
  views.forEach(v => {
    const el = document.getElementById("view-" + v);
    if (el) el.hidden = !Object.is(v, viewName);
  });
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", Object.is(btn.dataset.view, viewName));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderTabs() {
  tabs.innerHTML = "";
  const allTab = document.createElement("button");
  allTab.className = "tab" + (Object.is(activePodcast, -1) ? " active" : "");
  allTab.textContent = t("allTab");
  if (Object.is(activePodcast, -1)) allTab.setAttribute("aria-current", "true");
  allTab.addEventListener("click", showAll);
  tabs.appendChild(allTab);

  podcasts.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "tab" + (Object.is(activePodcast, i) ? " active" : "");
    b.textContent = p.name;
    if (Object.is(activePodcast, i)) b.setAttribute("aria-current", "true");
    b.addEventListener("click", () => selectPodcast(i));
    tabs.appendChild(b);
  });

  const manageTab = document.createElement("button");
  manageTab.className = "tab manage-btn" + (!managePanel.hidden ? " active" : "");
  manageTab.textContent = managePanel.hidden ? t("manageOpen") : t("manageClose");
  manageTab.setAttribute("aria-expanded", String(!managePanel.hidden));
  manageTab.addEventListener("click", toggleManagePanel);
  tabs.appendChild(manageTab);
}

function setActiveTab(idx) {
  activePodcast = idx;
  renderTabs();
}

function switchManageTab(tab) {
  const isAdd = Object.is(tab, "add");
  const btnAdd = document.getElementById("subTabAdd");
  const btnList = document.getElementById("subTabList");
  const viewAdd = document.getElementById("subViewAdd");
  const viewList = document.getElementById("subViewList");

  if (btnAdd && btnList && viewAdd && viewList) {
    btnAdd.classList.toggle("active", isAdd);
    btnAdd.setAttribute("aria-selected", String(isAdd));
    btnList.classList.toggle("active", !isAdd);
    btnList.setAttribute("aria-selected", String(!isAdd));
    viewAdd.hidden = !isAdd;
    viewList.hidden = isAdd;
  }
  if (!isAdd) renderFeedList();
}

function updateManageSubTabs() {
  const btnAdd = document.getElementById("subTabAdd");
  const btnList = document.getElementById("subTabList");
  if (btnAdd) btnAdd.textContent = t("subTabAdd");
  if (btnList) btnList.textContent = t("subTabList")(podcasts.length);
}

function toggleManagePanel() {
  managePanel.hidden = !managePanel.hidden;
  manageMsg.innerHTML = "";
  if (!managePanel.hidden) {
    updateManageSubTabs();
    renderFeedList();
  }
  renderTabs();
}

function renderFeedList() {
  feedList.innerHTML = "";
  if (!podcasts.length) {
    feedList.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:6px 0">${t("emptyList")}</div>`;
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
    delBtn.textContent = t("deleteBtn");
    delBtn.setAttribute("aria-label", t("deleteFeedLabel")(p.name));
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
  manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px">„${removed.name}“ entfernt.</div>`;

  if (Object.is(activePodcast, index)) {
    showAll();
  } else {
    if (activePodcast > index) activePodcast--;
    renderTabs();
    if (Object.is(activePodcast, -1)) showAll();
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
  manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ Backup (${podcasts.length} Feed(s)) heruntergeladen.</div>`;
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
      manageMsg.innerHTML = `<div class="error-banner">Keine Podcast-Feeds in der Datei gefunden.</div>`;
      return;
    }

    let added = 0;
    for (const item of list) {
      if (!item || !Object.is(typeof item.url, "string")) continue;
      const cleanUrl = item.url.trim();
      try {
        const u = new URL(cleanUrl);
        if (!["http:", "https:"].includes(u.protocol)) continue;
      } catch { continue; }

      const exists = podcasts.some(p => Object.is(p.url.toLowerCase(), cleanUrl.toLowerCase()));
      if (!exists) {
        const cleanName = (Object.is(typeof item.name, "string") && item.name.trim()) ? item.name.trim() : new URL(cleanUrl).hostname;
        podcasts.push({ name: cleanName, url: cleanUrl });
        added++;
      }
    }

    if (!added) {
      manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px">Keine neuen Feeds gefunden.</div>`;
      return;
    }

    savePodcasts();
    renderFeedList();
    manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ ${added} neue(r) Feed(s) importiert.</div>`;
    showAll();
  } catch (err) {
    manageMsg.innerHTML = `<div class="error-banner">Datei konnte nicht gelesen werden (JSON/OPML).</div>`;
  }
});
const ITUNES_SEARCH_PREFIX = d("aHR0cHM6Ly9pdHVuZXMuYXBwbGUuY29tL3NlYXJjaD9tZWRpYT1wb2RjYXN0JmVudGl0eT1wb2RjYXN0JmxpbWl0PTMwJmNvdW50cnk9");


function fetchItunesJsonp(apiUrl) {
  return new Promise((resolve, reject) => {
    const cbName = "hwSearchCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("JSONP timeout"));
    }, 5000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
    }

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("JSONP error"));
    };

    script.src = apiUrl + "&callback=" + cbName;
    document.body.appendChild(script);
  });
}

async function fetchItunesSearch(apiUrl) {
  try {
    const jsonpData = await fetchItunesJsonp(apiUrl);
    if (jsonpData && Array.isArray(jsonpData.results)) return jsonpData;
  } catch (e) {}

  try {
    const direct = await fetch(apiUrl);
    if (direct.ok) return await direct.json();
  } catch (e) {}

  const enc = encodeURIComponent(apiUrl);
  for (const proxy of PROXIES) {
    if (Object.is(proxy.type, "json_items")) continue;
    try {
      const res = await fetch(proxy.prefix + enc);
      if (!res.ok) continue;
      if (Object.is(proxy.type, "json_contents")) {
        const wrapper = await res.json();
        if (wrapper.contents) return JSON.parse(wrapper.contents);
      } else {
        return await res.json();
      }
    } catch (e) {}
  }
  throw new Error("Search unreachable");
}

const podSearchInputEl = document.getElementById("podcastSearchInput");
const podSearchClearEl = document.getElementById("podcastSearchClear");
let searchHits = [];
let searchVisibleCount = 6;
const searchFeedCache = {};

function clearPodcastSearch() {
  if (podSearchInputEl) {
    podSearchInputEl.value = "";
    podSearchInputEl.focus();
  }
  if (podSearchClearEl) podSearchClearEl.hidden = true;
  searchHits = [];
  searchVisibleCount = 6;
  const resultsBox = document.getElementById("searchResults");
  if (resultsBox) resultsBox.innerHTML = "";
}

if (podSearchInputEl && podSearchClearEl) {
  podSearchInputEl.addEventListener("input", () => {
    podSearchClearEl.hidden = podSearchInputEl.value.length === 0;
  });
  podSearchClearEl.addEventListener("click", clearPodcastSearch);
}

function renderSearchResults() {
  const resultsBox = document.getElementById("searchResults");
  if (!resultsBox) return;
  resultsBox.innerHTML = "";

  if (!searchHits.length) {
    resultsBox.innerHTML = `<div class="status" style="padding:4px 0">${t("podNoResults")}</div>`;
    return;
  }

  const slice = searchHits.slice(0, searchVisibleCount);
  slice.forEach(item => {
    const card = document.createElement("div");
    card.className = "search-item-card";

    const row = document.createElement("div");
    row.className = "search-item";

    const img = document.createElement("img");
    img.className = "search-cover";
    img.alt = "";
    img.loading = "lazy";
    if (item.artworkUrl100) img.src = item.artworkUrl100;
    img.onerror = () => { img.style.display = "none"; };

    const info = document.createElement("div");
    info.className = "search-info";

    const title = document.createElement("div");
    title.className = "search-title";
    title.textContent = item.collectionName || "Podcast";

    const author = document.createElement("div");
    author.className = "search-author";
    author.textContent = item.artistName || "";

    const metaParts = [];
    if (item.primaryGenreName) metaParts.push(item.primaryGenreName);
    if (typeof item.trackCount === "number" && item.trackCount > 0) {
      metaParts.push(t("podEpCount")(item.trackCount));
    }
    if (item.releaseDate) {
      metaParts.push(t("podLastEp")(formatDate(item.releaseDate)));
    }

    info.append(title, author);
    if (metaParts.length) {
      const meta = document.createElement("div");
      meta.className = "search-meta";
      meta.textContent = metaParts.join(" · ");
      info.appendChild(meta);
    }

    const actions = document.createElement("div");
    actions.className = "search-item-actions";

    const infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.className = "btn-info-search";
    infoBtn.textContent = t("podInfoBtn");
    infoBtn.setAttribute("aria-expanded", "false");
    infoBtn.setAttribute("aria-label", t("podInfoAria")(item.collectionName || "Podcast"));

    const alreadyAdded = podcasts.some(p => Object.is(p.url.toLowerCase(), item.feedUrl.toLowerCase()));
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-add-search";
    addBtn.textContent = alreadyAdded ? t("podAddedBtn") : t("podAddBtn");
    addBtn.disabled = alreadyAdded;
    addBtn.setAttribute("aria-label", t("podAddAria")(item.collectionName || "Podcast"));

    const descPanel = document.createElement("div");
    descPanel.className = "search-desc-panel";
    descPanel.hidden = true;

    infoBtn.addEventListener("click", async () => {
      const isOpen = !descPanel.hidden;
      if (isOpen) {
        descPanel.hidden = true;
        infoBtn.textContent = t("podInfoBtn");
        infoBtn.setAttribute("aria-expanded", "false");
        return;
      }

      descPanel.hidden = false;
      infoBtn.textContent = t("podInfoHideBtn");
      infoBtn.setAttribute("aria-expanded", "true");

      if (descPanel.dataset.loaded === "1") return;

      descPanel.textContent = t("podInfoLoading");
      try {
        const parsed = searchFeedCache[item.feedUrl] || await loadFeed(item.feedUrl);
        searchFeedCache[item.feedUrl] = parsed;
        const rawDesc = parsed.feedDescription || "";
        const plainDesc = (new DOMParser().parseFromString(rawDesc, "text/html").body.textContent || "").replace(/\s+/g, " ").trim();
        descPanel.textContent = plainDesc || t("podInfoEmpty");
        descPanel.dataset.loaded = "1";
      } catch (err) {
        descPanel.textContent = t("podInfoError");
      }
    });

    addBtn.addEventListener("click", async () => {
      addBtn.disabled = true;
      addBtn.textContent = "...";
      manageMsg.innerHTML = "";
      try {
        const parsed = searchFeedCache[item.feedUrl] || await loadFeed(item.feedUrl);
        searchFeedCache[item.feedUrl] = parsed;
        const newName = item.collectionName || parsed.feedTitle || new URL(item.feedUrl).hostname;
        const newIndex = podcasts.length;
        podcasts.push({ name: newName, url: item.feedUrl });
        cache[newIndex] = parsed.items;
        savePodcasts();
        renderFeedList();
        addBtn.textContent = t("podAddedBtn");
        manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ „${newName}“ (${parsed.items.length} Episoden).</div>`;
        selectPodcast(newIndex);
      } catch (err) {
        addBtn.disabled = false;
        addBtn.textContent = t("podAddBtn");
        manageMsg.innerHTML = `<div class="error-banner">${t("feedError")}</div>`;
      }
    });

    actions.append(infoBtn, addBtn);
    row.append(img, info, actions);
    card.append(row, descPanel);
    resultsBox.appendChild(card);
  });

  if (searchVisibleCount < searchHits.length) {
    const moreBtn = document.createElement("button");
    moreBtn.type = "button";
    moreBtn.className = "btn-search-more";
    moreBtn.textContent = t("podLoadMoreBtn");
    moreBtn.addEventListener("click", () => {
      searchVisibleCount += 6;
      renderSearchResults();
    });
    resultsBox.appendChild(moreBtn);
  }
}

document.getElementById("podcastSearchForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("podcastSearchInput");
  const btn = document.getElementById("podcastSearchBtn");
  const resultsBox = document.getElementById("searchResults");
  const query = input.value.trim();
  if (!query) return;

  btn.disabled = true;
  searchHits = [];
  searchVisibleCount = 6;
  resultsBox.innerHTML = `<div class="status" style="padding:4px 0">${t("podSearching")}</div>`;

  try {
    const country = Object.is(currentLang, "de") ? "DE" : "US";
    const apiUrl = ITUNES_SEARCH_PREFIX + country + "&term=" + encodeURIComponent(query);
    const data = await fetchItunesSearch(apiUrl);
    searchHits = (data.results || []).filter(item => item.feedUrl);
    renderSearchResults();
  } catch (err) {
    resultsBox.innerHTML = `<div class="error-banner">${t("podSearchError")}</div>`;
  } finally {
    btn.disabled = false;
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

  if (podcasts.some(p => Object.is(p.url.toLowerCase(), url.toLowerCase()))) {
    manageMsg.innerHTML = `<div class="error-banner">Dieser Feed ist bereits vorhanden.</div>`;
    return;
  }

  addBtn.disabled = true;
  addBtn.textContent = "...";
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
    manageMsg.innerHTML = `<div class="status" style="padding:4px 0 10px;color:var(--accent)">✓ „${name}“ (${parsed.items.length} Episoden).</div>`;
    selectPodcast(newIndex);
  } catch (err) {
    manageMsg.innerHTML = `<div class="error-banner">RSS-Feed konnte nicht geladen werden.</div>`;
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = "+";
  }
});

const AUDIO_EXT_RE = /\.(mp3|m4a|aac|ogg|oga|opus|wav)(\?|$)/i;

function elements(n, name) {
  const target = name.toLowerCase();
  const out = [];
  const all = n.getElementsByTagName("*");
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if ((el.localName || el.nodeName || "").toLowerCase() === target) out.push(el);
  }
  return out;
}

const firstElement = (n, name) => elements(n, name)[0] || null;
const textValue = (n, name) => firstElement(n, name)?.textContent?.trim() || "";
const attribute = (n, name) => n?.getAttribute(name) || "";

function isAudioCandidate(url, type) {
  const cleanType = (type || "").toLowerCase();
  if (cleanType.startsWith("audio/")) return true;
  if (cleanType.startsWith("video/") || cleanType.startsWith("image/")) return false;
  return AUDIO_EXT_RE.test(url || "");
}

function parseXmlFeed(xmlText) {
  const cleanedXml = xmlText.replace(/^\uFEFF/, "").trim();
  const xml = new DOMParser().parseFromString(cleanedXml, "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("Ungültiges XML");
  const items = elements(xml, "item");
  const feedItems = (items.length ? items : elements(xml, "entry")).slice(0, 150);
  const ch = firstElement(xml, "channel") || xml;
  const feedTitleText = textValue(ch, "title");
  const feedDescText = textValue(ch, "description") || textValue(ch, "subtitle") || textValue(ch, "summary");

  const chImg = attribute(firstElement(ch, "image"), "href") || textValue(firstElement(ch, "image") || ch, "url");

  const mapped = feedItems.map(item => {
    const enclosures = elements(item, "enclosure").filter(el => attribute(el, "url"));
    const audioEnc = enclosures.find(el => isAudioCandidate(attribute(el, "url"), attribute(el, "type"))) || enclosures[0];

    const mediaContents = elements(item, "content").filter(el => attribute(el, "url"));
    const audioMc = mediaContents.find(el => isAudioCandidate(attribute(el, "url"), attribute(el, "type"))) || mediaContents[0];

    const links = elements(item, "link");
    const audioLnk = links.find(el => Object.is(attribute(el, "rel"), "enclosure") && isAudioCandidate(attribute(el, "href"), attribute(el, "type")))
      || links.find(el => (attribute(el, "type") || "").toLowerCase().startsWith("audio/"));
    const webLnk = links.find(el => attribute(el, "href") && !Object.is(attribute(el, "rel"), "enclosure"));

    const audio = attribute(audioEnc, "url") || attribute(audioMc, "url") || attribute(audioLnk, "href");
    const link = textValue(item, "link") || attribute(webLnk, "href") || "";
    const image = attribute(firstElement(item, "thumbnail"), "url") || attribute(firstElement(item, "image"), "href") || chImg;

    return {
      title: textValue(item, "title") || "Ohne Titel",
      description: textValue(item, "encoded") || textValue(item, "description") || textValue(item, "summary") || textValue(item, "content"),
      date: textValue(item, "pubDate") || textValue(item, "published") || textValue(item, "updated"),
      audio, link, image
    };
  });

  return { feedTitle: feedTitleText, feedDescription: feedDescText, items: mapped };
}

async function fetchWithTimeout(resource, ms = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(resource, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchViaProxy(proxy, encodedUrl) {
  const res = await fetchWithTimeout(proxy.prefix + encodedUrl, 6000);
  if (!res.ok) throw new Error("HTTP " + res.status);

  if (Object.is(proxy.type, "json_items")) {
    const data = await res.json();
    if (!Object.is(data.status, "ok") || !Array.isArray(data.items)) throw new Error("Invalid rss2json");
    const chImg = data.feed?.image || "";
    return {
      feedTitle: data.feed?.title || "",
      feedDescription: data.feed?.description || "",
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

  if (Object.is(proxy.type, "json_contents")) {
    const data = await res.json();
    if (!data.contents) throw new Error("Empty contents");
    return parseXmlFeed(data.contents);
  }

  const txt = await res.text();
  if (!txt.includes("<rss") && !txt.includes("<feed") && !txt.includes("<channel")) {
    throw new Error("No feed XML");
  }
  return parseXmlFeed(txt);
}

async function loadFeed(url) {
  try {
    const direct = await fetchWithTimeout(url, 3000);
    if (direct.ok) {
      const txt = await direct.text();
      if (txt.includes("<rss") || txt.includes("<feed")) return parseXmlFeed(txt);
    }
  } catch (e) {}

  const enc = encodeURIComponent(url);
  const xmlProxies = PROXIES.filter(p => !Object.is(p.type, "json_items"));
  const fallbackProxy = PROXIES.find(p => Object.is(p.type, "json_items"));

  try {
    return await Promise.any(xmlProxies.map(proxy => fetchViaProxy(proxy, enc)));
  } catch (e) {}

  if (fallbackProxy) {
    return await fetchViaProxy(fallbackProxy, enc);
  }
  throw new Error("Abruf fehlgeschlagen");
}


async function showAll() {
  const req = ++requestNumber;
  setActiveTab(-1);
  feedTitle.textContent = t("allTitle");
  episodes.innerHTML = ""; errorBox.innerHTML = ""; moreContainer.hidden = true;
  visibleCount = PAGE_SIZE;

  if (!podcasts.length) {
    statusEl.textContent = t("noPodcasts");
    feedInfoText.textContent = t("episodesCount")(0, 0);
    return;
  }

  statusEl.textContent = t("loadingAll");
  const failed = [];
  await Promise.allSettled(podcasts.map(async (p, i) => {
    if (!cache[i]) {
      try {
        const res = await loadFeed(p.url);
        cache[i] = res.items;
      } catch (e) { failed.push(p.name); }
    }
  }));
  if (!Object.is(req, requestNumber)) return;

  if (failed.length) errorBox.innerHTML = `<div class="error-banner">Hinweis / Note: ${failed.join(", ")}</div>`;
  currentEpisodes = [];
  podcasts.forEach((p, i) => (cache[i] || []).forEach(ep => currentEpisodes.push({ ...ep, podcastName: p.name })));
  currentEpisodes.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  statusEl.textContent = currentEpisodes.length ? "" : t("noEpisodes");
  if (currentEpisodes.length) renderVisibleEpisodes();
}

async function selectPodcast(i) {
  if (!podcasts[i]) return showAll();
  const req = ++requestNumber;
  setActiveTab(i);
  feedTitle.textContent = podcasts[i].name;
  episodes.innerHTML = ""; errorBox.innerHTML = ""; moreContainer.hidden = true;
  visibleCount = PAGE_SIZE;
  statusEl.textContent = t("loadingSingle");
  try {
    if (!cache[i]) {
      const res = await loadFeed(podcasts[i].url);
      cache[i] = res.items;
    }
    if (!Object.is(req, requestNumber)) return;
    currentEpisodes = cache[i].map(ep => ({ ...ep, podcastName: podcasts[i].name })).sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
    statusEl.textContent = "";
    renderVisibleEpisodes();
  } catch (e) {
    if (Object.is(req, requestNumber)) statusEl.textContent = t("feedError");
  }
}

const ALLOWED_TAGS = new Set(["P", "BR", "A", "STRONG", "B", "EM", "I", "UL", "OL", "LI"]);
const SAFE_PROTOCOLS = ["https:", "http:"];

function sanitizeShownotesHtml(rawHtml) {
  if (!rawHtml) return "";
  const doc = new DOMParser().parseFromString(rawHtml, "text/html");
  const out = document.createElement("div");

  function walk(node, target) {
    for (const child of node.childNodes) {
      if (Object.is(child.nodeType, Node.TEXT_NODE)) {
        target.appendChild(document.createTextNode(child.textContent));
      } else if (Object.is(child.nodeType, Node.ELEMENT_NODE)) {
        const tag = child.tagName.toUpperCase();
        if (ALLOWED_TAGS.has(tag)) {
          const el = document.createElement(tag.toLowerCase());
          if (Object.is(tag, "A")) {
            const href = (child.getAttribute("href") || "").trim();
            try {
              const u = new URL(href);
              if (SAFE_PROTOCOLS.includes(u.protocol)) {
                el.href = href;
                el.target = "_blank";
                el.rel = "noopener noreferrer";
              }
            } catch {}
          }
          walk(child, el);
          target.appendChild(el);
        } else {
          walk(child, target);
        }
      }
    }
  }

  walk(doc.body, out);
  return out.innerHTML.trim();
}

function formatDate(s) {
  if (!s) return t("unknownDate");
  const dt = new Date(s);
  if (isNaN(dt)) return s;
  const locale = Object.is(currentLang, "en") ? "en-US" : "de-DE";
  return dt.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  return hrs > 0
    ? `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    : `${mins}:${String(secs).padStart(2, "0")}`;
}

function updateDownloadButton(audioUrl, title) {
  const btn = document.getElementById("downloadBtn");
  if (!btn) return;
  const cleanUrl = (audioUrl || "").trim();
  let isValid = false;
  if (cleanUrl) {
    try {
      const u = new URL(cleanUrl);
      isValid = SAFE_PROTOCOLS.includes(u.protocol);
    } catch {}
  }

  if (isValid) {
    btn.href = cleanUrl;
    btn.dataset.ready = "1";
    btn.classList.remove("is-disabled");
    btn.setAttribute("aria-disabled", "false");
    btn.setAttribute("aria-label", title ? t("downloadEpAria")(title) : t("downloadAria"));
  } else {
    btn.removeAttribute("href");
    delete btn.dataset.ready;
    btn.classList.add("is-disabled");
    btn.setAttribute("aria-disabled", "true");
    btn.setAttribute("aria-label", t("downloadAria"));
  }
}

function syncSeekSliderFill(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  const isLight = document.body.classList.contains("light-mode");
  const accent = isLight ? "#7848e8" : "#c4a6ff";
  const track = isLight ? "#eceef3" : "#262932";
  seekSlider.style.background = `linear-gradient(to right, ${accent} ${clamped}%, ${track} ${clamped}%)`;
}

function syncPlayPauseIcon() {
  const isPlaying = !audioPlayer.paused && !audioPlayer.ended;
  playPauseBtn.setAttribute("aria-label", isPlaying ? t("pauseAria") : t("playAria"));
  playPauseBtn.innerHTML = isPlaying
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>';
}

function syncMuteIcon() {
  const isMuted = audioPlayer.muted;
  muteBtn.setAttribute("aria-pressed", String(isMuted));
  muteBtn.setAttribute("aria-label", isMuted ? t("unmuteAria") : t("muteAria"));
  muteBtn.innerHTML = isMuted
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
}

function savePlayerState(overrideTime) {
  if (!currentEpisodeMeta) return;
  const cur = typeof overrideTime === "number" ? overrideTime : audioPlayer.currentTime;
  const dur = audioPlayer.duration;
  updateHistory(currentEpisodeMeta.audio, cur, dur);
  const state = {
    audio: currentEpisodeMeta.audio,
    title: currentEpisodeMeta.title,
    podcastName: currentEpisodeMeta.podcastName,
    time: isFinite(cur) ? cur : 0,
    speed: currentSpeed,
    muted: audioPlayer.muted
  };
  try { localStorage.setItem(PLAYER_STATE_KEY, JSON.stringify(state)); } catch (e) {}
}

function loadPlayerState() {
  try {
    const raw = localStorage.getItem(PLAYER_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function applySpeed(speed) {
  currentSpeed = PLAYBACK_SPEEDS.includes(speed) ? speed : 1;
  audioPlayer.playbackRate = currentSpeed;
  const btn = document.getElementById("speedBtn");
  const formatted = currentSpeed.toFixed(2).replace(/\.00$/, ".0");
  if (btn) {
    btn.textContent = formatted + "x";
    btn.setAttribute("aria-label", t("speedLabel")(formatted));
  }
  savePlayerState();
}

function cycleSpeed() {
  const idx = PLAYBACK_SPEEDS.indexOf(currentSpeed);
  applySpeed(PLAYBACK_SPEEDS[(idx + 1) % PLAYBACK_SPEEDS.length]);
}

function skipAudio(delta) {
  if (!audioPlayer.src) return;
  const target = Math.max(0, Math.min(audioPlayer.duration || Infinity, (audioPlayer.currentTime || 0) + delta));
  audioPlayer.currentTime = target;
  savePlayerState(target);
}

function togglePlayPause() {
  if (!audioPlayer.src) return;
  if (audioPlayer.paused) {
    audioPlayer.play().catch(() => { nowPlaying.textContent = t("playError"); });
  } else {
    audioPlayer.pause();
    savePlayerState();
  }
}

function toggleMute() {
  audioPlayer.muted = !audioPlayer.muted;
  syncMuteIcon();
  savePlayerState();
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

function refreshEpisodeBadges() {
  document.querySelectorAll(".episode[data-audio]").forEach(card => {
    const audioUrl = card.dataset.audio;
    const epTitle = card.dataset.title || "";
    const podName = card.dataset.podcast || "";
    const hist = playHistory[audioUrl];
    const isFinished = Boolean(hist && hist.finished);
    const hasProgress = Boolean(hist && !hist.finished && hist.time >= 10 && hist.duration > 0);
    const pct = hasProgress ? Math.min(99, Math.round((hist.time / hist.duration) * 100)) : 0;

    card.classList.toggle("is-played", isFinished);

    const actionsEl = card.querySelector(".actions");
    const playBtn = card.querySelector(".play-button");
    if (!actionsEl || !playBtn) return;

    let badge = actionsEl.querySelector(".played-badge");
    if (isFinished) {
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "played-badge";
        badge.textContent = t("playedBadge");
        actionsEl.appendChild(badge);
      }
      playBtn.textContent = t("listenBtn");
      playBtn.setAttribute("aria-label", t("playedEpLabel")(podName, epTitle));
    } else {
      if (badge) badge.remove();
      if (hasProgress) {
        playBtn.textContent = t("resumeBtn")(pct);
        playBtn.setAttribute("aria-label", t("resumeEpLabel")(podName, epTitle, pct));
      } else {
        playBtn.textContent = t("listenBtn");
        playBtn.setAttribute("aria-label", t("listenEpLabel")(podName, epTitle));
      }
    }
  });
}

function renderVisibleEpisodes() {
  const slice = currentEpisodes.slice(0, visibleCount);
  episodes.innerHTML = "";

  slice.forEach(ep => {
    const div = document.createElement("article");
    div.className = "episode";
    if (ep.audio) {
      div.dataset.audio = ep.audio;
      div.dataset.title = ep.title;
      div.dataset.podcast = ep.podcastName;
    }

    const img = document.createElement("img");
    img.className = "cover";
    img.alt = "";
    img.loading = "lazy";
    try {
      const urlObj = new URL(ep.image);
      if (SAFE_PROTOCOLS.includes(urlObj.protocol)) img.src = urlObj.href;
    } catch (e) {}
    img.onerror = () => { img.style.visibility = "hidden"; };
    div.appendChild(img);

    const content = document.createElement("div");
    content.className = "episode-content";

    const pod = document.createElement("div");
    pod.className = "podcast-label";
    pod.textContent = ep.podcastName;

    const h3 = document.createElement("h3");
    h3.textContent = ep.title;

    const date = document.createElement("div");
    date.className = "date";
    date.textContent = formatDate(ep.date);

    const descWrap = document.createElement("div");
    descWrap.className = "description-wrap";

    const desc = document.createElement("div");
    desc.className = "description";
    const cleanText = (new DOMParser().parseFromString(ep.description || "", "text/html").body.textContent || "").replace(/\s+/g, " ").trim();
    const shortText = cleanText.length > 180 ? cleanText.substring(0, 180) + " ..." : cleanText;
    desc.textContent = shortText;
    descWrap.appendChild(desc);

    const safeHtml = sanitizeShownotesHtml(ep.description || "");
    const hasRichNotes = cleanText.length > 180 || /<(a|ul|ol|li|p|br)\b/i.test(safeHtml);

    if (hasRichNotes && cleanText.length > 0) {
      let isExpanded = false;
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "shownotes-toggle";
      toggleBtn.textContent = t("showMoreBtn");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", t("showMoreAria")(ep.title));

      toggleBtn.addEventListener("click", () => {
        isExpanded = !isExpanded;
        desc.classList.toggle("is-expanded", isExpanded);
        if (isExpanded) {
          desc.innerHTML = safeHtml || cleanText;
          toggleBtn.textContent = t("showLessBtn");
          toggleBtn.setAttribute("aria-expanded", "true");
          toggleBtn.setAttribute("aria-label", t("showLessAria")(ep.title));
        } else {
          desc.textContent = shortText;
          toggleBtn.textContent = t("showMoreBtn");
          toggleBtn.setAttribute("aria-expanded", "false");
          toggleBtn.setAttribute("aria-label", t("showMoreAria")(ep.title));
        }
      });
      descWrap.appendChild(toggleBtn);
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    const hist = ep.audio ? playHistory[ep.audio] : null;
    const isFinished = Boolean(hist && hist.finished);
    const hasProgress = Boolean(hist && !hist.finished && hist.time >= 10 && hist.duration > 0);
    const pct = hasProgress ? Math.min(99, Math.round((hist.time / hist.duration) * 100)) : 0;

    if (isFinished) div.classList.add("is-played");

    if (ep.audio) {
      const btn = document.createElement("button");
      btn.className = "play-button";
      if (isFinished) {
        btn.textContent = t("listenBtn");
        btn.setAttribute("aria-label", t("playedEpLabel")(ep.podcastName, ep.title));
      } else if (hasProgress) {
        btn.textContent = t("resumeBtn")(pct);
        btn.setAttribute("aria-label", t("resumeEpLabel")(ep.podcastName, ep.title, pct));
      } else {
        btn.textContent = t("listenBtn");
        btn.setAttribute("aria-label", t("listenEpLabel")(ep.podcastName, ep.title));
      }
      btn.addEventListener("click", () => playAudio(ep.audio, ep.title, ep.podcastName, ep.image || ""));
      actions.appendChild(btn);

      if (isFinished) {
        const badge = document.createElement("span");
        badge.className = "played-badge";
        badge.textContent = t("playedBadge");
        actions.appendChild(badge);
      }
    } else {
      const badge = document.createElement("span");
      badge.className = "meta-badge";
      badge.textContent = t("metaOnly");
      actions.appendChild(badge);
    }

    if (ep.link) {
      const a = document.createElement("a");
      a.className = "link-button";
      a.href = ep.link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = t("toEpisode");
      a.setAttribute("aria-label", t("linkEpLabel")(ep.title));
      actions.appendChild(a);
    }

    content.append(pod, h3, date, descWrap, actions);
    div.appendChild(content);
    episodes.appendChild(div);
  });

  moreContainer.hidden = visibleCount >= currentEpisodes.length;
  feedInfoText.textContent = t("episodesCount")(slice.length, currentEpisodes.length);
}

function loadMore() {
  visibleCount += PAGE_SIZE;
  renderVisibleEpisodes();
}

function playAudio(url, title, podcastName, image = "", resumeTime = 0, autoPlay = true) {
  currentEpisodeMeta = { audio: url, title, podcastName, image };
  nowPlaying.textContent = `${podcastName} – ${title}`;
  updateDownloadButton(url, title);
  setupMediaSession(currentEpisodeMeta);

  const hist = playHistory[url];
  const savedTime = resumeTime > 0 ? resumeTime : (hist && !hist.finished && hist.time >= 10 ? hist.time : 0);

  audioPlayer.src = url;
  audioPlayer.playbackRate = currentSpeed;
  if (savedTime > 0) {
    audioPlayer.addEventListener("loadedmetadata", function onMeta() {
      audioPlayer.removeEventListener("loadedmetadata", onMeta);
      if (savedTime < audioPlayer.duration - 2) {
        audioPlayer.currentTime = savedTime;
      }
    });
  }

  if (autoPlay) {
    audioPlayer.play().catch(() => { nowPlaying.textContent = t("playError"); });
  }
  savePlayerState(savedTime);
}

seekSlider.addEventListener("input", () => {
  isSeeking = true;
  const pct = Number(seekSlider.value);
  syncSeekSliderFill(pct);
  if (isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
    timeDisplay.textContent = `${formatTime((pct / 100) * audioPlayer.duration)} / ${formatTime(audioPlayer.duration)}`;
  }
});

seekSlider.addEventListener("change", () => {
  if (isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
    const target = (Number(seekSlider.value) / 100) * audioPlayer.duration;
    audioPlayer.currentTime = target;
    savePlayerState(target);
  }
  isSeeking = false;
});

audioPlayer.addEventListener("play", syncPlayPauseIcon);
audioPlayer.addEventListener("pause", () => {
  syncPlayPauseIcon();
  savePlayerState();
  refreshEpisodeBadges();
});
audioPlayer.addEventListener("ended", () => {
  syncPlayPauseIcon();
  if (currentEpisodeMeta) {
    updateHistory(currentEpisodeMeta.audio, audioPlayer.duration || 1, audioPlayer.duration || 1);
    refreshEpisodeBadges();
  }
  savePlayerState(0);
});

audioPlayer.addEventListener("timeupdate", () => {
  const cur = audioPlayer.currentTime || 0;
  const dur = audioPlayer.duration;
  if (isFinite(dur) && dur > 0) {
    if (!isSeeking) {
      const pct = (cur / dur) * 100;
      seekSlider.value = String(pct);
      syncSeekSliderFill(pct);
    }
    timeDisplay.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
  } else {
    timeDisplay.textContent = `${formatTime(cur)} / 0:00`;
  }
  const now = Date.now();
  if (now - lastSaveTime > 5000) {
    lastSaveTime = now;
    savePlayerState(cur);
  }
});

window.addEventListener("pagehide", () => savePlayerState());
document.addEventListener("visibilitychange", () => {
  if (Object.is(document.visibilityState, "hidden")) savePlayerState();
});

function refreshAll() {
  cache = {};
  Object.is(activePodcast, -1) ? showAll() : selectPodcast(activePodcast);
}

let savedTheme = "dark";
try { savedTheme = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) {}
applyTheme(savedTheme);
applyLanguage();
updateDownloadButton(null);

const savedPlayer = loadPlayerState();
if (savedPlayer && savedPlayer.audio) {
  currentSpeed = PLAYBACK_SPEEDS.includes(savedPlayer.speed) ? savedPlayer.speed : 1;
  audioPlayer.muted = Boolean(savedPlayer.muted);
  syncMuteIcon();
  applySpeed(currentSpeed);
  playAudio(savedPlayer.audio, savedPlayer.title || "", savedPlayer.podcastName || "", savedPlayer.image || "", savedPlayer.time || 0, false);
} else {
  syncMuteIcon();
  applySpeed(1);
  syncSeekSliderFill(0);
}

showAll();

