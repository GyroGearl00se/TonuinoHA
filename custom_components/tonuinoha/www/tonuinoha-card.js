/* TonuinoHA Lovelace Card
 * Uses Home Assistant native elements (ha-card, ha-icon, ha-icon-button,
 * ha-button, ha-input, ha-input-search, ha-selector, ha-dialog, ha-alert)
 * and built-in `media_source/browse_media` + `media_source/search_media`.
 */

const CARD_TAG = "tonuinoha-card";
const EDITOR_TAG = "tonuinoha-card-editor";
const DEFAULT_LANGUAGE = "en";

/* Add new languages by adding a locale key (e.g. `fr: { ... }`) below. */
const TRANSLATIONS = {
  en: {
    card_name: "TonuinoHA Card",
    card_description:
      "Manage NFC tags and assign media from Home Assistant Media Source.",
    title_default: "TonuinoHA",
    add_manual: "Add tag manually",
    refresh: "Refresh",
    last_scanned: "Last scanned tag",
    mapped_tags: "Mapped tags",
    badge_assigned: "Assigned",
    badge_new: "New",
    box_prefix: "Box",
    not_assigned_yet: "Not assigned to any media yet.",
    no_tag_scanned: "No NFC tag scanned yet. Place a tag on your music box.",
    action_assign: "Assign",
    action_change: "Change",
    action_play: "Play",
    action_preview: "Preview",
    action_edit: "Edit",
    action_delete: "Delete",
    action_open: "Open",
    action_back: "Back",
    action_close: "Close",
    player_label: "Target / Preview Media Player",
    search_mappings_label: "Search (title, UID, path)",
    search_media_label: "Search / Filter...",
    empty_search_mappings: "No matching mappings found.",
    empty_mappings: "No NFC tags mapped yet.",
    empty_folder: "No items in this folder.",
    empty_media_search: "No results for \"{query}\".",
    loading_media: "Loading Media Source...",
    searching_media: "Searching recursively...",
    media_sources_root: "Media Sources",
    dialog_title_manual: "Add tag manually",
    dialog_title_select: "Select media (Media Source)",
    uid_label: "NFC UID (e.g. 04:AB:CD:12:34:56)",
    uid_placeholder: "04:AB:CD:12:34:56",
    uid_prefix: "NFC UID",
    display_name_label: "Display name (optional)",
    mode_label: "Playback mode",
    mode_single: "Single (file or stream)",
    mode_random: "Random (folder)",
    mode_album: "Album (folder in order)",
    mode_badge_random: "Random",
    mode_badge_album: "Album",
    mode_hint_folder: "Select a folder below and click Assign.",
    confirm_delete: "Delete mapping for tag {uid}?",
    notice_saved: "Tag {uid} saved.",
    notice_deleted: "Tag {uid} removed.",
    notice_playing: "Playback started on {player}.",
    error_subscribe: "Failed to connect to the TonuinoHA integration.",
    error_refresh: "Failed to refresh data.",
    error_save: "Save failed: {error}",
    error_delete: "Delete failed: {error}",
    error_play: "Playback failed: {error}",
    error_no_player: "Please select a media player first.",
    error_no_uid: "Please enter an NFC UID first.",
    error_scan_first: "Please scan an NFC tag first.",
    error_browse: "Failed to load Media Source.",
    editor_title: "Card title",
    editor_player: "Default media player (optional)",
    editor_language: "Language (optional, auto if empty)",
  },
  de: {
    card_name: "TonuinoHA Card",
    card_description:
      "Verwalte NFC-Tags und ordne Medien aus Home Assistant Media Source zu.",
    title_default: "TonuinoHA",
    add_manual: "Tag manuell hinzufügen",
    refresh: "Aktualisieren",
    last_scanned: "Zuletzt gescannter Tag",
    mapped_tags: "Zugeordnete Tags",
    badge_assigned: "Zugewiesen",
    badge_new: "Neu",
    box_prefix: "Box",
    not_assigned_yet: "Noch keinem Medium zugeordnet.",
    no_tag_scanned:
      "Noch kein NFC-Tag gescannt. Lege einen Tag auf deine Musikbox.",
    action_assign: "Zuweisen",
    action_change: "Ändern",
    action_play: "Abspielen",
    action_preview: "Vorschau abspielen",
    action_edit: "Bearbeiten",
    action_delete: "Löschen",
    action_open: "Öffnen",
    action_back: "Zurück",
    action_close: "Schließen",
    player_label: "Ziel / Vorschau Media Player",
    search_mappings_label: "Suchen (Titel, UID, Pfad)",
    search_media_label: "Suchen / Filtern...",
    empty_search_mappings: "Keine passenden Zuordnungen gefunden.",
    empty_mappings: "Noch keine NFC-Tags zugeordnet.",
    empty_folder: "Keine Einträge in diesem Ordner.",
    empty_media_search: "Keine Treffer für „{query}“.",
    loading_media: "Lade Media Source...",
    searching_media: "Suche rekursiv...",
    media_sources_root: "Media Sources",
    dialog_title_manual: "Tag manuell hinzufügen",
    dialog_title_select: "Medium auswählen (Media Source)",
    uid_label: "NFC-UID (z.B. 04:AB:CD:12:34:56)",
    uid_placeholder: "04:AB:CD:12:34:56",
    uid_prefix: "NFC-UID",
    display_name_label: "Anzeigename (optional)",
    mode_label: "Wiedergabemodus",
    mode_single: "Single (Datei oder Stream)",
    mode_random: "Random (Ordner zufällig)",
    mode_album: "Album (Ordner der Reihe nach)",
    mode_badge_random: "Random",
    mode_badge_album: "Album",
    mode_hint_folder: "Wähle unten einen Ordner aus und klicke auf Zuweisen.",
    confirm_delete: "Zuordnung für Tag {uid} wirklich löschen?",
    notice_saved: "Tag {uid} gespeichert.",
    notice_deleted: "Tag {uid} entfernt.",
    notice_playing: "Wiedergabe auf {player} gestartet.",
    error_subscribe: "Verbindung zur TonuinoHA Integration fehlgeschlagen.",
    error_refresh: "Daten konnten nicht aktualisiert werden.",
    error_save: "Speichern fehlgeschlagen: {error}",
    error_delete: "Löschen fehlgeschlagen: {error}",
    error_play: "Wiedergabe fehlgeschlagen: {error}",
    error_no_player: "Bitte zuerst einen Media Player auswählen.",
    error_no_uid: "Bitte zuerst eine NFC-UID eingeben.",
    error_scan_first: "Bitte zuerst einen NFC-Tag scannen.",
    error_browse: "Media Source konnte nicht geladen werden.",
    editor_title: "Kartentitel",
    editor_player: "Standard Media Player (optional)",
    editor_language: "Sprache (optional, leer = automatisch)",
  },
};

function resolveLanguage(hass, override) {
  const candidates = [
    override,
    hass?.locale?.language,
    hass?.language,
    typeof navigator !== "undefined" ? navigator.language : null,
  ];
  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const normalized = raw.trim().toLowerCase().replaceAll("_", "-");
    if (TRANSLATIONS[normalized]) return normalized;
    const base = normalized.split("-")[0];
    if (TRANSLATIONS[base]) return base;
  }
  return DEFAULT_LANGUAGE;
}

function translate(lang, key, vars = {}) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANGUAGE];
  let text = dict[key] ?? TRANSLATIONS[DEFAULT_LANGUAGE][key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replaceAll(`{${k}}`, String(v ?? ""));
  }
  return text;
}

function textInputTag() {
  return customElements.get("ha-input") ? "ha-input" : "ha-textfield";
}

function searchInputTag() {
  if (customElements.get("ha-input-search")) return "ha-input-search";
  return textInputTag();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatTime(iso, lang) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(lang || undefined);
  } catch {
    return iso;
  }
}

class TonuinoHACard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._unsub = null;
    this._subscribing = false;
    this._data = {
      mappings: {},
      last_scanned: null,
      default_media_player: null,
    };
    this._selectedPlayer = "";
    this._search = "";
    this._notice = null;
    this._brandsToken = null;
    this._brandsTokenPromise = null;

    // Media browser dialog state
    this._dialogOpen = false;
    this._dialogManual = false;
    this._dialogTargetUid = "";
    this._dialogTitleOverride = "";
    this._dialogMode = "single";
    this._mediaSearch = "";
    this._mediaSearchResults = null;
    this._mediaSearching = false;
    this._mediaSearchTimer = null;
    this._mediaSearchSeq = 0;
    this._mediaStack = [];
    this._mediaNode = null;
    this._mediaLoading = false;
    this._mediaError = null;
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig() {
    return {
      title: "",
      media_player: "",
      language: "",
    };
  }

  _lang() {
    return resolveLanguage(this._hass, this._config?.language);
  }

  _t(key, vars) {
    return translate(this._lang(), key, vars);
  }

  setConfig(config) {
    this._config = {
      title: "",
      media_player: "",
      language: "",
      ...config,
    };
    if (this._config.media_player && !this._selectedPlayer) {
      this._selectedPlayer = this._config.media_player;
    }
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) {
      this._render();
    }
    this._ensureSubscribed();
    this._syncSelectors();
  }

  connectedCallback() {
    if (this._hass) {
      this._ensureSubscribed();
    }
  }

  disconnectedCallback() {
    if (this._unsub) {
      this._unsub();
      this._unsub = null;
    }
    clearTimeout(this._mediaSearchTimer);
  }

  getCardSize() {
    const count = Object.keys(this._data?.mappings || {}).length;
    return Math.min(4 + Math.ceil(count / 2), 10);
  }

  async _ensureSubscribed() {
    if (this._unsub || this._subscribing || !this._hass?.connection) return;
    this._subscribing = true;
    try {
      const unsub = await this._hass.connection.subscribeMessage(
        (msg) => {
          if (msg) this._applyPayload(msg);
        },
        { type: "tonuinoha/subscribe" }
      );
      this._unsub = unsub;
      const initial = await this._hass.callWS({ type: "tonuinoha/get_data" });
      this._applyPayload(initial);
      this._ensureBrandsToken();
    } catch (err) {
      console.error("TonuinoHA: subscribe failed", err);
      this._setNotice("error", this._t("error_subscribe"));
    } finally {
      this._subscribing = false;
    }
  }

  async _ensureBrandsToken() {
    if (this._brandsToken || this._brandsTokenPromise || !this._hass?.callWS) {
      return this._brandsToken;
    }
    this._brandsTokenPromise = this._hass
      .callWS({ type: "brands/access_token" })
      .then((res) => {
        if (res?.token) {
          this._brandsToken = res.token;
          this._render();
        }
        return this._brandsToken;
      })
      .catch(() => null)
      .finally(() => {
        this._brandsTokenPromise = null;
      });
    return this._brandsTokenPromise;
  }

  _resolveThumbnailUrl(url) {
    if (!url) return null;
    const str = String(url);
    if (!str.startsWith("/api/brands/")) return str;
    if (!this._brandsToken) {
      this._ensureBrandsToken();
      return null;
    }
    if (str.includes("token=")) return str;
    const sep = str.includes("?") ? "&" : "?";
    return `${str}${sep}token=${encodeURIComponent(this._brandsToken)}`;
  }

  _applyPayload(payload) {
    this._data = {
      mappings: payload.mappings || {},
      last_scanned: payload.last_scanned || null,
      default_media_player: payload.default_media_player || null,
    };
    if (!this._selectedPlayer) {
      this._selectedPlayer =
        this._config.media_player ||
        this._data.last_scanned?.media_player ||
        this._data.default_media_player ||
        "";
    }
    this._render();
  }

  _setNotice(type, text) {
    this._notice = text ? { type, text } : null;
    this._render();
    if (text && type !== "error") {
      clearTimeout(this._noticeTimer);
      this._noticeTimer = setTimeout(() => {
        this._notice = null;
        this._render();
      }, 3500);
    }
  }

  _getEffectivePlayer() {
    return (
      this._selectedPlayer ||
      this._config.media_player ||
      this._data.last_scanned?.media_player ||
      this._data.default_media_player ||
      ""
    );
  }

  async _refreshData() {
    if (!this._hass) return;
    try {
      const payload = await this._hass.callWS({ type: "tonuinoha/get_data" });
      this._applyPayload(payload);
    } catch (err) {
      console.error("TonuinoHA: refresh failed", err);
      this._setNotice("error", this._t("error_refresh"));
    }
  }

  async _bindTag(uid, mediaContentId, title, mediaContentType, mode, thumbnail) {
    if (!uid || !mediaContentId) return;
    try {
      await this._hass.callWS({
        type: "tonuinoha/bind_tag",
        uid,
        media_content_id: mediaContentId,
        title: title || mediaContentId,
        media_content_type: mediaContentType || "music",
        mode: mode || "single",
        thumbnail: thumbnail || null,
      });
      this._setNotice("success", this._t("notice_saved", { uid }));
    } catch (err) {
      console.error("TonuinoHA: bind failed", err);
      this._setNotice(
        "error",
        this._t("error_save", { error: err.message || err })
      );
    }
  }

  async _deleteTag(uid) {
    if (!uid) return;
    if (!window.confirm(this._t("confirm_delete", { uid }))) return;
    try {
      await this._hass.callWS({
        type: "tonuinoha/delete_tag",
        uid,
      });
      this._setNotice("info", this._t("notice_deleted", { uid }));
    } catch (err) {
      console.error("TonuinoHA: delete failed", err);
      this._setNotice(
        "error",
        this._t("error_delete", { error: err.message || err })
      );
    }
  }

  async _playMedia(mediaContentId, mediaContentType = "music", mode = "single", uid = "") {
    const player = this._getEffectivePlayer();
    if (!player) {
      this._setNotice("error", this._t("error_no_player"));
      return;
    }
    try {
      await this._hass.callWS({
        type: "tonuinoha/play_media",
        media_content_id: mediaContentId,
        media_content_type: mediaContentType || "music",
        mode: mode || "single",
        uid: uid || "",
        media_player: player,
      });
      this._setNotice("info", this._t("notice_playing", { player }));
    } catch (err) {
      console.error("TonuinoHA: play failed", err);
      this._setNotice(
        "error",
        this._t("error_play", { error: err.message || err })
      );
    }
  }

  async _openMediaDialog(uid, manual = false) {
    if (!manual && !uid) {
      this._setNotice("error", this._t("error_scan_first"));
      return;
    }
    const existing = !manual && uid ? this._data.mappings[uid] : null;
    this._dialogOpen = true;
    this._dialogManual = manual;
    this._dialogTargetUid = uid || "";
    this._dialogTitleOverride = existing?.title || "";
    this._dialogMode = existing?.mode || "single";
    this._mediaSearch = "";
    this._mediaSearchResults = null;
    this._mediaSearching = false;
    clearTimeout(this._mediaSearchTimer);
    this._mediaStack = [];
    this._mediaNode = null;
    this._mediaError = null;
    this._mediaLoading = true;
    this._render();
    await this._browseMedia("", null, false);
  }

  _closeMediaDialog() {
    this._dialogOpen = false;
    this._dialogManual = false;
    this._dialogTargetUid = "";
    this._mediaSearch = "";
    this._mediaSearchResults = null;
    this._mediaSearching = false;
    clearTimeout(this._mediaSearchTimer);
    this._mediaError = null;
    this._mediaLoading = false;
    const dialog = this.shadowRoot.getElementById("media-dialog");
    if (dialog) dialog.remove();
  }

  async _browseMedia(mediaContentId, pushLabel = null, setLoading = true) {
    this._mediaSearch = "";
    this._mediaSearchResults = null;
    this._mediaSearching = false;
    this._mediaSearchSeq += 1;
    clearTimeout(this._mediaSearchTimer);
    const searchEl = this.shadowRoot.getElementById("media-search-input");
    if (searchEl) searchEl.value = "";
    if (setLoading) {
      this._mediaLoading = true;
      this._mediaError = null;
      this._updateMediaDialogContent();
    }
    try {
      const res = await this._hass.callWS({
        type: "media_source/browse_media",
        media_content_id: mediaContentId || "",
      });
      if (pushLabel !== null) {
        this._mediaStack.push({ title: pushLabel, id: mediaContentId });
      }
      this._mediaNode = res;
    } catch (err) {
      console.error("TonuinoHA: browse_media failed", err);
      this._mediaError = err?.message || this._t("error_browse");
    } finally {
      this._mediaLoading = false;
      this._updateMediaDialogContent();
    }
  }

  async _browseUp() {
    if (this._mediaStack.length <= 1) {
      this._mediaStack = [];
      await this._browseMedia("");
      return;
    }
    this._mediaStack.pop();
    const prev = this._mediaStack[this._mediaStack.length - 1];
    await this._browseMedia(prev.id);
  }

  _getCurrentMediaId() {
    return this._mediaStack.length
      ? this._mediaStack[this._mediaStack.length - 1].id || ""
      : "";
  }

  _getActiveMediaItems() {
    if (this._mediaSearch.trim() && Array.isArray(this._mediaSearchResults)) {
      return this._mediaSearchResults;
    }
    return this._mediaNode?.children || [];
  }

  _scheduleMediaSearch(rawQuery) {
    this._mediaSearch = rawQuery || "";
    clearTimeout(this._mediaSearchTimer);
    const query = this._mediaSearch.trim();
    const seq = ++this._mediaSearchSeq;

    if (!query) {
      this._mediaSearchResults = null;
      this._mediaSearching = false;
      this._updateMediaDialogContent();
      return;
    }

    this._mediaSearching = true;
    this._updateMediaDialogContent();

    this._mediaSearchTimer = setTimeout(() => {
      this._runMediaSearch(query, seq);
    }, 250);
  }

  async _runMediaSearch(query, seq) {
    const currentId = this._getCurrentMediaId();
    const lower = query.toLowerCase();
    const matchesLocal = (item) =>
      (item.title || "").toLowerCase().includes(lower) ||
      (item.media_content_id || "").toLowerCase().includes(lower);

    let results = [];
    let usedRemote = false;

    try {
      if (currentId) {
        const res = await this._hass.callWS({
          type: "media_source/search_media",
          media_content_id: currentId,
          search_query: query,
        });
        results = Array.isArray(res?.result) ? res.result : [];
        usedRemote = true;
      } else {
        const rootChildren = this._mediaNode?.children || [];
        const targets = rootChildren.filter(
          (c) => c.can_expand && c.media_content_id
        );
        const settled = await Promise.allSettled(
          targets.map((target) =>
            this._hass.callWS({
              type: "media_source/search_media",
              media_content_id: target.media_content_id,
              search_query: query,
            })
          )
        );
        const seen = new Set();
        settled.forEach((entry) => {
          if (entry.status === "fulfilled" && Array.isArray(entry.value?.result)) {
            usedRemote = true;
            entry.value.result.forEach((item) => {
              const key = item.media_content_id || item.title;
              if (!seen.has(key)) {
                seen.add(key);
                results.push(item);
              }
            });
          }
        });
        rootChildren.filter(matchesLocal).forEach((item) => {
          const key = item.media_content_id || item.title;
          if (!seen.has(key)) {
            seen.add(key);
            results.push(item);
          }
        });
      }
    } catch (err) {
      console.debug("TonuinoHA: search_media fallback to local filter", err);
    }

    if (seq !== this._mediaSearchSeq) return;

    if (!usedRemote) {
      results = (this._mediaNode?.children || []).filter(matchesLocal);
    }

    this._mediaSearchResults = results;
    this._mediaSearching = false;
    this._updateMediaDialogContent();
  }

  _syncSelectors() {
    const playerSel = this.shadowRoot.getElementById("player-selector");
    if (playerSel && this._hass) {
      playerSel.hass = this._hass;
      playerSel.selector = { entity: { domain: "media_player" } };
      playerSel.value = this._selectedPlayer || "";
      playerSel.label = this._t("player_label");
    }

    const modeSel = this.shadowRoot.getElementById("mode-selector");
    if (modeSel && this._hass) {
      modeSel.hass = this._hass;
      modeSel.selector = {
        select: {
          mode: "dropdown",
          options: [
            { value: "single", label: this._t("mode_single") },
            { value: "random", label: this._t("mode_random") },
            { value: "album", label: this._t("mode_album") },
          ],
        },
      };
      modeSel.value = this._dialogMode || "single";
      modeSel.label = this._t("mode_label");
    }
  }

  _buildCardInnerHtml() {
    const lang = this._lang();
    const last = this._data.last_scanned;
    const mappings = this._data.mappings || {};
    const lastMapping = last?.uid ? mappings[last.uid] : null;
    const allEntries = Object.values(mappings).sort((a, b) =>
      (a.title || a.uid).localeCompare(b.title || b.uid)
    );
    const term = this._search.trim().toLowerCase();
    const filteredEntries = term
      ? allEntries.filter(
          (m) =>
            (m.title || "").toLowerCase().includes(term) ||
            (m.uid || "").toLowerCase().includes(term) ||
            (m.media_content_id || "").toLowerCase().includes(term)
        )
      : allEntries;

    const lastBoxLabel =
      last?.friendly_name || last?.device_name || last?.media_player || "";

    const noticeHtml = this._notice
      ? `<ha-alert alert-type="${escapeHtml(this._notice.type)}">${escapeHtml(
          this._notice.text
        )}</ha-alert>`
      : "";

    const lastHtml = last?.uid
      ? `
        <div class="last-box">
          <div class="last-main">
            <ha-icon icon="mdi:nfc-variant"></ha-icon>
            <div class="last-info">
              <div class="uid-row">
                <span class="uid-value">${escapeHtml(last.uid)}</span>
                ${
                  lastMapping
                    ? `<span class="badge badge-ok">${escapeHtml(
                        this._t("badge_assigned")
                      )}</span>`
                    : `<span class="badge badge-new">${escapeHtml(
                        this._t("badge_new")
                      )}</span>`
                }
              </div>
              <div class="sub">
                ${
                  lastBoxLabel
                    ? `${escapeHtml(this._t("box_prefix"))}: ${escapeHtml(
                        lastBoxLabel
                      )} · `
                    : ""
                }${escapeHtml(formatTime(last.timestamp, lang))}
              </div>
              ${
                lastMapping
                  ? `<div class="sub mapped">→ ${escapeHtml(
                      lastMapping.title
                    )}</div>`
                  : `<div class="sub">${escapeHtml(
                      this._t("not_assigned_yet")
                    )}</div>`
              }
            </div>
          </div>
          <div class="last-actions">
            <ha-button id="assign-last-btn" raised>
              <ha-icon slot="icon" icon="mdi:playlist-music"></ha-icon>
              ${escapeHtml(
                lastMapping ? this._t("action_change") : this._t("action_assign")
              )}
            </ha-button>
          </div>
        </div>`
      : `
        <div class="last-box empty">
          <ha-icon icon="mdi:nfc-search-variant"></ha-icon>
          <span>${escapeHtml(this._t("no_tag_scanned"))}</span>
        </div>`;

    const mappingsHtml = filteredEntries.length
      ? filteredEntries
          .map((item) => {
            const mode = item.mode || "single";
            const isRadio = (item.media_content_id || "").includes(
              "radio_browser"
            );
            const icon =
              mode === "random"
                ? "mdi:shuffle-variant"
                : mode === "album"
                ? "mdi:folder-music"
                : isRadio
                ? "mdi:radio"
                : "mdi:music-note";
            const modeBadge =
              mode === "random"
                ? `<span class="badge badge-mode">${escapeHtml(
                    this._t("mode_badge_random")
                  )}</span>`
                : mode === "album"
                ? `<span class="badge badge-mode">${escapeHtml(
                    this._t("mode_badge_album")
                  )}</span>`
                : "";
            const thumbUrl = this._resolveThumbnailUrl(item.thumbnail);
            const iconHtml = thumbUrl
              ? `<img class="thumb" src="${escapeHtml(
                  thumbUrl
                )}" alt="" loading="lazy" />`
              : `<div class="thumb-icon"><ha-icon icon="${icon}"></ha-icon></div>`;
            return `
              <div class="mapping-row" data-uid="${escapeHtml(item.uid)}">
                ${iconHtml}
                <div class="row-info">
                  <div class="row-title-wrap">
                    <span class="row-title">${escapeHtml(
                      item.title || item.media_content_id
                    )}</span>
                    ${modeBadge}
                  </div>
                  <div class="row-sub">
                    <span class="mono">${escapeHtml(item.uid)}</span>
                    <span class="sep">·</span>
                    <span class="truncate" title="${escapeHtml(
                      item.media_content_id
                    )}">${escapeHtml(item.media_content_id)}</span>
                  </div>
                </div>
                <div class="row-actions">
                  <ha-icon-button class="play-btn" title="${escapeHtml(
                    this._t("action_play")
                  )}">
                    <ha-icon icon="mdi:play"></ha-icon>
                  </ha-icon-button>
                  <ha-icon-button class="edit-btn" title="${escapeHtml(
                    this._t("action_edit")
                  )}">
                    <ha-icon icon="mdi:pencil"></ha-icon>
                  </ha-icon-button>
                  <ha-icon-button class="del-btn" title="${escapeHtml(
                    this._t("action_delete")
                  )}">
                    <ha-icon icon="mdi:delete-outline"></ha-icon>
                  </ha-icon-button>
                </div>
              </div>`;
          })
          .join("")
      : `<div class="empty-list">${escapeHtml(
          term ? this._t("empty_search_mappings") : this._t("empty_mappings")
        )}</div>`;

    const searchTag = searchInputTag();
    const cardTitle = this._config.title || this._t("title_default");
    const isDark = !!this._hass?.themes?.darkMode;
    const brandIconPath = isDark
      ? "/api/brands/integration/tonuinoha/dark_icon.png"
      : "/api/brands/integration/tonuinoha/icon.png";
    const brandIconUrl = this._resolveThumbnailUrl(brandIconPath);
    const headerIconHtml = brandIconUrl
      ? `<img class="header-icon" src="${escapeHtml(brandIconUrl)}" alt="" />`
      : `<ha-icon icon="mdi:music-box"></ha-icon>`;

    return `
      <div class="header">
        <div class="title-wrap">
          ${headerIconHtml}
          <span class="title">${escapeHtml(cardTitle)}</span>
          <span class="count-pill">${allEntries.length}</span>
        </div>
        <div class="row-actions">
          <ha-icon-button id="add-manual-btn" title="${escapeHtml(
            this._t("add_manual")
          )}">
            <ha-icon icon="mdi:plus"></ha-icon>
          </ha-icon-button>
          <ha-icon-button id="refresh-btn" title="${escapeHtml(
            this._t("refresh")
          )}">
            <ha-icon icon="mdi:refresh"></ha-icon>
          </ha-icon-button>
        </div>
      </div>

      ${noticeHtml}

      <div class="section-label">${escapeHtml(this._t("last_scanned"))}</div>
      ${lastHtml}

      <div class="player-row">
        <ha-selector id="player-selector"></ha-selector>
      </div>

      <div class="section-label">${escapeHtml(this._t("mapped_tags"))}</div>
      ${
        allEntries.length > 4
          ? `<div class="search-row">
              <${searchTag}
                id="search-input"
                label="${escapeHtml(this._t("search_mappings_label"))}"
                placeholder="${escapeHtml(this._t("search_mappings_label"))}"
                value="${escapeHtml(this._search)}"
              ></${searchTag}>
            </div>`
          : ""
      }
      <div class="list">
        ${mappingsHtml}
      </div>
    `;
  }

  _render() {
    const existingDialog = this.shadowRoot.getElementById("media-dialog");
    const keepDialog = this._dialogOpen && existingDialog;
    const cardInner = this._buildCardInnerHtml();

    if (!keepDialog) {
      const dialogHtml = this._dialogOpen ? this._renderMediaDialogHtml() : "";
      this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card { padding: 16px; }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 12px;
        }
        .title-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .header-icon {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          object-fit: contain;
          flex-shrink: 0;
        }
        .title {
          font-size: 1.25rem;
          font-weight: 500;
          color: var(--primary-text-color);
        }
        .count-pill {
          font-size: 0.75rem;
          padding: 2px 8px;
          border-radius: 12px;
          background: var(--secondary-background-color);
          color: var(--secondary-text-color);
        }
        ha-alert { display: block; margin-bottom: 12px; }
        .section-label {
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin: 14px 0 6px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .last-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding: 12px;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--secondary-background-color);
          border: 1px solid var(--divider-color);
        }
        .last-box.empty {
          justify-content: flex-start;
          color: var(--secondary-text-color);
        }
        .last-main {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          flex: 1;
        }
        .last-info { min-width: 0; }
        .uid-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .uid-value {
          font-family: var(--code-font-family, monospace);
          font-weight: 600;
          font-size: 1rem;
        }
        .badge {
          font-size: 0.72rem;
          padding: 2px 8px;
          border-radius: 10px;
          font-weight: 500;
          flex-shrink: 0;
        }
        .badge-ok {
          background: rgba(var(--rgb-success-color, 67, 160, 71), 0.16);
          color: var(--success-color, #43a047);
        }
        .badge-new {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #fb8c00);
        }
        .badge-mode {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          color: var(--primary-color);
        }
        .sub {
          font-size: 0.82rem;
          color: var(--secondary-text-color);
          margin-top: 2px;
        }
        .sub.mapped {
          color: var(--primary-text-color);
          font-weight: 500;
        }
        .player-row { margin-top: 12px; }
        .search-row { margin: 8px 0; }
        ha-input,
        ha-input-search,
        ha-textfield,
        ha-selector {
          display: block;
          width: 100%;
        }
        .list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 360px;
          overflow-y: auto;
        }
        .mapping-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1px solid var(--divider-color);
          background: var(--card-background-color);
        }
        .mapping-row[hidden] { display: none; }
        .thumb,
        .thumb-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          flex-shrink: 0;
          object-fit: cover;
        }
        .thumb-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--secondary-background-color);
          color: var(--primary-color);
        }
        .row-info { flex: 1; min-width: 0; }
        .row-title-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .row-title {
          font-size: 0.95rem;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .row-sub {
          font-size: 0.78rem;
          color: var(--secondary-text-color);
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .mono {
          font-family: var(--code-font-family, monospace);
          flex-shrink: 0;
        }
        .truncate {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .row-actions {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        .del-btn { color: var(--error-color, #db4437); }
        .empty-list {
          padding: 16px;
          text-align: center;
          color: var(--secondary-text-color);
          font-size: 0.9rem;
        }
        .dialog-fields {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .dialog-toolbar {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 10px 0 6px;
        }
        .dialog-path {
          font-size: 0.85rem;
          color: var(--secondary-text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          flex: 1;
        }
        .mode-hint {
          font-size: 0.8rem;
          color: var(--secondary-text-color);
        }
        .media-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 45vh;
          min-height: 180px;
          overflow-y: auto;
          margin-top: 10px;
        }
        .media-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
          border-radius: 8px;
          border: 1px solid var(--divider-color);
        }
        .media-row.clickable { cursor: pointer; }
        .media-row.clickable:hover {
          background: var(--secondary-background-color);
        }
        .dialog-uid {
          font-family: var(--code-font-family, monospace);
          font-size: 0.85rem;
          color: var(--secondary-text-color);
        }
      </style>

      <ha-card>${cardInner}</ha-card>
      ${dialogHtml}
    `;

      this._bindEvents();
      this._syncSelectors();
    } else {
      const cardEl = this.shadowRoot.querySelector("ha-card");
      if (cardEl) {
        cardEl.innerHTML = cardInner;
        this._bindCardEvents();
        this._syncSelectors();
      }
      this._updateMediaDialogContent();
    }
  }

  _buildMediaListHtml() {
    if (this._mediaLoading) {
      return `<div class="empty-list">${escapeHtml(
        this._t("loading_media")
      )}</div>`;
    }
    if (this._mediaSearching) {
      return `<div class="empty-list">${escapeHtml(
        this._t("searching_media")
      )}</div>`;
    }
    if (this._mediaError) {
      return `<ha-alert alert-type="error">${escapeHtml(
        this._mediaError
      )}</ha-alert>`;
    }
    const items = this._getActiveMediaItems();
    const isSearch = !!this._mediaSearch.trim();
    if (!items.length) {
      return `<div class="empty-list">${escapeHtml(
        isSearch
          ? this._t("empty_media_search", { query: this._mediaSearch })
          : this._t("empty_folder")
      )}</div>`;
    }
    const isFolderMode =
      this._dialogMode === "random" || this._dialogMode === "album";

    return items
      .map((item, idx) => {
        const isFolder = !!item.can_expand;
        const isPlayable = !!item.can_play;
        const canAssign = isFolderMode
          ? isFolder && !!item.media_content_id
          : isPlayable;
        const icon = isFolder
          ? "mdi:folder"
          : (item.media_content_id || "").includes("radio_browser")
          ? "mdi:radio"
          : "mdi:music-note";
        const thumbUrl = this._resolveThumbnailUrl(item.thumbnail);
        const thumb = thumbUrl
          ? `<img class="thumb" src="${escapeHtml(
              thumbUrl
            )}" alt="" loading="lazy" />`
          : `<div class="thumb-icon"><ha-icon icon="${icon}"></ha-icon></div>`;
        return `
          <div class="media-row ${
            isFolder ? "clickable" : ""
          }" data-idx="${idx}">
            ${thumb}
            <div class="row-info">
              <div class="row-title">${escapeHtml(item.title)}</div>
              <div class="row-sub">
                <span class="truncate">${escapeHtml(
                  item.media_content_id || ""
                )}</span>
              </div>
            </div>
            <div class="row-actions">
              ${
                canAssign
                  ? `<ha-icon-button class="media-preview-btn" data-idx="${idx}" title="${escapeHtml(
                       this._t("action_preview")
                     )}">
                       <ha-icon icon="mdi:play"></ha-icon>
                     </ha-icon-button>
                     <ha-button class="media-select-btn" data-idx="${idx}">
                       ${escapeHtml(this._t("action_assign"))}
                     </ha-button>`
                  : ""
              }
              ${
                isFolder
                  ? `<ha-icon-button class="media-open-btn" data-idx="${idx}" title="${escapeHtml(
                       this._t("action_open")
                     )}">
                       <ha-icon icon="mdi:chevron-right"></ha-icon>
                     </ha-icon-button>`
                  : ""
              }
            </div>
          </div>`;
      })
      .join("");
  }

  _updateMediaDialogContent() {
    const dialog = this.shadowRoot.getElementById("media-dialog");
    if (!dialog) return;
    const breadcrumb =
      this._mediaStack.length > 0
        ? this._mediaStack.map((s) => s.title).join(" / ")
        : this._t("media_sources_root");
    const pathEl = dialog.querySelector(".dialog-path");
    if (pathEl) pathEl.textContent = breadcrumb;
    const backBtn = dialog.querySelector("#media-back-btn");
    if (backBtn) {
      if (this._mediaStack.length) {
        backBtn.removeAttribute("disabled");
      } else {
        backBtn.setAttribute("disabled", "");
      }
    }
    const hintEl = dialog.querySelector(".mode-hint");
    if (hintEl) {
      const isFolderMode =
        this._dialogMode === "random" || this._dialogMode === "album";
      hintEl.textContent = isFolderMode ? this._t("mode_hint_folder") : "";
    }
    const listEl = dialog.querySelector(".media-list");
    if (listEl) {
      listEl.innerHTML = this._buildMediaListHtml();
      this._bindMediaListEvents();
    }
  }

  _renderMediaDialogHtml() {
    const breadcrumb =
      this._mediaStack.length > 0
        ? this._mediaStack.map((s) => s.title).join(" / ")
        : this._t("media_sources_root");
    const bodyHtml = this._buildMediaListHtml();
    const heading = this._dialogManual
      ? this._t("dialog_title_manual")
      : this._t("dialog_title_select");
    const inputTag = textInputTag();
    const searchTag = searchInputTag();
    const isFolderMode =
      this._dialogMode === "random" || this._dialogMode === "album";
    const uidField = this._dialogManual
      ? `<${inputTag}
          id="uid-input"
          label="${escapeHtml(this._t("uid_label"))}"
          placeholder="${escapeHtml(this._t("uid_placeholder"))}"
          value="${escapeHtml(this._dialogTargetUid)}"
        ></${inputTag}>`
      : `<div class="dialog-uid">${escapeHtml(
          this._t("uid_prefix")
        )}: ${escapeHtml(this._dialogTargetUid)}</div>`;

    return `
      <ha-dialog id="media-dialog" open heading="${escapeHtml(heading)}">
        <div class="dialog-fields">
          ${uidField}
          <${inputTag}
            id="title-override"
            label="${escapeHtml(this._t("display_name_label"))}"
            placeholder="${escapeHtml(this._t("display_name_label"))}"
            value="${escapeHtml(this._dialogTitleOverride)}"
          ></${inputTag}>
          <ha-selector id="mode-selector"></ha-selector>
          <div class="mode-hint">${escapeHtml(
            isFolderMode ? this._t("mode_hint_folder") : ""
          )}</div>
        </div>
        <div class="dialog-toolbar">
          <ha-icon-button id="media-back-btn" title="${escapeHtml(
            this._t("action_back")
          )}" ${this._mediaStack.length ? "" : "disabled"}>
            <ha-icon icon="mdi:arrow-left"></ha-icon>
          </ha-icon-button>
          <span class="dialog-path">${escapeHtml(breadcrumb)}</span>
        </div>
        <${searchTag}
          id="media-search-input"
          label="${escapeHtml(this._t("search_media_label"))}"
          placeholder="${escapeHtml(this._t("search_media_label"))}"
          value="${escapeHtml(this._mediaSearch)}"
        ></${searchTag}>
        <div class="media-list">
          ${bodyHtml}
        </div>
        <ha-button slot="secondaryAction" id="media-close-btn">
          ${escapeHtml(this._t("action_close"))}
        </ha-button>
      </ha-dialog>`;
  }

  _bindCardEvents() {
    this.shadowRoot
      .getElementById("add-manual-btn")
      ?.addEventListener("click", () => this._openMediaDialog("", true));

    this.shadowRoot
      .getElementById("refresh-btn")
      ?.addEventListener("click", () => this._refreshData());

    this.shadowRoot
      .getElementById("assign-last-btn")
      ?.addEventListener("click", () =>
        this._openMediaDialog(this._data.last_scanned?.uid)
      );

    this.shadowRoot
      .getElementById("player-selector")
      ?.addEventListener("value-changed", (ev) => {
        this._selectedPlayer = ev.detail?.value || "";
      });

    const searchInput = this.shadowRoot.getElementById("search-input");
    const onCardSearch = (ev) => {
      const search = ev.detail?.value ?? ev.target?.value ?? "";
      if (search === this._search) return;
      this._search = search;
      this._filterMappingsList();
    };
    searchInput?.addEventListener("input", onCardSearch);
    searchInput?.addEventListener("value-changed", onCardSearch);
    searchInput?.addEventListener("clear", () => {
      this._search = "";
      this._filterMappingsList();
    });

    this._bindMappingRowEvents(this.shadowRoot);
  }

  _filterMappingsList() {
    const list = this.shadowRoot.querySelector(".list");
    if (!list) return;

    const term = this._search.trim().toLowerCase();
    let visibleCount = 0;
    list.querySelectorAll(".mapping-row").forEach((row) => {
      const item = this._data.mappings[row.dataset.uid];
      const matches =
        !term ||
        [item?.title, item?.uid, item?.media_content_id].some((value) =>
          (value || "").toLowerCase().includes(term)
        );
      row.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    const emptyMessage = list.querySelector(".empty-list");
    if (visibleCount === 0) {
      const message = emptyMessage || document.createElement("div");
      message.className = "empty-list";
      message.textContent = this._t("empty_search_mappings");
      if (!emptyMessage) list.append(message);
    } else {
      emptyMessage?.remove();
    }
  }

  _bindMappingRowEvents(root) {
    root.querySelectorAll(".mapping-row").forEach((row) => {
      const uid = row.dataset.uid;
      const item = this._data.mappings[uid];
      if (!item) return;
      row.querySelector(".play-btn")?.addEventListener("click", () => {
        this._playMedia(
          item.media_content_id,
          item.media_content_type,
          item.mode || "single",
          item.uid
        );
      });
      row.querySelector(".edit-btn")?.addEventListener("click", () => {
        this._openMediaDialog(uid);
      });
      row.querySelector(".del-btn")?.addEventListener("click", () => {
        this._deleteTag(uid);
      });
    });
  }

  _bindMediaListEvents() {
    const children = this._getActiveMediaItems();

    this.shadowRoot.querySelectorAll(".media-row.clickable").forEach((row) => {
      row.addEventListener("click", (ev) => {
        if (ev.target.closest(".media-select-btn, .media-preview-btn")) return;
        const item = children[Number(row.dataset.idx)];
        if (item?.can_expand) {
          this._browseMedia(item.media_content_id, item.title);
        }
      });
    });

    this.shadowRoot.querySelectorAll(".media-open-btn").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const item = children[Number(btn.dataset.idx)];
        if (item?.can_expand) {
          this._browseMedia(item.media_content_id, item.title);
        }
      });
    });

    this.shadowRoot.querySelectorAll(".media-preview-btn").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const item = children[Number(btn.dataset.idx)];
        if (item?.media_content_id) {
          this._playMedia(
            item.media_content_id,
            item.media_content_type || "music",
            this._dialogMode || "single",
            this._dialogTargetUid || ""
          );
        }
      });
    });

    this.shadowRoot.querySelectorAll(".media-select-btn").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        const item = children[Number(btn.dataset.idx)];
        if (!item?.media_content_id) return;
        const uid = (this._dialogTargetUid || "").trim().toUpperCase();
        if (!uid) {
          this._setNotice("error", this._t("error_no_uid"));
          this.shadowRoot.getElementById("uid-input")?.focus();
          return;
        }
        const chosenTitle =
          this._dialogTitleOverride.trim() || item.title || item.media_content_id;
        const mode = this._dialogMode || "single";
        await this._bindTag(
          uid,
          item.media_content_id,
          chosenTitle,
          item.media_content_type || "music",
          mode,
          item.thumbnail || null
        );
        this._closeMediaDialog();
      });
    });
  }

  _bindEvents() {
    this._bindCardEvents();

    if (this._dialogOpen) {
      const dialog = this.shadowRoot.getElementById("media-dialog");
      dialog?.addEventListener("closed", (ev) => {
        if (ev.target === dialog && this._dialogOpen) {
          this._closeMediaDialog();
        }
      });

      this.shadowRoot
        .getElementById("media-close-btn")
        ?.addEventListener("click", () => this._closeMediaDialog());

      this.shadowRoot
        .getElementById("media-back-btn")
        ?.addEventListener("click", () => this._browseUp());

      this.shadowRoot
        .getElementById("mode-selector")
        ?.addEventListener("value-changed", (ev) => {
          this._dialogMode = ev.detail?.value || "single";
          this._updateMediaDialogContent();
        });

      const uidInput = this.shadowRoot.getElementById("uid-input");
      const onUidInput = (ev) => {
        this._dialogTargetUid = ev.detail?.value ?? ev.target?.value ?? "";
      };
      uidInput?.addEventListener("input", onUidInput);
      uidInput?.addEventListener("value-changed", onUidInput);

      const titleInput = this.shadowRoot.getElementById("title-override");
      const onTitleInput = (ev) => {
        this._dialogTitleOverride = ev.detail?.value ?? ev.target?.value ?? "";
      };
      titleInput?.addEventListener("input", onTitleInput);
      titleInput?.addEventListener("value-changed", onTitleInput);

      const mediaSearchInput = this.shadowRoot.getElementById("media-search-input");
      const onMediaSearch = (ev) => {
        const val = ev.detail?.value ?? ev.target?.value ?? "";
        this._scheduleMediaSearch(val);
      };
      mediaSearchInput?.addEventListener("input", onMediaSearch);
      mediaSearchInput?.addEventListener("value-changed", onMediaSearch);
      mediaSearchInput?.addEventListener("clear", () => {
        this._scheduleMediaSearch("");
      });

      this._bindMediaListEvents();
    }
  }
}

class TonuinoHACardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
  }

  _lang() {
    return resolveLanguage(this._hass, this._config?.language);
  }

  _t(key, vars) {
    return translate(this._lang(), key, vars);
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._sync();
  }

  _emit() {
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: { ...this._config } },
        bubbles: true,
        composed: true,
      })
    );
  }

  _sync() {
    const sel = this.shadowRoot.getElementById("ed-player");
    if (sel && this._hass) {
      sel.hass = this._hass;
      sel.selector = { entity: { domain: "media_player" } };
      sel.value = this._config.media_player || "";
      sel.label = this._t("editor_player");
    }

    const langSel = this.shadowRoot.getElementById("ed-language");
    if (langSel && this._hass) {
      langSel.hass = this._hass;
      langSel.selector = {
        select: {
          mode: "dropdown",
          options: [
            { value: "", label: "Auto" },
            ...Object.keys(TRANSLATIONS).map((code) => ({
              value: code,
              label: code.toUpperCase(),
            })),
          ],
        },
      };
      langSel.value = this._config.language || "";
      langSel.label = this._t("editor_language");
    }
  }

  _render() {
    const inputTag = textInputTag();
    this.shadowRoot.innerHTML = `
      <style>
        .form { display: flex; flex-direction: column; gap: 12px; padding: 8px 0; }
        ha-input, ha-textfield, ha-selector { display: block; width: 100%; }
      </style>
      <div class="form">
        <${inputTag}
          id="ed-title"
          label="${escapeHtml(this._t("editor_title"))}"
          value="${escapeHtml(this._config.title || "")}"
        ></${inputTag}>
        <ha-selector id="ed-player"></ha-selector>
        <ha-selector id="ed-language"></ha-selector>
      </div>
    `;

    const edTitle = this.shadowRoot.getElementById("ed-title");
    const onTitleInput = (ev) => {
      this._config = {
        ...this._config,
        title: ev.detail?.value ?? ev.target?.value ?? "",
      };
      this._emit();
    };
    edTitle?.addEventListener("input", onTitleInput);
    edTitle?.addEventListener("value-changed", onTitleInput);

    this.shadowRoot
      .getElementById("ed-player")
      ?.addEventListener("value-changed", (ev) => {
        this._config = { ...this._config, media_player: ev.detail?.value || "" };
        this._emit();
      });

    this.shadowRoot
      .getElementById("ed-language")
      ?.addEventListener("value-changed", (ev) => {
        this._config = { ...this._config, language: ev.detail?.value || "" };
        this._render();
        this._emit();
      });

    this._sync();
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, TonuinoHACard);
}
if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, TonuinoHACardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "TonuinoHA Card",
    description:
      "Manage NFC tags and assign media from Home Assistant Media Source.",
    preview: true,
  });
}
